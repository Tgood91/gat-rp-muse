import { Router } from "express";
// jobs: TODO job list/start/complete with server-side payout validation
export const jobsRouter = Router();
jobsRouter.get("/", (_req, res) => res.json({ todo: "jobs" }));
