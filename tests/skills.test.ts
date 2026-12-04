import test from "node:test";
import assert from "node:assert/strict";
import { compareSkills, findSkillsInText } from "../lib/skills.ts";

test("findSkillsInText matches skill names and synonyms without accent sensitivity", () => {
  const skills = findSkillsInText("Experiência em reconciliacao bancaria e folhas de cálculo.");
  assert.deepEqual(skills.map((skill) => skill.id), ["excel", "reconciliation"]);
});

test("findSkillsInText returns no matches for unrelated text", () => {
  assert.deepEqual(findSkillsInText("Disponibilidade para viajar e carta de condução."), []);
});

test("compareSkills distinguishes missing evidence from verified competence", () => {
  const result = compareSkills(
    [
      { skillId: "excel", requiredLevel: 3, weight: 2, mandatory: true },
      { skillId: "payroll", requiredLevel: 2, weight: 1, mandatory: false },
    ],
    [{ skillId: "excel", level: 3, evidence: "demonstrated", evidenceText: "Preparei relatórios em Excel" }],
  );
  assert.equal(result.results[0].status, "matched");
  assert.equal(result.results[1].status, "not_evidenced");
  assert.equal(result.mandatoryGaps, 0);
  assert.equal(result.score, 63);
});

test("compareSkills returns a null score when no requirements were identified", () => {
  assert.deepEqual(compareSkills([], []), { score: null, results: [], mandatoryGaps: 0 });
});

test("compareSkills flags a mandatory requirement below the required level", () => {
  const result = compareSkills(
    [{ skillId: "excel", requiredLevel: 4, weight: 3, mandatory: true }],
    [{ skillId: "excel", level: 2, evidence: "declared" }],
  );
  assert.equal(result.results[0].status, "partial");
  assert.equal(result.mandatoryGaps, 1);
});


test("findSkillsInText does not match skill names embedded in larger words", () => {
  assert.deepEqual(findSkillsInText("O candidato demonstra excelência e comunicação interpessoal." ).map((skill) => skill.id), ["communication"]);
});

test("findSkillsInText recognizes terms with punctuation and word boundaries", () => {
  assert.deepEqual(findSkillsInText("Utilização de PHC e Primavera ERP.").map((skill) => skill.id), ["primavera", "phc"]);
});

test("compareSkills sanitizes invalid numeric inputs instead of returning NaN", () => {
  const result = compareSkills(
    [{ skillId: "excel", requiredLevel: Number.NaN, weight: Number.NaN, mandatory: true }],
    [{ skillId: "excel", level: Number.NaN, evidence: "declared" }],
  );
  assert.equal(result.score, null);
  assert.equal(result.results[0].requiredLevel, 1);
  assert.equal(result.results[0].candidateLevel, 1);
  assert.equal(Number.isNaN(result.score), false);
});


import { analyzeTexts } from "../lib/analysis.ts";

test("analysis reports missing CV evidence without claiming the person lacks the skill", () => {
  const report = analyzeTexts(
    "Requisito obrigatório: processamento salarial e Excel avançado.",
    "Experiência profissional em atendimento ao cliente.",
  );
  assert.equal(report.requirements.length, 2);
  assert.equal(report.mandatoryGaps, 2);
  assert.ok(report.notEvidencedSkills.includes("Microsoft Excel"));
  assert.match(report.disclaimer, /não mencionada no CV pode existir/i);
});

test("analysis deduplicates repeated skill mentions and preserves the strongest requirement", () => {
  const report = analyzeTexts(
    "Excel é desejável. Experiência em Excel avançado é obrigatório.",
    "Preparei relatórios em Excel avançado.",
  );
  assert.equal(report.requirements.filter((item) => item.skillId === "excel").length, 1);
  assert.equal(report.requirements.find((item) => item.skillId === "excel")?.mandatory, true);
  assert.equal(report.gaps.filter((item) => item.skillId === "excel").length, 1);
});

test("analysis does not create a compatibility score when no known skills are found", () => {
  const report = analyzeTexts(
    "Procuramos pessoa dinâmica com vontade de aprender e disponibilidade imediata.",
    "Perfil motivado, responsável e disponível.",
  );
  assert.equal(report.compatibilityScore, null);
  assert.equal(report.requirements.length, 0);
  assert.equal(report.gaps.length, 0);
});

test("analysis keeps summaries bounded and reports low confidence for sparse inputs", () => {
  const report = analyzeTexts("Excel", "Excel");
  assert.equal(report.analysisConfidence, "low");
  assert.ok(report.jobSummary.length <= 700);
  assert.ok(report.cvSummary.length <= 500);
});


test("analysis does not treat explicitly non-mandatory wording as a mandatory gap", () => {
  const report = analyzeTexts(
    "Excel não é obrigatório; processamento salarial é obrigatório.",
    "Experiência em Excel básico.",
  );
  const excel = report.requirements.find((item) => item.skillId === "excel");
  const payroll = report.requirements.find((item) => item.skillId === "payroll");
  assert.equal(excel?.mandatory, false);
  assert.equal(payroll?.mandatory, true);
});

test("CV evidence level is determined from the sentence containing the skill", () => {
  const report = analyzeTexts(
    "Excel avançado obrigatório.",
    "Excel básico. Noutro projecto, preparei relatórios financeiros avançados.",
  );
  const excel = report.gaps.find((item) => item.skillId === "excel");
  assert.equal(excel?.candidateLevel, 2);
  assert.equal(excel?.status, "partial");
});

test("analysis does not treat explicitly negated requirements as mandatory", () => {
  const report = analyzeTexts(
    "Excel não é obrigatório. Power BI is not required. Reconciliação bancária é indispensável.",
    "Preparei relatórios em Excel.",
  );
  const excel = report.requirements.find((item) => item.skillId === "excel");
  const powerBi = report.requirements.find((item) => /power\s*bi/i.test(item.evidenceText));
  const reconciliation = report.requirements.find((item) => item.skillId === "reconciliation");
  assert.equal(excel?.mandatory, false);
  assert.equal(powerBi?.mandatory, false);
  assert.equal(reconciliation?.mandatory, true);
});
