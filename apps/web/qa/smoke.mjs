/* global document, window */
import process from "node:process";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {randomUUID} from "node:crypto";
import {chromium} from "playwright";

async function seedExportFixture(email) {
  const url = new URL(process.env["DATABASE_URL"]);
  assert.ok(["localhost", "127.0.0.1"].includes(url.hostname) && url.pathname === "/riven_ci");
  const { Client } = createRequire(new URL("../../../packages/database/package.json", import.meta.url))("pg");
  const client = new Client({connectionString:url.href});
  const formId = randomUUID();
  await client.connect();
  try {
    const owner = await client.query('select id from "user" where email=$1', [email]);
    assert.equal(owner.rowCount, 1);
    await client.query("insert into forms(id,title,created_by,is_published) values($1,$2,$3,true)", [formId,"Export coverage",owner.rows[0].id]);
    await client.query("insert into form_submissions(form_id,values,created_at) select $1,'[]'::json,'2026-01-01'::timestamp from generate_series(1,121)", [formId]);
  } finally {
    await client.end();
  }
  return formId;
}

const executablePath = process.argv[2];
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  const page = await browser.newPage();
  await page.goto("http://localhost:3000/dashboard");
  await page.waitForURL("**/login");
  const ready = await page.request.get("http://localhost:8000/ready");
  assert.equal(ready.status(),200);
  // Check the credentialed preflight before exercising real tRPC reads and writes.
  const preflight = await page.request.fetch("http://localhost:8000/trpc/form.createForm?batch=1", {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:3000",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type,trpc-accept",
    },
  });
  assert.equal(preflight.status(), 204);
  assert.equal(preflight.headers()["access-control-allow-origin"], "http://localhost:3000");
  assert.equal(preflight.headers()["access-control-allow-credentials"], "true");
  await page.goto("http://localhost:3000/");
  await page.locator('#create a[href="/signup"]').click();
  await page.waitForURL("**/signup?inquiry=*");
  await page.getByPlaceholder("Jane Doe").fill("Release Tester");
  const email = randomUUID()+"@example.invalid";
  await page.getByPlaceholder("m@example.com").fill(email);
  const password = randomUUID()+"Aa1!";
  for (const field of await page.locator('input[type=password]').all()) await field.fill(password);
  await page.getByRole("button",{name:"Create account",exact:true}).click();
  await page.waitForURL("**/dashboard/forms/*", {timeout: 20000});
  await page.goto("http://localhost:3000/dashboard");
  await page.getByText("Project inquiry", {exact: true}).filter({visible: true}).first().waitFor();
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  const oauthStart = await page.request.get("http://localhost:3000/api/integrations/google/auth", {maxRedirects:0});
  assert.equal(oauthStart.status(),307);
  const google = new URL(oauthStart.headers().location);
  assert.equal(google.hostname,"accounts.google.com");
  const denial = new URL("http://localhost:3000/api/integrations/google/callback");
  denial.searchParams.set("state",google.searchParams.get("state"));
  denial.searchParams.set("error","raw-synthetic-provider-message");
  const denied = await page.request.get(denial.href, {maxRedirects:0});
  assert.equal(new URL(denied.headers().location).searchParams.get("error"),"OAuthDenied");
  const replayed = await page.request.get(denial.href, {maxRedirects:0});
  assert.equal(new URL(replayed.headers().location).searchParams.get("error"),"MissingStateCookie");
  const formId = await seedExportFixture(email);
  const publicPage = await browser.newPage();
  let browserFormRequests = 0;
  publicPage.on("request", request => {
    if (new URL(request.url()).pathname.includes("/trpc/form.getForm")) browserFormRequests++;
  });
  await publicPage.goto("http://localhost:3000/form/" + formId);
  await publicPage.getByText("Export coverage",{exact:true}).first().waitFor();
  await publicPage.goto("http://localhost:3000/form/" + randomUUID());
  await publicPage.getByText(/form not found/i).first().waitFor();
  assert.equal(browserFormRequests,0);
  await publicPage.close();

  await page.setViewportSize({width:1280,height:900});
  await page.goto("http://localhost:3000/dashboard/forms/" + formId + "/submissions");
  for (const [name, verify] of [
    ["JSON (.json)", async path => {
      const rows = JSON.parse(await readFile(path, "utf8"));
      assert.equal(rows.length,121);
      assert.equal(new Set(rows.map(row=>row.id)).size,121);
    }],
    ["CSV (.csv)", async path => assert.equal((await readFile(path,"utf8")).trim().split(/\r?\n/).length,122)],
    ["Excel (.xlsx)", async path => assert.equal((execFileSync("unzip",["-p",path,"xl/worksheets/sheet1.xml"],{encoding:"utf8"}).match(/<row[ >]/g) ?? []).length,122)],
  ]) {
    await page.getByRole("button",{name:"Export",exact:true}).click();
    const download = page.waitForEvent("download");
    await page.getByRole("menuitem",{name,exact:true}).click();
    await verify(await (await download).path());
  }
  console.log("Browser smoke passed: anonymous redirect, signup, signed-in dashboard, mobile width, API readiness and complete 121-row exports");
} finally { await browser.close(); }
