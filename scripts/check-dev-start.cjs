const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { setTimeout: delay } = require("node:timers/promises");

async function run() {
  const child = spawn("pnpm", ["dev"], {detached: true, stdio: "inherit"});
  const exited = once(child, "exit");
  try {
    for (let attempt = 0; attempt < 60; attempt++) {
      if (child.exitCode !== null) throw new Error("Local development command exited");
      try {
        const [api, web] = await Promise.all([
          fetch("http://localhost:8000/ready", {signal:AbortSignal.timeout(3000)}),
          fetch("http://localhost:3000/login", {signal:AbortSignal.timeout(3000)}),
        ]);
        assert.equal(api.status,200);
        assert.equal(web.status,200);
        assert.equal((await api.json()).ready,true);
        console.log("Local pnpm dev startup verified");
        return;
      } catch {
        await delay(1000);
      }
    }
    throw new Error("Local development services did not become ready");
  } finally {
    if (child.exitCode === null && child.pid) {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
      const finished = await Promise.race([exited.then(() => true),delay(5000).then(() => false)]);
      if (!finished) process.kill(-child.pid, "SIGKILL");
    }
  }
}
run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
