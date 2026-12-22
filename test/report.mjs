import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const out = fileURLToPath(new URL("./output/report/", import.meta.url));
await mkdir(out, { recursive: true });
let version = "old";
const deal = (check) => `<form id="deal"><label>Start date <input type="date" name="start"></label><label>End date <input type="date" name="end"></label><button>Create contract</button> <span id="said"></span></form>
  <script>deal.onsubmit = (e) => { e.preventDefault(); said.textContent = ${check} ? "The end must be after the start" : "Contract created"; };</script>`;
const pages = { old: deal("false"), next: `${deal("deal.end.value <= deal.start.value")}<button onclick="throw new Error('the printer is on fire')">Print</button>` };
const server = createServer((req, res) => {
  if (req.url === "/favicon.ico") return res.writeHead(204).end();
  res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Contracts</title><h1>Contracts</h1>${pages[version]}`);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const { browser, release, openReport, close } = await setup(out, 90000);
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/`);
  const run = async () => {
    await page.bringToFront();
    await page.reload();
    await release(page, "15");
    return openReport();
  };
  const text = (report, where) => report.evaluate((w) => { const e = document.querySelector(w); return e.checkVisibility() ? e.innerText : ""; }, where);
  const press = async (report, where, name) => {
    await report.evaluate((w, n) => [...document.querySelectorAll(`${w} button`)].find((b) => b.textContent === n).click(), where, name);
    await new Promise((r) => setTimeout(r, 400));
  };

  let report = await run();
  assert.match(await text(report, "#bugs"), /ends before it starts|End date/);
  assert.equal(await text(report, "#since"), "", "nothing to compare the first time");
  await report.close();

  version = "next";
  report = await run();
  assert.match(await text(report, "#since"), /1 new.*1 not seen this time/);
  assert.match(await text(report, "#bugs"), /New[\s\S]*printer is on fire/);
  assert.match(await text(report, "#unseen"), /End date/);
  await report.bringToFront();
  await report.screenshot({ path: `${out}report.png`, fullPage: true });
  console.log("ok says what is new and what he did not see again");

  await press(report, "article", "Ignore");
  assert.equal(await text(report, "#title"), "The goblin found nothing");
  assert.match(await text(report, "#ignored"), /1 ignored bug/);
  await press(report, "#unseen", "Check it");
  await report.waitForFunction(() => /looks fixed/.test(document.querySelector("#unseen").textContent), { timeout: 15000, polling: 100 });
  console.log("ok checks an old bug and it is gone");
  await report.close();

  report = await run();
  assert.doesNotMatch(await text(report, "#bugs"), /printer/, "an ignored bug stays out");
  assert.equal(await text(report, "#unseen"), "", "a fixed bug is forgotten");
  await report.evaluate(() => { document.querySelector("#ignored").open = true; });
  assert.match(await text(report, "#ignored"), /printer/);
  await report.screenshot({ path: `${out}ignored.png`, fullPage: true });
  await press(report, "#ignored", "Report it again");
  assert.match(await text(report, "#bugs"), /printer/);
  console.log("ok ignores a bug until he is told not to");
  console.log("PASS");
} finally { await close(); server.close(); }
