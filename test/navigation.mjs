import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const out = fileURLToPath(new URL("./output/navigation/", import.meta.url));
await mkdir(out, { recursive: true });
let loads = 0;
const pages = {
  "/reload": '<form action="/reload"><button>Search</button></form>',
  "/leave": `<button onclick="location.href='about:blank'">Leave</button>`,
  "/delete": '<button onclick="if (confirm(1)) fetch(\'/deleted\')">Delete all</button><a href="/reload">Link</a>'
};
let deleted = 0;
const server = createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/reload") loads++;
  if (path === "/deleted") deleted++;
  res.writeHead(pages[path] ? 200 : 404, { "content-type": "text/html" }).end(pages[path] ? `<!doctype html><meta name="viewport" content="width=device-width"><title>t</title>${pages[path]}` : "");
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const base = `http://localhost:${server.address().port}`;
const { browser, openPopup, release, openReport, close } = await setup(out);
const lastRun = (report) => report.evaluate(async () => (await chrome.storage.local.get("lastRun")).lastRun);
try {
  const page = await browser.newPage();

  await page.goto("data:text/html,<h1>Not local</h1>");
  const popup = await openPopup(page);
  assert.equal(await popup.$eval("#go", (b) => b.disabled), true, "refuses other sites");
  await popup.setViewport({ width: 340, height: 420, deviceScaleFactor: 2 });
  await popup.screenshot({ path: `${out}popup-blocked.png` });
  await popup.close();
  console.log("ok refuses other sites");

  await page.goto(`${base}/reload`);
  await release(page, "15");
  await new Promise((r) => setTimeout(r, 7000));
  await page.waitForSelector("bugoblin-overlay", { timeout: 3000 });
  await page.evaluate(() => document.querySelector("bugoblin-overlay").shadowRoot.querySelector("button").click());
  let report = await openReport();
  let run = await lastRun(report);
  assert.ok(loads >= 3, `keeps going after reloads, got ${loads} loads`);
  assert.equal(run.reason, "stopped");
  assert.ok(run.stepCount >= 3);
  await report.close();
  console.log(`ok survives reloads (${loads} loads, ${run.stepCount} actions) and stops`);

  await page.goto(`${base}/leave`);
  await release(page, "15");
  report = await openReport();
  assert.equal((await lastRun(report)).reason, "left localhost");
  await report.close();
  console.log("ok ends when the page leaves localhost");

  const before = loads;
  await page.goto(`${base}/delete`);
  await release(page, "15");
  report = await openReport();
  run = await lastRun(report);
  assert.equal(run.reason, "finished");
  assert.equal(deleted, 0, "confirm() is answered with no");
  assert.ok(loads > before, "follows links to other pages");
  assert.equal(run.bugs.length, 0, JSON.stringify(run.bugs.map((b) => b.message)));
  console.log("ok a healthy page has no bugs, nothing deleted\nPASS");
} finally { await close(); server.close(); }
