// Passes browser requests on to Django with the login token from the cookie.
import { API_URL } from "@/lib/config";
import { readToken } from "@/lib/session";

// The body is passed on untouched, because it can be a PDF.
export const config = { api: { bodyParser: false } };

const MAX_BODY_BYTES = 5 * 1024 * 1024;
const FORWARDED_HEADERS = ["content-type", "content-disposition", "x-content-type-options"];

export default async function proxy(req, res) {
  const { path, ...query } = req.query;
  // Tokens are only ever handed out through /api/login, which puts them in the cookie.
  if (path[0] === "token" || path.some((part) => part === "." || part === "..")) {
    return res.status(404).json({ error: "Not found." });
  }

  const body = await readBody(req);
  if (body === null) return res.status(413).json({ error: "The file is too large." });

  const headers = { Accept: "application/json" };
  const token = readToken(req);
  if (token) headers.Authorization = `Bearer ${token}`;
  if (req.headers["content-type"]) headers["Content-Type"] = req.headers["content-type"];

  const search = new URLSearchParams(query).toString();
  const url = `${API_URL}/api/${path.map(encodeURIComponent).join("/")}${search && `?${search}`}`;

  try {
    const response = await fetch(url, {
      method: req.method,
      headers,
      body: body.length > 0 ? body : undefined,
    });
    res.status(response.status);
    for (const name of FORWARDED_HEADERS) {
      const value = response.headers.get(name);
      if (value) res.setHeader(name, value);
    }
    return res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(`${req.method} ${url} failed:`, error);
    return res.status(502).json({ error: "The server is not available. Please try again." });
  }
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
