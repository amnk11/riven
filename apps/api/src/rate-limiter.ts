import type {Request, Response, NextFunction} from "express";
import {createHash} from "node:crypto";
import {db,sql} from "@repo/database";
export function createRateLimiter(options:{windowMs:number;max:number;message:string;cost?:(req:Request)=>number}) {
  return async (req:Request,res:Response,next:NextFunction) => {
    const cost = options.cost?.(req) ?? 1;
    if (cost === 0) return next();
    const bucket = createHash("sha256").update(options.message + (req.ip ?? req.socket.remoteAddress ?? "unknown")).digest("hex");
    const result = await db.execute<{hits:number}>(sql`insert into request_windows(bucket,hits,expires_at)
      values(${bucket},${cost},now()+${options.windowMs} * interval '1 millisecond')
      on conflict(bucket) do update set hits=case when request_windows.expires_at<=now() then excluded.hits else request_windows.hits+excluded.hits end,
      expires_at=case when request_windows.expires_at<=now() then excluded.expires_at else request_windows.expires_at end returning hits`);
    if ((result.rows[0]?.hits ?? Infinity)>options.max)
      return res.set("Retry-After",String(Math.ceil(options.windowMs/1000))).status(429).json({error:options.message});
    next();
  };
}
