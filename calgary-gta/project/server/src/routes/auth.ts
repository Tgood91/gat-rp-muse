import { Router } from "express";
// auth/session: TODO wallet-signature or email login; issue httpOnly session cookie (SESSION_SECRET)
export const authRouter = Router();
authRouter.get("/", (_req, res) => res.json({ todo: "auth" }));
