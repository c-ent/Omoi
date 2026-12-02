export function jsonError(error, status = 500) {
  return Response.json({ error }, { status });
}

// Thrown by server modules for an expected 4xx; authedRoute turns it into a jsonError.
export class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
