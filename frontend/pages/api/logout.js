import { clearToken } from "@/lib/session";

export default function logout(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  clearToken(res);
  return res.status(200).json({ success: true });
}
