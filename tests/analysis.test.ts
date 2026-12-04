import test from "node:test";
import assert from "node:assert/strict";
import { analyzeTexts } from "../lib/analysis.ts";

test("analysis keeps source evidence attached to identified job requirements", () => {
  const report = analyzeTexts(
    "Analista financeiro\nRequisito obrigatório: experiência avançada em Excel.\nConhecimento de reconciliação bancária é desejável.",
    "Preparei relatórios financeiros e trabalhei com Excel em tarefas mensais.",
  );

  assert.ok(report.requirements.length >= 2);
  assert.ok(report.requirements.every((requirement) => requirement.evidenceText.length > 0));
  assert.ok(report.requirements.some((requirement) => requirement.mandatory));
  assert.ok(report.requirements.some((requirement) => requirement.weight === 1));
});

test("analysis distinguishes missing CV evidence from proof of inability", () => {
  const report = analyzeTexts(
    "Assistente administrativo\nExperiência obrigatória em Excel e processamento salarial.",
    "Experiência em atendimento ao cliente e organização de documentos.",
  );

  assert.ok(report.notEvidencedSkills.length >= 1);
  assert.match(report.disclaimer, /não mencionada no CV pode existir/i);
  assert.match(report.disclaimer, /Não é uma probabilidade de contratação/i);
});

test("analysis does not invent a compatibility score when no known skills are identified", () => {
  const report = analyzeTexts(
    "Oportunidade com responsabilidade por tarefas variadas e disponibilidade imediata.",
    "Perfil profissional com motivação e disponibilidade para novos desafios.",
  );

  assert.equal(report.compatibilityScore, null);
  assert.equal(report.requirements.length, 0);
});

test("analysis handles empty and malformed runtime input without throwing", () => {
  const empty = analyzeTexts("", "");
  assert.equal(empty.compatibilityScore, null);
  assert.equal(empty.requirements.length, 0);
  assert.equal(empty.title, "Oportunidade profissional");

  const malformed = analyzeTexts(undefined as unknown as string, null as unknown as string);
  assert.equal(malformed.compatibilityScore, null);
  assert.equal(malformed.jobSummary, "");
  assert.equal(malformed.cvSummary, "");
});

test("analysis removes NUL characters before producing summaries and evidence", () => {
  const report = analyzeTexts(
    "Analista financeiro\\0\\nExperiência obrigatória em Excel.",
    "Preparei relatórios com Excel.",
  );
  assert.equal(report.jobSummary.includes("\\0"), false);
  assert.ok(report.requirements.every((requirement) => !requirement.evidenceText.includes("\\0")));
});
