const { createRequire } = require("node:module");
const { resolve } = require("node:path");
const { Client } = createRequire(resolve("packages/database/package.json"))("pg");

async function bootstrap() {
  const url = new URL(process.env.DATABASE_URL);
  if (url.hostname !== "127.0.0.1" || url.pathname !== "/riven_ci" || url.username !== "riven_ci") {
    throw new Error("Staging bootstrap requires the disposable loopback database");
  }
  const fingerprint = process.argv.includes("--fingerprint");
  if (!fingerprint) url.pathname = "/postgres";
  const client = new Client({ connectionString: url.href });
  await client.connect();
  try {
    if (fingerprint) {
      const {rows} = await client.query(`select
        (select count(*) from drizzle.__drizzle_migrations) as migrations,
        (select count(*) from forms) as forms,
        (select count(*) from integration_deliveries) as deliveries,
        (select count(*) from submission_ai_jobs) as ai_jobs,
        (select count(*) from form_submissions) as responses,
        (select md5(string_agg(id::text || coalesce(values::text,''), '|' order by id)) from form_submissions) as response_checksum`);
      if (Number(rows[0].responses) < 121) throw new Error("The staging restore fixture is incomplete");
      console.log(JSON.stringify(rows[0]));
    } else {
      await client.query("create database riven_ci");
    }
  } finally {
    await client.end();
  }
}

bootstrap().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
