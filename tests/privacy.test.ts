import test from "node:test";
import assert from "node:assert/strict";
import { LOCAL_REPORT_STORAGE_KEY, PRIVACY_NOTICE_VERSION, toLocalDisplayReport } from "../lib/privacy.ts";

test("privacy notice version is a non-empty, versioned identifier", () => {
  assert.match(PRIVACY_NOTICE_VERSION, /^privacy-\d{4}-\d{2}-\d{2}-v\d+$/);
});

test("local report storage key is stable and scoped to GapSkill", () => {
  assert.equal(LOCAL_REPORT_STORAGE_KEY, "gapskill:last-report");
});

test("toLocalDisplayReport excludes raw CV and job summaries and requirement evidence text", () => {
  const source = {
    title: "Analista",
    jobSummary: "RAW JOB TEXT MUST NOT BE STORED",
    cvSummary: "RAW CV TEXT MUST NOT BE STORED",
    compatibilityScore: 70,
    analysisConfidence: "medium" as const,
    confidenceExplanation: "Limited sample",
    requirements: [{ skillId: "excel", evidenceText: "RAW REQUIREMENT EVIDENCE", mandatory: true, weight: 3, requiredLevel: 3 }],
    gaps: [{
      skillId: "excel", skillName: "Microsoft Excel", status: "matched" as const,
      requiredLevel: 3, candidateLevel: 3, weight: 3, mandatory: true,
      explanation: "Matched", evidenceText: "RAW CV QUOTE",
    }],
    matchedSkills: ["Microsoft Excel"],
    notEvidencedSkills: [],
    mandatoryGaps: 0,
    disclaimer: "Review manually",
  };

  const stored = toLocalDisplayReport(source as never);
  const serialized = JSON.stringify(stored);

  assert.equal("jobSummary" in stored, false);
  assert.equal("cvSummary" in stored, false);
  assert.equal("evidenceText" in stored.requirements[0], false);
  assert.equal("evidenceText" in stored.gaps[0], false);
  assert.equal(serialized.includes("RAW JOB TEXT"), false);
  assert.equal(serialized.includes("RAW CV TEXT"), false);
  assert.equal(serialized.includes("RAW REQUIREMENT EVIDENCE"), false);
  assert.equal(serialized.includes("RAW CV QUOTE"), false);
  assert.equal(stored.gaps[0].skillName, "Microsoft Excel");
});
