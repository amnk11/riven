import express from "express";
import { createRateLimiter } from "../src/rate-limiter.js";

export function createRateTestServer(bucket: string) {
  return express()
    .use(createRateLimiter({message: bucket, max: 2, windowMs: 60000, cost: req => req.path === "/batch" ? 2 : 1}))
    .get(["/", "/batch"], (_req, res) => { res.sendStatus(204); })
    .listen(0, "127.0.0.1");
}
