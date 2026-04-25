# Employee Leave Management System

A full-stack leave management app where employees can submit PTO requests and managers can approve, reject, and view scheduled absences. It is designed as a small **internal company tool**—clear workflows, no HR-suite bloat.

## Who it is for

| Role | What they do |
|------|----------------|
| **Team members** | Submit PTO, see their requests, and track **Pending** / **Approved** / **Rejected** |
| **Managers** | See all team leave requests, **approve** or **reject** pending items |
| **Everyone signed in** | See **upcoming approved leave** in one operational list (sorted by start date) |

## Product workflows

**Employee**

1. Sign in with the team demo account.  
2. Open **My requests**, pick start and end dates, add an optional note, and submit.  
3. The new row appears with status **Pending** until a manager acts.  
4. Open **Upcoming leave** to see org-wide **approved** time off (including their own when approved).

**Manager**

1. Sign in with the manager demo account.  
2. Open **Team requests** to see every submission. For each **Pending** row, choose **Approve** or **Reject**.  
3. Open **Upcoming leave** to plan around who is out.

## Request statuses

- **Pending** — submitted, waiting for a decision.  
- **Approved** — manager approved; appears on the upcoming list if the range is still in the future.  
- **Rejected** — manager rejected; not shown on the upcoming list.

The operational view is a **chronological list** of approved leave (not a full calendar), to keep scope small and the UX easy to scan.

## Stack

| Layer | Technology |
|------|------------|
| **Frontend** | React 18, TypeScript, Vite, React Router |
| **Backend** | Node.js, Express |
| **Data** | SQLite via Node’s built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) (`DatabaseSync`) — no extra native database drivers |
| **Auth (demo)** | Express sessions with `bcryptjs` password hashes; role stored in the session |

**Requirements:** **Node.js 22.5+** (24 LTS is ideal) for `node:sqlite`.

## Run locally

From the project root:

```bash
npm install:all
```

Start API + UI in development (Vite on **5173** proxies `/api` to the server on **3000**, so the browser stays same-origin and session cookies work):

```bash
npm run dev
```

Then open **http://localhost:5173**.

**Production-style** (build client, serve `client/dist` from Express):

```bash
npm run build
npm start
```

Open **http://localhost:3000**. Set `SESSION_SECRET` to a long random string in real deployments.

## Demo accounts

| Email | Role | Password |
|-------|------|----------|
| `employee@test.com` | Team member (submit and track own PTO) | `demo123` |
| `manager@test.com` | Manager (team queue + actions) | `demo123` |

The database file is created at `server/data/app.db` on first run (gitignored). Delete that file to reset all data and re-seed the two demo users.

## Project layout

- `client/` — Vite + React + TypeScript SPA  
- `server/` — Express API, session auth, leave endpoints  
- `server/src/routes/` — `auth`, `requests`, `leave` (upcoming approved list)  

## Relationship to the reference “Vacation Scheduler” repo

The public [Vacation_scheduler](https://github.com/tetsurugan/Vacation_scheduler) repository is an **Android (Java/Room) capstone** with a GitHub Pages **download/landing** site. This project **does not** embed that app; it reuses the **time-off / scheduling** idea as inspiration and implements a **new** web app with PTO requests and manager approval, suitable for a resume or portfolio as a self-contained product.

## License

This project is for portfolio and learning use; adapt the license to your needs.
