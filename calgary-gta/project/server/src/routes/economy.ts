import { Router } from "express";
// economy: TODO transfers, marketplace; identical inventory/economy across cities (hard rule)
export const economyRouter = Router();
economyRouter.get("/", (_req, res) => res.json({ todo: "economy" }));
