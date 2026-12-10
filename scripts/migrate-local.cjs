const { spawnSync } = require("node:child_process");

const configured = process.env.DATABASE_URL;
let target;
try {
  target = new URL(configured);
} catch {
  console.error("Set DATABASE_URL to your local PostgreSQL connection before migrating.");
  process.exit(1);
}
const loopback = ["localhost", "127.0.0.1", "[::1]"];
if (!["postgres:", "postgresql:"].includes(target.protocol) || !loopback.includes(target.hostname) ||
    target.pathname !== "/dev" || target.search || target.hash) {
  console.error("Local migration requires a loopback PostgreSQL URL for the dev database, without connection options.");
  process.exit(1);
}
const result = spawnSync("pnpm", ["--filter", "@repo/database", "db:migrate"], { stdio: "inherit" });
if (result.error) console.error("Could not start the local migration command.");
process.exitCode = result.status ?? 1;
