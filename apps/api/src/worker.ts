import { startQueue } from "@repo/services/integrations/pgboss";
import { pool } from "@repo/database";
const boss = await startQueue();
console.info("Delivery worker ready");
const stop = async () => { await boss.stop({graceful:true}); await pool.end(); };
process.once("SIGTERM", () => void stop());
process.once("SIGINT", () => void stop());
