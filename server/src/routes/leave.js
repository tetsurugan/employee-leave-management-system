import { Router } from "express";
import { requireAuth } from "../middleware.js";

export const leaveRouter = Router();
leaveRouter.use(requireAuth);

/** Upcoming approved leave (today onward), for operational visibility. */
leaveRouter.get("/upcoming", (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = req.db
    .prepare(
      `SELECT r.id, r.start_date, r.end_date, r.reason, u.id AS employee_id, u.name AS employee_name, u.email AS employee_email
       FROM leave_requests r
       JOIN users u ON u.id = r.employee_id
       WHERE r.status = 'approved' AND r.end_date >= ?
       ORDER BY r.start_date ASC, r.id ASC`
    )
    .all(today);
  res.json({ items: rows });
});
