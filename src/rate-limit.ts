import type { NextFunction, Request, Response } from "express";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

function clientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function purgeExpired(now: number): void {
  if (buckets.size <= MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimit(options: {
  name: string;
  windowMs: number;
  max: number;
}) {
  const { name, windowMs, max } = options;
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    purgeExpired(now);

    const key = `${name}:${clientKey(req)}`;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;

    if (bucket.count > max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      res.status(429).json({ error: "Troppe richieste, riprova tra poco" });
      return;
    }
    next();
  };
}

export const loginRateLimit = rateLimit({
  name: "login",
  windowMs: 5 * 60_000,
  max: 10,
});

export const uploadRateLimit = rateLimit({
  name: "upload",
  windowMs: 60_000,
  max: 30,
});

export function resetRateLimit(name: string, req: Request): void {
  buckets.delete(`${name}:${clientKey(req)}`);
}
