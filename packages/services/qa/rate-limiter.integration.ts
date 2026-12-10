import { once } from "node:events";
import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import { expect, it } from "vitest";
import { createRateTestServer } from "../../../apps/api/qa/rate-server";

it("shares limits across API instances and ignores untrusted forwarding headers", async () => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.pathname !== "/riven_ci" || !["localhost", "127.0.0.1"].includes(url.hostname))
    throw new Error("Expected a disposable loopback database");
  const bucket = randomUUID();
  const servers = [createRateTestServer(bucket),createRateTestServer(bucket)];
  try {
    await Promise.all(servers.map(server=>once(server,"listening")));
    const endpoints = servers.map(server=>"http://127.0.0.1:"+(server.address() as AddressInfo).port);
    const send = (instance:number, ip:string) => fetch(endpoints[instance]!, {headers:{"x-forwarded-for":ip}});
    expect((await fetch(endpoints[0]+"/batch", {headers:{"x-forwarded-for":"192.0.2.1"}})).status).toBe(204);
    const limited = await send(1,"192.0.2.2");
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
  } finally {
    await Promise.all(servers.map(server=>new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()))));
  }
});
