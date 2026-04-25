import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { apiGet, apiPost, type LeaveRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/StatusBadge";
import s from "./SharedPage.module.css";

function formatRange(start: string, end: string) {
  if (start === end) return start;
  return `${start} → ${end}`;
}

export function MyRequestsPage() {
  const { state } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const { requests: r } = await apiGet<{ requests: LeaveRequest[] }>("/requests");
      setRequests(r);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Could not load requests.");
    }
  }, []);

  useEffect(() => {
    if (state.status === "signed_in" && state.user.role === "employee") {
      void load();
    }
  }, [load, state]);

  if (state.status !== "signed_in") {
    return null;
  }
  if (state.user.role === "manager") {
    return <Navigate to="/app/team" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!startDate || !endDate) {
      setFormError("Choose a start and end date.");
      return;
    }
    if (startDate > endDate) {
      setFormError("Start must be on or before end.");
      return;
    }
    setSubmitting(true);
    try {
      const { request } = await apiPost<
        { request: LeaveRequest },
        { startDate: string; endDate: string; reason: string }
      >("/requests", { startDate, endDate, reason });
      setRequests((prev) => (prev ? [request, ...prev] : [request]));
      setStartDate("");
      setEndDate("");
      setReason("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Submit failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1 className={s.pageTitle}>My leave requests</h1>
      <p className={s.lead}>
        Request paid time off. You will see <strong>Pending</strong> until a manager
        approves or rejects. Approved time appears on the org-wide list.
      </p>

      <section className={s.card} aria-labelledby="new-heading">
        <h2 id="new-heading" className={s.cardTitle}>
          New request
        </h2>
        {formError && <p className={s.errorBanner}>{formError}</p>}
        <form onSubmit={onSubmit}>
          <div className={s.formRow}>
            <div className={s.formGroup}>
              <label htmlFor="start">Start</label>
              <input
                id="start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className={s.formGroup}>
              <label htmlFor="end">End</label>
              <input
                id="end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <button className={s.btnPrimary} type="submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit request"}
            </button>
          </div>
          <div className={s.formGroup}>
            <label htmlFor="reason">Note (optional)</label>
            <textarea
              id="reason"
              name="reason"
              placeholder="e.g. family trip, medical, recharge day"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
            />
          </div>
        </form>
      </section>

      <section className={s.card} aria-labelledby="list-heading">
        <h2 id="list-heading" className={s.cardTitle}>
          Your submissions
        </h2>
        {loadError && <p className={s.errorBanner}>{loadError}</p>}
        {requests === null && !loadError && <p className={s.muted}>Loading…</p>}
        {requests && requests.length === 0 && (
          <p className={s.empty}>
            No requests yet. Add dates above to submit your first PTO.
          </p>
        )}
        {requests && requests.length > 0 && (
          <ul className={s.list}>
            {requests.map((r) => (
              <li key={r.id} className={s.requestRow}>
                <div>
                  <div className={s.requestTop}>
                    <StatusBadge status={r.status} />
                    <span className={s.dates}>{formatRange(r.start_date, r.end_date)}</span>
                  </div>
                  {r.reason && <p className={s.reason}>{r.reason}</p>}
                  <p className={s.meta}>Submitted {new Date(r.created_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
