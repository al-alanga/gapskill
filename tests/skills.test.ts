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
