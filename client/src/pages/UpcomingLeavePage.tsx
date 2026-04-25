import { useCallback, useEffect, useState } from "react";
import { apiGet, type UpcomingItem } from "../api";
import { useAuth } from "../context/AuthContext";
import s from "./SharedPage.module.css";

function formatRange(start: string, end: string) {
  if (start === end) return start;
  return `${start} → ${end}`;
}

function sortKey(d: string) {
  return d.replace(/-/g, "");
}

export function UpcomingLeavePage() {
  const { state } = useAuth();
  const [items, setItems] = useState<UpcomingItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { items: list } = await apiGet<{ items: UpcomingItem[] }>("/leave/upcoming");
      const sorted = [...list].sort(
        (a, b) => sortKey(a.start_date).localeCompare(sortKey(b.start_date)) || a.id - b.id
      );
      setItems(sorted);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load leave.");
    }
  }, []);

  useEffect(() => {
    if (state.status === "signed_in") {
      void load();
    }
  }, [load, state]);

  if (state.status !== "signed_in") {
    return null;
  }

  return (
    <>
      <h1 className={s.pageTitle}>Upcoming approved leave</h1>
      <p className={s.lead}>
        A simple operational view: approved PTO with end dates on or after today, sorted by
        start date. Use it to plan coverage and know who is out.
      </p>
      {error && <p className={s.errorBanner}>{error}</p>}

      <section className={s.card} aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="sr-only">
          Approved leave list
        </h2>
        {items === null && !error && <p className={s.muted}>Loading…</p>}
        {items && items.length === 0 && (
          <p className={s.empty}>
            No approved leave coming up. When managers approve PTO, entries appear here
            automatically.
          </p>
        )}
        {items && items.length > 0 && (
          <ul className={s.list}>
            {items.map((r) => (
              <li key={r.id} className={s.requestRow}>
                <div>
                  <div className={s.requestTop}>
                    <span className={s.dates}>{formatRange(r.start_date, r.end_date)}</span>
                  </div>
                  <p className={s.who}>
                    {r.employee_name}{" "}
                    <span className={s.muted}>({r.employee_email})</span>
                  </p>
                  {r.reason && <p className={s.reason}>{r.reason}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
