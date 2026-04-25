export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Sign in to continue." });
  }
  next();
}

export function requireManager(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Sign in to continue." });
  }
  if (req.session.role !== "manager") {
    return res.status(403).json({ error: "Manager access only." });
  }
  next();
}
