const base = "/api";

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(res.ok ? "Invalid response" : res.statusText);
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${base}${path}`, { credentials: "include" });
  const data = await parseJson<T & { error?: string }>(res);
  if (!res.ok) throw new Error((data as { error?: string }).error || "Request failed");
  return data;
}

export async function apiPost<T, B = unknown>(path: string, body?: B): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await parseJson<T & { error?: string }>(res);
  if (!res.ok) throw new Error((data as { error?: string }).error || "Request failed");
  return data;
}

export async function apiPatch<T>(path: string): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    method: "PATCH",
    credentials: "include",
  });
  const data = await parseJson<T & { error?: string }>(res);
  if (!res.ok) throw new Error((data as { error?: string }).error || "Request failed");
  return data;
}

export type User = {
  id: number;
  email: string;
  name: string;
  role: "employee" | "manager";
};

export type LeaveRequest = {
  id: number;
  employee_id: number;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  decided_at: string | null;
  decided_by: number | null;
  employee_name: string;
  employee_email: string;
};

export type UpcomingItem = {
  id: number;
  start_date: string;
  end_date: string;
  reason: string | null;
  employee_id: number;
  employee_name: string;
  employee_email: string;
};
