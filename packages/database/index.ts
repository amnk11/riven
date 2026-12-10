import "dotenv/config";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "./env";

import * as schema from "./schema";

const maxPoolSize = process.env.DB_POOL_MAX ? parseInt(process.env.DB_POOL_MAX, 10) : 5;
if (!Number.isInteger(maxPoolSize) || maxPoolSize < 1 || maxPoolSize > 100) throw new Error("DB_POOL_MAX must be between 1 and 100");

declare global {
  var _dbPool: Pool | undefined;
}

if (!global._dbPool) {
  global._dbPool = new Pool({
    connectionString: env.DATABASE_URL,
    max: maxPoolSize,
    idleTimeoutMillis: 30000,
    statement_timeout: 15000,
    connectionTimeoutMillis: 2000,
    keepAlive: true,
  });
  global._dbPool.on("error", () => { console.error("Idle PostgreSQL connection failed"); });
}

export const pool = global._dbPool;

export const db = drizzle(pool, { schema });
export * from "drizzle-orm";
export default db;
export { schema };