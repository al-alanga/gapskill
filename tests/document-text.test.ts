import test from "node:test";
import assert from "node:assert/strict";
import { validateDocumentFile, MAX_DOCUMENT_BYTES } from "../lib/document-text.ts";

const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

test("accepts PDF files with a PDF signature near the beginning", () => {
  const bytes = new TextEncoder().encode("%PDF-1.7\nexample");
  assert.equal(validateDocumentFile("cv.pdf", PDF, bytes), "pdf");
});

test("rejects a PDF extension and MIME type when the content is not a PDF", () => {
  assert.throws(
    () => validateDocumentFile("cv.pdf", PDF, new TextEncoder().encode("this is not a PDF")),
    /não corresponde a um PDF válido/i,
  );
});

test("accepts DOCX ZIP package signatures", () => {
  const bytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00, 0x00]);
  assert.equal(validateDocumentFile("cv.docx", DOCX, bytes), "docx");
});

test("rejects spoofed DOCX files without ZIP signatures", () => {
  assert.throws(
    () => validateDocumentFile("cv.docx", DOCX, new TextEncoder().encode("not a Word document")),
    /não corresponde a um DOCX válido/i,
  );
});

test("rejects unsupported extensions and mismatched MIME types", () => {
  assert.throws(() => validateDocumentFile("cv.txt", "text/plain", new TextEncoder().encode("hello")), /Formato não suportado/i);
  assert.throws(() => validateDocumentFile("cv.pdf", DOCX, new TextEncoder().encode("%PDF-1.7")), /Formato não suportado/i);
});

test("rejects empty and oversized documents before parsing", () => {
  assert.throws(() => validateDocumentFile("cv.pdf", PDF, new Uint8Array()), /vazio ou excede/i);
  assert.throws(() => validateDocumentFile("cv.pdf", PDF, new Uint8Array(MAX_DOCUMENT_BYTES + 1)), /vazio ou excede/i);
});

test("accepts a PDF signature after a small legal preamble but rejects signatures too far into the file", () => {
  const nearHeader = new Uint8Array(1024);
  nearHeader.set(new TextEncoder().encode("%PDF-1.7"), 100);
  assert.equal(validateDocumentFile("cv.pdf", PDF, nearHeader), "pdf");

  const lateHeader = new Uint8Array(1032);
  lateHeader.set(new TextEncoder().encode("%PDF-1.7"), 1024);
  assert.throws(
    () => validateDocumentFile("cv.pdf", PDF, lateHeader),
    /não corresponde a um PDF válido/i,
  );
});

test("accepts case-insensitive document extensions and rejects invalid ZIP local-header signatures", () => {
  assert.equal(
    validateDocumentFile("CV.PDF", PDF, new TextEncoder().encode("%PDF-1.7")),
    "pdf",
  );
  assert.throws(
    () => validateDocumentFile("cv.docx", DOCX, new Uint8Array([0x50, 0x4b, 0x01, 0x02])),
    /não corresponde a um DOCX válido/i,
  );
});
