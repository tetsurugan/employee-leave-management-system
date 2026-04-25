import { Router } from "express";
import bcrypt from "bcryptjs";
import { requireAuth } from "../middleware.js";

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password || "");
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const row = req.db
    .prepare("SELECT id, email, name, role, password_hash FROM users WHERE email = ?")
    .get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  req.session.userId = row.id;
  req.session.role = row.role;
  req.session.name = row.name;
  return res.json({
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
    },
  });
});

authRouter.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: "Could not sign out." });
    res.json({ ok: true });
  });
});

authRouter.get("/me", requireAuth, (req, res) => {
  const row = req.db
    .prepare("SELECT id, email, name, role FROM users WHERE id = ?")
    .get(req.session.userId);
  if (!row) {
    req.session.destroy(() => {});
    return res.status(401).json({ error: "Session invalid." });
  }
  res.json({ user: row });
});
