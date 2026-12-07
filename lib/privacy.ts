/**
 * Shared privacy-contract identifiers used by the browser and API.
 * Increment the notice version whenever the user-facing processing terms change.
 */
export const PRIVACY_NOTICE_VERSION = "privacy-2026-12-04-v1";
export const LOCAL_REPORT_STORAGE_KEY = "gapskill:last-report";

import type { AnalysisReport } from "./analysis.ts";

export function toLocalDisplayReport(report: AnalysisReport) {
  return {
    title: report.title,
    compatibilityScore: report.compatibilityScore,
    analysisConfidence: report.analysisConfidence,
    confidenceExplanation: report.confidenceExplanation,
    requirements: Array.isArray(report.requirements)
      ? report.requirements.map(({ skillId, mandatory, weight, requiredLevel }) => ({
          skillId,
          mandatory,
          weight,
          requiredLevel,
        }))
      : [],
    gaps: Array.isArray(report.gaps)
      ? report.gaps.map(({ skillId, skillName, status, requiredLevel, candidateLevel, weight, mandatory, explanation }) => ({
          skillId,
          skillName,
          status,
          requiredLevel,
          candidateLevel,
          weight,
          mandatory,
          explanation,
        }))
      : [],
    matchedSkills: Array.isArray(report.matchedSkills) ? [...report.matchedSkills] : [],
    notEvidencedSkills: Array.isArray(report.notEvidencedSkills) ? [...report.notEvidencedSkills] : [],
    mandatoryGaps: report.mandatoryGaps,
    disclaimer: report.disclaimer,
  };
}


export type LocalDisplayReport = ReturnType<typeof toLocalDisplayReport>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

const MAX_SERIALIZED_REPORT_LENGTH = 1_000_000;
const MAX_REPORT_ITEMS = 200;
const MAX_LABEL_LENGTH = 500;
const MAX_EXPLANATION_LENGTH = 3_000;

function isBoundedString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.length <= maxLength;
}

function isBoundedStringArray(value: unknown): value is string[] {
  return Array.isArray(value) &&
    value.length <= MAX_REPORT_ITEMS &&
    value.every((item) => isBoundedString(item, MAX_LABEL_LENGTH));
}

/**
 * Parse and rebuild the local display report from browser storage.
 * Never trust stale or malformed sessionStorage data, and only return
 * explicitly allowed display fields.
 */
export function parseLocalDisplayReport(raw: string): LocalDisplayReport | null {
  if (raw.length > MAX_SERIALIZED_REPORT_LENGTH) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value)) return null;
  if (!isBoundedString(value.title, MAX_LABEL_LENGTH) ||
      !(value.compatibilityScore === null || (isFiniteNumber(value.compatibilityScore) && value.compatibilityScore >= 0 && value.compatibilityScore <= 100)) ||
      !["low", "medium", "high"].includes(String(value.analysisConfidence)) ||
      !isBoundedString(value.confidenceExplanation, MAX_EXPLANATION_LENGTH) ||
      !Array.isArray(value.requirements) || value.requirements.length > MAX_REPORT_ITEMS ||
      !Array.isArray(value.gaps) || value.gaps.length > MAX_REPORT_ITEMS ||
      !isBoundedStringArray(value.matchedSkills) ||
      !isBoundedStringArray(value.notEvidencedSkills) ||
      !Number.isInteger(value.mandatoryGaps) || (value.mandatoryGaps as number) < 0 ||
      !isBoundedString(value.disclaimer, MAX_EXPLANATION_LENGTH)) return null;

  const requirements = value.requirements.map((item) => {
    if (!isRecord(item) || !isBoundedString(item.skillId, MAX_LABEL_LENGTH) ||
        typeof item.mandatory !== "boolean" || !isFiniteNumber(item.weight) || item.weight < 0 || item.weight > 100 ||
        !isFiniteNumber(item.requiredLevel) || item.requiredLevel < 1 || item.requiredLevel > 5) return null;
    return { skillId: item.skillId, mandatory: item.mandatory, weight: item.weight, requiredLevel: item.requiredLevel };
  });
  if (requirements.some((item) => item === null)) return null;

  const gaps = value.gaps.map((item) => {
    if (!isRecord(item) || !isBoundedString(item.skillId, MAX_LABEL_LENGTH) || !isBoundedString(item.skillName, MAX_LABEL_LENGTH) ||
        !["matched", "partial", "not_evidenced"].includes(String(item.status)) ||
        !isFiniteNumber(item.requiredLevel) || item.requiredLevel < 1 || item.requiredLevel > 5 ||
        !(item.candidateLevel === null || (isFiniteNumber(item.candidateLevel) && item.candidateLevel >= 1 && item.candidateLevel <= 5)) ||
        !isFiniteNumber(item.weight) || item.weight < 0 || item.weight > 100 || typeof item.mandatory !== "boolean" ||
        !isBoundedString(item.explanation, MAX_EXPLANATION_LENGTH)) return null;
    return {
      skillId: item.skillId, skillName: item.skillName,
      status: item.status as "matched" | "partial" | "not_evidenced",
      requiredLevel: item.requiredLevel, candidateLevel: item.candidateLevel as number | null,
      weight: item.weight, mandatory: item.mandatory, explanation: item.explanation,
    };
  });
  if (gaps.some((item) => item === null)) return null;

  return {
    title: value.title,
    compatibilityScore: value.compatibilityScore as number | null,
    analysisConfidence: value.analysisConfidence as "low" | "medium" | "high",
    confidenceExplanation: value.confidenceExplanation,
    requirements: requirements.filter((item): item is NonNullable<typeof item> => item !== null),
    gaps: gaps.filter((item): item is NonNullable<typeof item> => item !== null),
    matchedSkills: [...value.matchedSkills] as string[],
    notEvidencedSkills: [...value.notEvidencedSkills] as string[],
    mandatoryGaps: value.mandatoryGaps as number,
    disclaimer: value.disclaimer,
  };
}
