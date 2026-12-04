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
