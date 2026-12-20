import "dotenv/config";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "./env";

import * as schema from "./schema";

const maxPoolSize = process.env.DB_POOL_MAX ? parseInt(process.env.DB_POOL_MAX, 10) : 5;
if (!Number.isInteger(maxPoolSize) || maxPoolSize < 1 || maxPoolSize > 100) throw new Error("DB_POOL_MAX must be between 1 and 100");

// Allow a cold TLS connection to the hosted database while bounding pool waits.
export const connectionTimeoutMs = Number(process.env.DB_CONNECTION_TIMEOUT_MS || 10000);
if (!Number.isInteger(connectionTimeoutMs) || connectionTimeoutMs < 1 || connectionTimeoutMs > 60000) {
  throw new Error("DB_CONNECTION_TIMEOUT_MS must be an integer between 1 and 60000");
}

declare global {
  var _dbPool: Pool | undefined;
}

if (!global._dbPool) {
  global._dbPool = new Pool({
    connectionString: env.DATABASE_URL,
    max: maxPoolSize,
    idleTimeoutMillis: 30000,
    statement_timeout: 15000,
    connectionTimeoutMillis: connectionTimeoutMs,
    keepAlive: true,
  });
  global._dbPool.on("error", () => { console.error("Idle PostgreSQL connection failed"); });
}

export const pool = global._dbPool;

export const db = drizzle(pool, { schema });
export * from "drizzle-orm";
export default db;
export { schema };