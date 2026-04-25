import { Router } from "express";
import { requireAuth, requireManager } from "../middleware.js";

export const requestsRouter = Router();
requestsRouter.use(requireAuth);

function dateOnly(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

requestsRouter.get("/", (req, res) => {
  const isManager = req.session.role === "manager";
  const rows = isManager
    ? req.db
        .prepare(
          `SELECT r.*, u.name AS employee_name, u.email AS employee_email
           FROM leave_requests r
           JOIN users u ON u.id = r.employee_id
           ORDER BY r.created_at DESC`
        )
        .all()
    : req.db
        .prepare(
          `SELECT r.*, u.name AS employee_name, u.email AS employee_email
           FROM leave_requests r
           JOIN users u ON u.id = r.employee_id
           WHERE r.employee_id = ?
           ORDER BY r.created_at DESC`
        )
        .all(req.session.userId);
  res.json({ requests: rows });
});

requestsRouter.post("/", (req, res) => {
  if (req.session.role !== "employee") {
    return res
      .status(403)
      .json({ error: "Only team members can submit leave requests from this view." });
  }
  const start = String(req.body?.startDate || "").trim();
  const end = String(req.body?.endDate || "").trim();
  const reason = String(req.body?.reason || "").trim() || null;
  if (!dateOnly(start) || !dateOnly(end)) {
    return res
      .status(400)
      .json({ error: "Start and end must be valid dates (YYYY-MM-DD)." });
  }
  if (start > end) {
    return res.status(400).json({ error: "Start date must be on or before end date." });
  }
  const now = new Date().toISOString();
  const result = req.db
    .prepare(
      `INSERT INTO leave_requests (employee_id, start_date, end_date, reason, status, created_at)
       VALUES (?, ?, ?, ?, 'pending', ?)`
    )
    .run(req.session.userId, start, end, reason, now);
  const row = req.db
    .prepare(
      `SELECT r.*, u.name AS employee_name, u.email AS employee_email
       FROM leave_requests r
       JOIN users u ON u.id = r.employee_id
       WHERE r.id = ?`
    )
    .get(result.lastInsertRowid);
  res.status(201).json({ request: row });
});

function getRequestById(db, id) {
  return db
    .prepare(
      `SELECT r.*, u.name AS employee_name, u.email AS employee_email
       FROM leave_requests r
       JOIN users u ON u.id = r.employee_id
       WHERE r.id = ?`
    )
    .get(id);
}

requestsRouter.patch("/:id/approve", requireManager, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid request id." });
  }
  const current = getRequestById(req.db, id);
  if (!current) return res.status(404).json({ error: "Request not found." });
  if (current.status !== "pending") {
    return res.status(409).json({ error: "Only pending requests can be approved." });
  }
  const decidedAt = new Date().toISOString();
  req.db
    .prepare(
      `UPDATE leave_requests
       SET status = 'approved', decided_at = ?, decided_by = ?
       WHERE id = ?`
    )
    .run(decidedAt, req.session.userId, id);
  res.json({ request: getRequestById(req.db, id) });
});

requestsRouter.patch("/:id/reject", requireManager, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid request id." });
  }
  const current = getRequestById(req.db, id);
  if (!current) return res.status(404).json({ error: "Request not found." });
  if (current.status !== "pending") {
    return res.status(409).json({ error: "Only pending requests can be rejected." });
  }
  const decidedAt = new Date().toISOString();
  req.db
    .prepare(
      `UPDATE leave_requests
       SET status = 'rejected', decided_at = ?, decided_by = ?
       WHERE id = ?`
    )
    .run(decidedAt, req.session.userId, id);
  res.json({ request: getRequestById(req.db, id) });
});
