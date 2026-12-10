import http from "node:http";
import { pool } from "@repo/database";
import { app } from "./server.js";
import { env } from "./env.js";

if (!process.env.VERCEL) {
  const server = http.createServer(app);
  server.listen(Number(env.PORT ?? 8000));
  const shutdown = () => {
    server.close(() => { void pool.end(); });
    setTimeout(() => server.closeAllConnections(), 15000).unref();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
export default app;
