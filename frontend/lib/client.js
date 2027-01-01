// Browser-side calls. They go to this site's own /api routes, which add the login token.

export class RequestError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function request(method, path, body) {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    method,
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body && !isForm ? JSON.stringify(body) : body,
  }).catch(() => {
    throw new RequestError("Could not reach the server. Check your connection.");
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new RequestError(data?.error || "Something went wrong.", response.status, data?.fields);
  }
  return data;
}
