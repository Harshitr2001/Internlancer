import { backend } from "@/lib/backend";
import { clearToken, readToken } from "@/lib/session";

/** Say who is logged in. A visitor is a normal answer here, not an error. */
export default async function session(req, res) {
  const token = readToken(req);
  if (!token) return res.status(200).json({ user: null });

  try {
    return res.status(200).json({ user: await backend("/me", { token }) });
  } catch (error) {
    if (error.status === 401) clearToken(res);
    else console.error("Could not load the session:", error);
    return res.status(200).json({ user: null });
  }
}
