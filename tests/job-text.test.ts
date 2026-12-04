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

test("validateJobUrl rejects local, private, and reserved IPv4 destinations", () => {
  for (const address of [
    "http://localhost/admin",
    "http://127.0.0.1/admin",
    "http://10.0.0.1/admin",
    "http://192.168.1.10/admin",
    "http://172.16.0.1/admin",
    "http://169.254.169.254/latest/meta-data",
    "http://100.64.0.1/",
    "http://198.18.0.1/",
    "http://203.0.113.1/",
    "http://metadata.google.internal/",
    "http://service.metadata.google.internal/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});

test("validateJobUrl rejects local and unique-local IPv6 destinations", () => {
  for (const address of [
    "http://[::]/",
    "http://[::1]/",
    "http://[fc00::1]/",
    "http://[fd12::1]/",
    "http://[fe80::1]/",
    "http://[ff02::1]/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});


test("validateJobUrl rejects IPv4-mapped IPv6 addresses in dotted and hexadecimal forms", () => {
  for (const address of [
    "http://[::ffff:127.0.0.1]/",
    "http://[::ffff:7f00:1]/",
    "http://[::ffff:0a00:1]/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});

test("validateJobUrl rejects additional reserved IPv4 ranges", () => {
  for (const address of [
    "http://192.0.2.1/",
    "http://198.51.100.4/",
    "http://192.88.99.1/",
    "http://240.0.0.1/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});


test("validateJobUrl blocks IPv4 special-purpose ranges, including all of 192.0.0.0/24", () => {
  for (const address of [
    "http://192.0.0.1/",
    "http://192.0.0.9/",
    "http://192.88.99.1/",
    "http://198.51.100.4/",
    "http://240.0.0.1/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});


test("validateJobUrl rejects IPv6 documentation and transition addresses", () => {
  for (const address of [
    "http://[2001:db8::1]/",
    "http://[2001:2::1]/",
    "http://[2002:7f00:1::]/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});


test("validateJobUrl normalizes trailing-dot hostnames before local checks", () => {
  for (const address of [
    "http://localhost./admin",
    "http://metadata.google.internal./",
    "http://127.0.0.1./",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});

test("validateJobUrl rejects URL credentials and non-standard ports", () => {
  assert.throws(() => validateJobUrl("https://user:pass@example.com/job"), /credenciais/i);
  assert.throws(() => validateJobUrl("https://example.com:8443/job"), /portas Web padrão/i);
});

test("validateJobUrl rejects all IP-literal hosts until the isolated fetcher validates DNS and routing", () => {
  for (const address of [
    "http://8.8.8.8/",
    "https://1.1.1.1/dns-query",
    "http://[2606:4700:4700::1111]/",
    "http://[2001:4860:4860::8888]/",
  ]) {
    assert.throws(() => validateJobUrl(address), /não pode ser utilizado/i, address);
  }
});
