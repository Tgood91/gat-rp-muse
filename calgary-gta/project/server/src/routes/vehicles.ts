import { Router } from "express";
// vehicles: TODO buy/own/switch; catalogue from shared
export const vehiclesRouter = Router();
vehiclesRouter.get("/", (_req, res) => res.json({ todo: "vehicles" }));
