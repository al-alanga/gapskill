import { NextResponse } from "next/server";
import { analyzeTexts } from "@/lib/analysis";
import { extractDocumentText, MAX_DOCUMENT_BYTES } from "@/lib/document-text";
import { normalizeJobText, validateJobUrl } from "@/lib/job-text";
import { readBoundedRequest, RequestBodyTooLargeError } from "@/lib/request-body";
import { InvalidMultipartRequestError, parseMultipartFormData } from "@/lib/multipart";
import { PRIVACY_NOTICE_VERSION } from "@/lib/privacy";

export const runtime = "nodejs";
export const maxDuration = 30;

function privateJson(body: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  headers.set("Pragma", "no-cache");
  return NextResponse.json(body, { ...init, headers });
}

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function POST(request: Request) {
  try {
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader !== null) {
      if (!/^\d+$/.test(contentLengthHeader)) {
        return privateJson({ error: "Cabeçalho de tamanho do pedido inválido." }, { status: 400 });
      }
      const contentLength = Number(contentLengthHeader);
      if (!Number.isSafeInteger(contentLength)) {
        return privateJson({ error: "Cabeçalho de tamanho do pedido inválido." }, { status: 400 });
      }
      if (contentLength > MAX_DOCUMENT_BYTES + 1_000_000) {
        return privateJson({ error: "O pedido excede o limite permitido para o CV." }, { status: 413 });
      }
    }
    const boundedRequest = await readBoundedRequest(request, MAX_DOCUMENT_BYTES + 1_000_000);
    const formData = await parseMultipartFormData(boundedRequest);
    const jobUrlRaw = String(formData.get("jobUrl") ?? "").trim();
    const manualJobText = String(formData.get("jobText") ?? "").trim();
    const consentVersion = String(formData.get("consent") ?? "");
    const consent = consentVersion === PRIVACY_NOTICE_VERSION;
    const cv = formData.get("cv");

    if (!consent) return privateJson({ error: "É necessário autorizar o tratamento dos dados para esta análise." }, { status: 400 });
    // Consent is version-checked for this request, but intentionally not described as audited:
    // persistent consent logging requires identity, retention policy, and protected storage.
    if (!manualJobText && !jobUrlRaw) return privateJson({ error: "Indique o URL ou cole a descrição da oportunidade." }, { status: 400 });
    if (!(cv instanceof File) || cv.size === 0) return privateJson({ error: "Carregue o seu CV em PDF ou DOCX." }, { status: 400 });
    if (cv.size > MAX_DOCUMENT_BYTES) return privateJson({ error: "O CV excede o limite de 8 MB." }, { status: 413 });

    const extension = cv.name.toLowerCase().split(".").pop();
    if (!ALLOWED_TYPES.has(cv.type) || !["pdf", "docx"].includes(extension ?? "")) {
      return privateJson({ error: "Formato não suportado. Utilize PDF ou DOCX." }, { status: 400 });
    }

    let jobText = "";
    let jobDomain: string | null = null;
    if (manualJobText) {
      jobText = normalizeJobText(manualJobText);
    } else {
      const jobUrl = validateJobUrl(jobUrlRaw);
      jobDomain = jobUrl.hostname;
      return privateJson({
        error: "A leitura automática deste URL ainda não está ativada. Cole a descrição completa da vaga no campo de texto e volte a submeter o CV.",
        code: "JOB_TEXT_REQUIRED",
        jobDomain,
      }, { status: 422 });
    }

    const { text: cvText } = await extractDocumentText(cv);
    const report = analyzeTexts(jobText, cvText);
    return privateJson({
      status: "completed",
      source: "manual_job_text",
      report,
      persistence: "not_configured",
    }, { status: 200 });
  } catch (error) {
    if (error instanceof InvalidMultipartRequestError) {
      return privateJson({ error: error.message }, { status: 400 });
    }
    if (error instanceof RequestBodyTooLargeError) {
      return privateJson({ error: error.message }, { status: 413 });
    }
    const message = error instanceof Error ? error.message : "";
    const clientErrorPatterns = [
      "URL válido", "HTTP/HTTPS", "endereço não pode", "portas Web",
      "descrição da vaga", "Formato não suportado", "conteúdo do ficheiro",
      "documento está vazio", "Não foi possível extrair texto",
      "texto acima do limite", "limite de 30.000 caracteres",
    ];
    const tooLarge = [
      "excede o limite", "acima do limite", "limite de 30.000 caracteres",
    ].some((pattern) => message.includes(pattern));
    const clientError = clientErrorPatterns.some((pattern) => message.includes(pattern));
    const status = tooLarge ? 413 : clientError ? 400 : 500;
    const safeMessage = clientError
      ? message
      : "Não foi possível concluir a análise. Verifique o ficheiro e tente novamente.";
    return privateJson({ error: safeMessage }, { status });

  }
}
