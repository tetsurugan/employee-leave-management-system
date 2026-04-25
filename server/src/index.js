import express from "express";
import cors from "cors";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { openDb, migrate, seedIfEmpty } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { requestsRouter } from "./routes/requests.js";
import { leaveRouter } from "./routes/leave.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const db = openDb();
migrate(db);
seedIfEmpty(db);

const app = express();
const isProd = process.env.NODE_ENV === "production";
const clientDist = path.join(__dirname, "..", "..", "client", "dist");

app.use(
  cors({
    origin: isProd
      ? true
      : ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    name: "leave.sid",
    secret: process.env.SESSION_SECRET || "dev-only-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use((req, res, next) => {
  req.db = db;
  next();
});

app.use("/api/auth", authRouter);
app.use("/api/requests", requestsRouter);
app.use("/api/leave", leaveRouter);

if (isProd && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Leave management API on http://localhost:${port}`);
});
