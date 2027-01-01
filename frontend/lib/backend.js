// Server-side calls to the Django API. Do not import this file from a component.
import { API_URL } from "./config";

export class BackendError extends Error {
  constructor(status, body) {
    super(body?.error || "The server could not complete the request.");
    this.status = status;
    this.body = body;
  }
}

export async function backend(path, { method = "GET", token, body } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers,
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new BackendError(response.status, data);
  return data;
}

/** For public pages: an expired login must not stop a visitor from reading them. */
export async function backendAsGuest(path, token) {
  try {
    return await backend(path, { token });
  } catch (error) {
    if (token && error.status === 401) return backend(path);
    throw error;
  }
}
