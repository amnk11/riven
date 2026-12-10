const assert = require("node:assert/strict");
const { readdir, readFile } = require("node:fs/promises");
const { join } = require("node:path");

async function scan() {
  const required = ["BETTER_AUTH_SECRET", "INTEGRATION_ENCRYPTION_KEY"];
  const optional = ["DATABASE_URL", "RESEND_API_KEY", "IMAGEKIT_PRIVATE_KEY", "GOOGLE_INTEGRATION_CLIENT_SECRET"];
  for (const name of required) {
    assert.ok(process.env[name]?.length >= 24, "Missing isolated build canary: " + name);
  }
  const canaries = [...required, ...optional].flatMap(name =>
    process.env[name]?.length >= 24 ? [{name, value:Buffer.from(process.env[name])}] : []);
  const root = "apps/web/.next/static";
  let files = 0;
  async function walk(directory) {
    for (const item of await readdir(directory, {withFileTypes:true})) {
      assert.ok(!/^\.env(?:\.|$)/i.test(item.name), "Environment file found in the public build");
      const path = join(directory,item.name);
      if (item.isDirectory()) await walk(path);
      if (!item.isFile()) continue;
      files++;
      const contents = await readFile(path);
      for (const {name,value} of canaries) {
        assert.ok(!contents.includes(value), "Private build canary exposed in public artifacts: " + name);
      }
    }
  }
  await walk(root);
  assert.ok(files > 0, "No public build artifacts checked");
  console.log("Public artifact scan passed across " + files + " files");
}
scan().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
