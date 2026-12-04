import mammoth from "mammoth";
import pdfParse from "pdf-parse";

export const MAX_DOCUMENT_BYTES = 8 * 1024 * 1024;
export const MAX_EXTRACTED_CHARS = 120_000;
export type SupportedDocumentType = "pdf" | "docx";

export function validateDocumentFile(
  name: string,
  mimeType: string,
  bytes: Uint8Array,
): SupportedDocumentType {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_DOCUMENT_BYTES) {
    throw new Error("O documento está vazio ou excede o limite de 8 MB.");
  }

  const extension = name.toLowerCase().split(".").pop();
  if (extension === "pdf" && mimeType === "application/pdf") {
    // PDF readers permit a header near the start of the file, not necessarily byte zero.
    const header = Buffer.from(bytes.subarray(0, Math.min(bytes.byteLength, 1024))).toString("latin1");
    if (header.includes("%PDF-")) return "pdf";
    throw new Error("O conteúdo do ficheiro não corresponde a um PDF válido.");
  }

  if (
    extension === "docx" &&
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    // DOCX is an Office Open XML ZIP package; reject obvious MIME/extension spoofing.
    if (bytes.byteLength >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b &&
      [0x03, 0x05, 0x07].includes(bytes[2]) && [0x04, 0x06, 0x08].includes(bytes[3])) {
      return "docx";
    }
    throw new Error("O conteúdo do ficheiro não corresponde a um DOCX válido.");
  }

  throw new Error("Formato não suportado. Utilize PDF ou DOCX.");
}

export async function extractDocumentText(file: File): Promise<{ text: string; type: SupportedDocumentType }> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = validateDocumentFile(file.name, file.type, buffer);
  const raw = type === "pdf" ? (await pdfParse(buffer, { max: 30 })).text : (await mammoth.extractRawText({ buffer })).value;
  const text = raw.replace(/\u0000/g, "").replace(/\r/g, "\n").replace(/[ \t]+/g, " ").trim();
  if (!text) throw new Error("Não foi possível extrair texto. O documento pode ser digitalizado ou estar vazio.");
  if (text.length > MAX_EXTRACTED_CHARS) throw new Error("O documento contém texto acima do limite de processamento.");
  return { text, type };
}
