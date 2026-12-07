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

/**
 * Parse and rebuild the local display report from browser storage.
 * Never trust stale or malformed sessionStorage data, and only return
 * explicitly allowed display fields.
 */
export function parseLocalDisplayReport(raw: string): LocalDisplayReport | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value)) return null;
  if (typeof value.title !== "string" ||
      !(value.compatibilityScore === null || (isFiniteNumber(value.compatibilityScore) && value.compatibilityScore >= 0 && value.compatibilityScore <= 100)) ||
      !["low", "medium", "high"].includes(String(value.analysisConfidence)) ||
      typeof value.confidenceExplanation !== "string" ||
      !Array.isArray(value.requirements) ||
      !Array.isArray(value.gaps) ||
      !Array.isArray(value.matchedSkills) ||
      !value.matchedSkills.every((item) => typeof item === "string") ||
      !Array.isArray(value.notEvidencedSkills) ||
      !value.notEvidencedSkills.every((item) => typeof item === "string") ||
      !Number.isInteger(value.mandatoryGaps) || (value.mandatoryGaps as number) < 0 ||
      typeof value.disclaimer !== "string") return null;

  const requirements = value.requirements.map((item) => {
    if (!isRecord(item) || typeof item.skillId !== "string" ||
        typeof item.mandatory !== "boolean" || !isFiniteNumber(item.weight) ||
        !isFiniteNumber(item.requiredLevel) || item.requiredLevel < 1 || item.requiredLevel > 5) return null;
    return { skillId: item.skillId, mandatory: item.mandatory, weight: item.weight, requiredLevel: item.requiredLevel };
  });
  if (requirements.some((item) => item === null)) return null;

  const gaps = value.gaps.map((item) => {
    if (!isRecord(item) || typeof item.skillId !== "string" || typeof item.skillName !== "string" ||
        !["matched", "partial", "not_evidenced"].includes(String(item.status)) ||
        !isFiniteNumber(item.requiredLevel) || item.requiredLevel < 1 || item.requiredLevel > 5 ||
        !(item.candidateLevel === null || (isFiniteNumber(item.candidateLevel) && item.candidateLevel >= 1 && item.candidateLevel <= 5)) ||
        !isFiniteNumber(item.weight) || typeof item.mandatory !== "boolean" ||
        typeof item.explanation !== "string") return null;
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
