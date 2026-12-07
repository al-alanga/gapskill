import test from "node:test";
import assert from "node:assert/strict";
import { LOCAL_REPORT_STORAGE_KEY, PRIVACY_NOTICE_VERSION, parseLocalDisplayReport, toLocalDisplayReport } from "../lib/privacy.ts";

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

test("parseLocalDisplayReport rejects malformed JSON and unexpected shapes", () => {
  assert.equal(parseLocalDisplayReport("{"), null);
  assert.equal(parseLocalDisplayReport(JSON.stringify({ title: "Only a title" })), null);
  assert.equal(parseLocalDisplayReport(JSON.stringify([])), null);
});

test("parseLocalDisplayReport validates and rebuilds allowed display fields", () => {
  const allowed = {
    title: "Analista",
    compatibilityScore: 74,
    analysisConfidence: "medium",
    confidenceExplanation: "Sample confidence",
    requirements: [{ skillId: "excel", mandatory: true, weight: 3, requiredLevel: 3, evidenceText: "SHOULD BE DROPPED" }],
    gaps: [{
      skillId: "excel", skillName: "Microsoft Excel", status: "matched",
      requiredLevel: 3, candidateLevel: 3, weight: 3, mandatory: true,
      explanation: "Matched", cvSummary: "SHOULD BE DROPPED",
    }],
    matchedSkills: ["Microsoft Excel"],
    notEvidencedSkills: [],
    mandatoryGaps: 0,
    disclaimer: "Review manually",
    cvSummary: "RAW CV TEXT",
  };
  const parsed = parseLocalDisplayReport(JSON.stringify(allowed));
  assert.ok(parsed);
  const serialized = JSON.stringify(parsed);
  assert.equal(serialized.includes("SHOULD BE DROPPED"), false);
  assert.equal(serialized.includes("RAW CV TEXT"), false);
  assert.equal(parsed.compatibilityScore, 74);
  assert.equal(parsed.gaps[0].skillName, "Microsoft Excel");
});

test("parseLocalDisplayReport rejects out-of-range scores and invalid gap levels", () => {
  const base = {
    title: "Analista",
    compatibilityScore: 140,
    analysisConfidence: "high",
    confidenceExplanation: "Enough",
    requirements: [],
    gaps: [],
    matchedSkills: [],
    notEvidencedSkills: [],
    mandatoryGaps: 0,
    disclaimer: "Review manually",
  };
  assert.equal(parseLocalDisplayReport(JSON.stringify(base)), null);
  assert.equal(parseLocalDisplayReport(JSON.stringify({ ...base, compatibilityScore: 50, gaps: [{
    skillId: "excel", skillName: "Excel", status: "matched",
    requiredLevel: 8, candidateLevel: 3, weight: 1, mandatory: false, explanation: "x",
  }] })), null);
});

test("parseLocalDisplayReport rejects oversized arrays and unbounded strings", () => {
  const base = {
    title: "Analista",
    compatibilityScore: 50,
    analysisConfidence: "high",
    confidenceExplanation: "Enough",
    requirements: [],
    gaps: [],
    matchedSkills: [],
    notEvidencedSkills: [],
    mandatoryGaps: 0,
    disclaimer: "Review manually",
  };
  assert.equal(parseLocalDisplayReport(JSON.stringify({
    ...base,
    matchedSkills: Array.from({ length: 201 }, () => "Excel"),
  })), null);
  assert.equal(parseLocalDisplayReport(JSON.stringify({
    ...base,
    title: "x".repeat(501),
  })), null);
  assert.equal(parseLocalDisplayReport(JSON.stringify({
    ...base,
    requirements: [{ skillId: "excel", mandatory: true, weight: 3, requiredLevel: 3 }],
  }).replace('"weight":3', '"weight":3000')), null);
});

test("parseLocalDisplayReport rejects serialized data above the configured length limit", () => {
  const oversized = " ".repeat(1_000_001);
  assert.equal(parseLocalDisplayReport(oversized), null);
});
