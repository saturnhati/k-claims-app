import { Router } from "express";
import {
  checkPassword,
  clearSessionCookie,
  isAuthenticated,
  publicUser,
  requireAuth,
  setSessionCookie,
} from "../session.js";
import { setProfileName } from "../store.js";
import { loginRateLimit, resetRateLimit } from "../rate-limit.js";

const router = Router();

router.post("/login", loginRateLimit, (req, res) => {
  const password = String(req.body?.password ?? "");
  if (!password || !checkPassword(password)) {
    res.status(401).json({ error: "Password errata" });
    return;
  }
  resetRateLimit("login", req);
  setSessionCookie(res);
  res.json({ user: publicUser() });
});

router.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/session", (req, res) => {
  if (!isAuthenticated(req)) {
    res.json({ user: null });
    return;
  }
  res.json({ user: publicUser() });
});

router.post("/update-user", requireAuth, (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Nome mancante" });
    return;
  }
  setProfileName(name);
  res.json({ user: publicUser() });
});

export default router;
