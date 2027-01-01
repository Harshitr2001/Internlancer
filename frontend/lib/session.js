// The login token lives in an httpOnly cookie, so scripts in the page can never read it.

const COOKIE_NAME = "access";

// Keep equal to ACCESS_TOKEN_LIFETIME in the Django settings.
const ACCESS_TOKEN_SECONDS = 15 * 24 * 60 * 60;

export function readToken(req) {
  return req.cookies[COOKIE_NAME] || null;
}

export function saveToken(res, token) {
  setCookie(res, token, ACCESS_TOKEN_SECONDS);
}

export function clearToken(res) {
  setCookie(res, "", 0);
}

function setCookie(res, value, maxAge) {
  const parts = [`${COOKIE_NAME}=${value}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}
