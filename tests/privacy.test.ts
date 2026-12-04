import test from "node:test";
import assert from "node:assert/strict";
import { LOCAL_REPORT_STORAGE_KEY, PRIVACY_NOTICE_VERSION } from "../lib/privacy.ts";

test("privacy notice version is a non-empty, versioned identifier", () => {
  assert.match(PRIVACY_NOTICE_VERSION, /^privacy-\d{4}-\d{2}-\d{2}-v\d+$/);
});

test("local report storage key is stable and scoped to GapSkill", () => {
  assert.equal(LOCAL_REPORT_STORAGE_KEY, "gapskill:last-report");
});
