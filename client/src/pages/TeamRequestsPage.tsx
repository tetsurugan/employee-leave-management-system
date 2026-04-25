import { useCallback, useEffect, useState } from "react";
import { apiGet, apiPatch, type LeaveRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/StatusBadge";
import s from "./SharedPage.module.css";

function formatRange(start: string, end: string) {
  if (start === end) return start;
  return `${start} → ${end}`;
}

export function TeamRequestsPage() {
  const { state } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
    if (state.status === "signed_in" && state.user.role === "manager") {
      void load();
    }
  }, [load, state]);

  async function approve(id: number) {
    setActionError(null);
    setActionId(id);
    try {
      const { request } = await apiPatch<{ request: LeaveRequest }>(
        `/requests/${id}/approve`
      );
      setRequests((prev) =>
        prev
          ? prev.map((x) => (x.id === id ? request : x))
          : null
      );
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setActionId(null);
    }
  }

  async function reject(id: number) {
    setActionError(null);
    setActionId(id);
    try {
      const { request } = await apiPatch<{ request: LeaveRequest }>(
        `/requests/${id}/reject`
      );
      setRequests((prev) =>
        prev
          ? prev.map((x) => (x.id === id ? request : x))
          : null
      );
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setActionId(null);
    }
  }

  if (state.status !== "signed_in" || state.user.role !== "manager") {
    return null;
  }

  return (
    <>
      <h1 className={s.pageTitle}>Team leave requests</h1>
      <p className={s.lead}>
        Review PTO for your team. Approve to add approved dates to the upcoming leave view,
        or reject with a clear status for the employee.
      </p>
      {actionError && <p className={s.errorBanner}>{actionError}</p>}

      <section className={s.card} aria-labelledby="queue-heading">
        <h2 id="queue-heading" className={s.cardTitle}>
          Queue
        </h2>
        {loadError && <p className={s.errorBanner}>{loadError}</p>}
        {requests === null && !loadError && <p className={s.muted}>Loading…</p>}
        {requests && requests.length === 0 && (
          <p className={s.empty}>
            No leave requests in the system yet. When team members submit PTO, they will
            appear here.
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
                  <p className={s.who}>
                    {r.employee_name} <span className={s.muted}>({r.employee_email})</span>
                  </p>
                  {r.reason && <p className={s.reason}>{r.reason}</p>}
                  <p className={s.meta}>Submitted {new Date(r.created_at).toLocaleString()}</p>
                </div>
                <div className={s.rowActions}>
                  {r.status === "pending" && (
                    <>
                      <button
                        type="button"
                        className={s.btnGhost}
                        onClick={() => void approve(r.id)}
                        disabled={actionId === r.id}
                      >
                        {actionId === r.id ? "…" : "Approve"}
                      </button>
                      <button
                        type="button"
                        className={s.btnDanger}
                        onClick={() => void reject(r.id)}
                        disabled={actionId === r.id}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
