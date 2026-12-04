import test from "node:test";
import assert from "node:assert/strict";
import { InvalidMultipartRequestError, parseMultipartFormData } from "../lib/multipart.ts";

test("parseMultipartFormData rejects non-multipart content types", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobText: "Example" }),
  });

  await assert.rejects(
    () => parseMultipartFormData(request),
    InvalidMultipartRequestError,
  );
});

test("parseMultipartFormData accepts a valid multipart form", async () => {
  const form = new FormData();
  form.set("jobText", "Example role description");
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: form,
  });

  const parsed = await parseMultipartFormData(request);
  assert.equal(parsed.get("jobText"), "Example role description");
});

test("parseMultipartFormData hides malformed multipart parser details", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    headers: { "content-type": "multipart/form-data; boundary=broken" },
    body: "this is not a multipart body",
  });

  await assert.rejects(
    () => parseMultipartFormData(request),
    (error: unknown) => {
      assert.ok(error instanceof InvalidMultipartRequestError);
      assert.equal(error.message, "O corpo do pedido não é um formulário válido.");
      return true;
    },
  );
});
