import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const out = fileURLToPath(new URL(`./output/${process.env.RUN ?? "1"}/`, import.meta.url));
await mkdir(out, { recursive: true });
const server = spawn(process.execPath, [fileURLToPath(new URL("../demo/server.mjs", import.meta.url))], { env: { ...process.env, PORT: "0" } });
const [line] = await once(server.stdout, "data", { signal: AbortSignal.timeout(5000) });
const port = String(line).match(/:(\d+)\s*$/)[1];
process.on("exit", () => server.kill());
const { browser, release, openReport, close } = await setup(out);
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${port}`);
  await release(page, process.env.SECONDS_TO_RUN ?? "30");
  await new Promise((r) => setTimeout(r, 6000));
  await page.screenshot({ path: `${out}running.png` });
  const report = await openReport();
  await report.waitForSelector("article");
  await report.screenshot({ path: `${out}report.png` });
  await report.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await report.screenshot({ path: `${out}report-end.png` });
  const run = await report.evaluate(async () => (await chrome.storage.local.get("lastRun")).lastRun);
  console.log(`${run.bugs.length} bugs, ${run.stepCount} actions, ${run.elapsed.toFixed(1)}s, ${run.reason}`);
  for (const b of run.bugs) console.log(`${b.at.toFixed(1).padStart(5)}s ${b.kind.padEnd(10)} x${b.count} ${b.shot ? "shot" : "    "} ${b.message}  <- ${b.steps.at(-1) ?? "page load"}`);
  await writeFile(`${out}run.json`, JSON.stringify({ ...run, bugs: run.bugs.map((b) => ({ ...b, shot: !!b.shot })) }, null, 2));
  const clean = await page.evaluate(() => ({ overlay: !!document.querySelector("bugoblin-overlay"), fetch: /native code/.test(fetch.toString()), confirm: /native code/.test(confirm.toString()) }));
  assert.deepEqual(clean, { overlay: false, fetch: true, confirm: true }, "the page is restored after the run");
  assert.equal(run.reason, "finished");
  assert.ok(run.bugs.some((b) => b.shot), "at least one screenshot");
  const kinds = new Set(run.bugs.map((b) => b.kind));
  for (const kind of ["resource", "exception", "http", "layout", "injection", "limit", "link"]) assert.ok(kinds.has(kind), `finds ${kind}`);
  assert.ok(kinds.size >= 6, `finds at least 6 kinds, got ${[...kinds]}`);
  console.log("PASS");
} finally { await close(); server.kill(); }
