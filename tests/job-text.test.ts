import test from "node:test";
import assert from "node:assert/strict";
import { normalizeJobText, validateJobUrl, MAX_JOB_TEXT_CHARS } from "../lib/job-text.ts";

test("normalizeJobText trims surrounding whitespace and removes NUL characters", () => {
  assert.equal(normalizeJobText("  Analista\u0000 financeiro  "), "Analista financeiro");
});

test("normalizeJobText rejects empty input", () => {
  assert.throws(() => normalizeJobText("  \n "), /descrição da vaga/i);
});

test("normalizeJobText rejects text above the configured limit", () => {
  assert.throws(() => normalizeJobText("x".repeat(MAX_JOB_TEXT_CHARS + 1)), /30\.000 caracteres/i);
});

test("validateJobUrl accepts a standard HTTPS URL", () => {
  const url = validateJobUrl("https://empregos.example.org/vaga/123");
  assert.equal(url.protocol, "https:");
  assert.equal(url.hostname, "empregos.example.org");
});

test("validateJobUrl rejects unsupported schemes and embedded credentials", () => {
  assert.throws(() => validateJobUrl("file:///etc/passwd"), /HTTP\/HTTPS/i);
  assert.throws(() => validateJobUrl("https://user:pass@empregos.example.org/vaga"), /HTTP\/HTTPS/i);
});

test("validateJobUrl rejects non-standard ports", () => {
  assert.throws(() => validateJobUrl("https://empregos.example.org:3000/vaga"), /portas Web padrão/i);
});

test("validateJobUrl rejects local and private IPv4 destinations", () => {
  for (const address of [
    "http://localhost/admin",
    "http://127.0.0.1/admin",
    "http://10.0.0.1/admin",
    "http://192.168.1.10/admin",
    "http://172.16.0.1/admin",
    "http://169.254.169.254/latest/meta-data",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});
