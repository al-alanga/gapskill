import test from "node:test";
import assert from "node:assert/strict";
import { readBoundedRequest, RequestBodyTooLargeError } from "../lib/request-body.ts";

test("readBoundedRequest accepts bodies at the configured byte limit", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: new Uint8Array([1, 2, 3]),
  });
  const bounded = await readBoundedRequest(request, 3);
  assert.deepEqual([...new Uint8Array(await bounded.arrayBuffer())], [1, 2, 3]);
});

test("readBoundedRequest rejects an oversized body even without Content-Length", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(4));
        controller.enqueue(new Uint8Array(4));
        controller.close();
      },
    }),
    duplex: "half",
  } as RequestInit & { duplex: "half" });
  await assert.rejects(
    () => readBoundedRequest(request, 7),
    RequestBodyTooLargeError,
  );
});

test("readBoundedRequest rejects invalid limits", async () => {
  const request = new Request("https://example.test/api", { method: "POST", body: "x" });
  await assert.rejects(() => readBoundedRequest(request, -1), RangeError);
});
