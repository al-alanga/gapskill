export class RequestBodyTooLargeError extends Error {
  constructor() {
    super("O pedido excede o limite permitido.");
    this.name = "RequestBodyTooLargeError";
  }
}

/**
 * Buffers a request body only up to a hard byte limit, including requests without
 * Content-Length. This prevents multipart parsing from accepting an unbounded body
 * when the header is absent or untrustworthy.
 */
export async function readBoundedRequest(request: Request, maxBytes: number): Promise<Request> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) {
    throw new RangeError("maxBytes must be a non-negative safe integer");
  }
  if (!request.body) {
    return new Request(request.url, {
      method: request.method,
      headers: request.headers,
    });
  }

  const headers = new Headers(request.headers);
  headers.delete("content-length");
  headers.delete("transfer-encoding");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new RequestBodyTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Blob(chunks.map((chunk) => new Uint8Array(chunk).buffer)).stream();
  return new Request(request.url, {
    method: request.method,
    headers,
    body,
    // A streaming body requires Node's fetch Request implementation to use duplex.
    duplex: "half",
  } as RequestInit);
}
