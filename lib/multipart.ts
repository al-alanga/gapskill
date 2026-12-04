export class InvalidMultipartRequestError extends Error {
  constructor() {
    super("O corpo do pedido não é um formulário válido.");
    this.name = "InvalidMultipartRequestError";
  }
}

/**
 * Parse multipart input as an explicit client boundary. Parser failures should
 * not be surfaced as internal server errors or expose runtime parser details.
 */
export async function parseMultipartFormData(request: Request): Promise<FormData> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data(?:\s*;|$)/i.test(contentType)) {
    throw new InvalidMultipartRequestError();
  }

  try {
    return await request.formData();
  } catch {
    throw new InvalidMultipartRequestError();
  }
}
