import { Router } from "express";
// player state: GET/PUT /api/player — cash/bank/pos/vehicle, server-authoritative
export const playerRouter = Router();
playerRouter.get("/", (_req, res) => res.json({ todo: "player" }));
