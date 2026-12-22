import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const out = fileURLToPath(new URL("./output/repeat/", import.meta.url));
await mkdir(out, { recursive: true });
let version = "broken";
const form = (check) => `<form id="deal"><label>Start date <input type="date" name="start"></label><label>End date <input type="date" name="end"></label><button>Create contract</button> <span id="said"></span></form>
  <script>deal.onsubmit = (e) => { e.preventDefault(); said.textContent = ${check} ? "The end must be after the start" : "Contract created"; };</script>`;
const pages = { broken: form("false"), fixed: form("deal.end.value <= deal.start.value"), empty: "<p>Closed for today</p>" };
const server = createServer((req, res) => {
  if (req.url === "/favicon.ico") return res.writeHead(204).end();
  res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Contracts</title><h1>Contracts</h1>${pages[version]}`);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const { browser, release, openReport, close } = await setup(out);
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/`);
  await release(page, "15");
  const report = await openReport();
  const lastRun = () => report.evaluate(async () => (await chrome.storage.local.get("lastRun")).lastRun);
  const { id, message } = (await lastRun()).bugs.find((b) => b.kind === "clash");
  const repeat = async () => {
    const before = (await lastRun()).bugs.find((b) => b.id === id).again?.at;
    await report.evaluate((m) => [...document.querySelectorAll("article")].find((a) => a.textContent.includes(m)).querySelector("button.main").click(), message);
    for (let i = 0; i < 200; i++) {
      const { again } = (await lastRun()).bugs.find((b) => b.id === id);
      if (again && again.at !== before) return again.result;
      await new Promise((r) => setTimeout(r, 100));
    }
    return "nothing";
  };
  const note = () => report.evaluate((m) => [...document.querySelectorAll("article")].find((a) => a.textContent.includes(m)).querySelector(".again").textContent, message);
  for (const [now, result, text] of [["broken", "still", /Still there/], ["fixed", "gone", /looks fixed/], ["empty", "lost", /could not get that far/]]) {
    version = now;
    assert.equal(await repeat(), result, `${now} page`);
    assert.match(await note(), text);
    if (now === "broken") { await report.bringToFront(); await report.screenshot({ path: `${out}report.png` }); }
    console.log(`ok a ${now} page says "${result}"`);
  }
  assert.ok((await browser.pages()).filter((p) => p.url().startsWith("http://localhost")).length <= 2, "it cleans up its own tab");
  console.log("PASS");
} finally { await close(); server.close(); }
