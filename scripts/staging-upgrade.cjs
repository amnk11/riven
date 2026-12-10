const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const { mkdtemp, readFile, writeFile, mkdir, copyFile } = require("node:fs/promises");
const { randomUUID } = require("node:crypto");
const { tmpdir } = require("node:os");
const { resolve, join } = require("node:path");
const load = createRequire(resolve("packages/database/package.json"));
const { Pool } = load("pg");
const { drizzle } = load("drizzle-orm/node-postgres");
const { migrate } = load("drizzle-orm/node-postgres/migrator");

async function verifyUpgrade() {
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.pathname, "/riven_ci");
  assert.equal(url.username, "riven_ci");
  const migrations = resolve("packages/database/drizzle");
  const journal = JSON.parse(await readFile(join(migrations, "meta/_journal.json"), "utf8"));
  const boundary = journal.entries.findIndex(entry => entry.tag === "0016_upload_field_identity");
  assert.ok(boundary > 0);
  const previous = await mkdtemp(join(tmpdir(), "riven-old-schema."));
  await mkdir(join(previous, "meta"));
  const entries = journal.entries.slice(0, boundary);
  await writeFile(join(previous, "meta/_journal.json"), JSON.stringify({...journal, entries}));
  for (const {tag} of entries) await copyFile(join(migrations, tag + ".sql"), join(previous, tag + ".sql"));

  const pool = new Pool({connectionString:url.href});
  const db = drizzle(pool);
  try {
    await migrate(db, {migrationsFolder:previous});
    const owner = randomUUID();
    const formId = randomUUID();
    const fieldId = randomUUID();
    const uploadId = randomUUID();
    await pool.query('insert into "user"(id,name,email) values($1,$2,$3)', [owner,"Upgrade fixture",owner+"@example.invalid"]);
    await pool.query("insert into forms(id,title,created_by) values($1,$2,$3)", [formId,"Restore QA",owner]);
    await pool.query("insert into form_fields(id,form_id,label,label_key,type,index) values($1,$2,'Upload','upload','FILE_UPLOAD',1)", [fieldId,formId]);
    await pool.query("insert into upload_intents(id,field_id,form_id) values($1,$2,$3)", [uploadId,fieldId,formId]);
    await migrate(db, {migrationsFolder:migrations});
    const {rows} = await pool.query("select form_id,field_id,original_field_id from upload_intents where id=$1", [uploadId]);
    assert.deepEqual(rows, [{form_id:formId,field_id:fieldId,original_field_id:fieldId}]);
    console.log("Staging upgrade preserved a legacy upload and backfilled its stable field ID");
  } finally {
    await pool.end();
  }
}
verifyUpgrade().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
