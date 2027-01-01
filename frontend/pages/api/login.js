import { backend } from "@/lib/backend";
import { saveToken } from "@/lib/session";

export default async function login(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });

  const { email, password } = req.body || {};
  try {
    const { access } = await backend("/token", {
      method: "POST",
      body: { username: email, password },
    });
    saveToken(res, access);
    return res.status(200).json({ success: true });
  } catch (error) {
    if (error.status === 401 || error.status === 400) {
      return res.status(error.status).json({ error: "The email or password is incorrect." });
    }
    console.error("Login failed:", error);
    return res.status(502).json({ error: "The server is not available. Please try again." });
  }
}
