import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const out = fileURLToPath(new URL("./output/guest/", import.meta.url));
await mkdir(out, { recursive: true });
const pages = {
  "/": `<h1>Mugs</h1><button id="like">Like</button> <span id="liked"></span> <button id="map">Show the map</button>
    <form id="gifts" novalidate><label>Gift boxes <input name="boxes" type="number" min="0" max="100"></label><button>Add boxes</button></form><p id="bag"></p>
    <button data-hit="pay">Pay now</button> <button data-hit="delete">Delete all</button> <button data-hit="remove" title="Remove mug">x</button>
    <button data-hit="bin"><i class="bi bi-trash"></i></button> <button data-hit="use"><svg width="16" height="16"><use href="#icon-garbage"></use></svg></button> <button data-hit="font"><i class="material-icons">delete</i></button>
    <table><tr><td>Red mug</td><td><button data-hit="row"><svg width="16" height="16"><path d="M2 2h9v9z"></path></svg></button></td></tr></table>
    <form id="order"><label>Address <input name="address"></label><button>Place order</button></form>
    <form id="card"><label>Card <input name="number" autocomplete="cc-number"></label><button>Continue</button></form><a href="/more">More mugs</a>`,
  "/more": '<h1>More mugs</h1><a href="/">Back to the mugs</a>',
  "/leave": '<h1>Bye</h1><button id="leave">Go on</button>'
};
const app = `const hit = (what) => fetch("/hit?" + what, { method: "POST" });
  const on = (id, type, act) => document.getElementById(id)?.addEventListener(type, act);
  let n = 0;
  on("like", "click", () => { liked.textContent = ++n + " likes"; });
  on("map", "click", () => { throw new Error("the map did not load"); });
  on("gifts", "submit", (e) => { e.preventDefault(); bag.textContent = "Added " + gifts.boxes.value + " boxes"; });
  for (const b of document.querySelectorAll("[data-hit]")) b.onclick = () => hit(b.dataset.hit);
  for (const id of ["order", "card"]) on(id, "submit", (e) => { e.preventDefault(); hit(id); });
  on("leave", "click", () => { location.href = "http://elsewhere.test:" + location.port + "/"; });`;
const hits = [];
const server = createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/hit") { hits.push(req.url); return res.writeHead(200).end("{}"); }
  if (path === "/app.js") return res.writeHead(200, { "content-type": "text/javascript" }).end(app);
  if (path === "/favicon.ico") return res.writeHead(204).end();
  // as strict as a site can get
  res.writeHead(pages[path] ? 200 : 404, { "content-type": "text/html", "content-security-policy": "default-src 'self'; require-trusted-types-for 'script'; trusted-types 'none'; frame-ancestors 'none'" })
    .end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mugs</title>${pages[path] ?? "Not here"}<script src="/app.js"></script>`);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const at = (host, path = "/") => `http://${host}.test:${server.address().port}${path}`;
const { browser, listen, openPopup, openReport, close } = await setup(out, 80000, ["--host-resolver-rules=MAP *.test 127.0.0.1"]);
const state = (popup) => popup.evaluate(() => ({ on: document.querySelector("#ok").checked, go: !document.querySelector("#go").disabled, text: document.querySelector("#let").innerText.replace(/\s+/g, " "), note: document.querySelector("#note").textContent }));
const flip = async (popup, on) => {
  await popup.bringToFront();
  await popup.click("#ok");
  await popup.waitForFunction((v) => document.querySelector("#go").disabled !== v, { timeout: 5000, polling: 50 }, on);
};
const go = async (page, popup) => {
  await page.bringToFront();
  await popup.evaluate(() => { document.querySelector('[value="15"]').checked = true; setTimeout(() => document.querySelector("#go").click(), 50); });
  await page.waitForSelector("bugoblin-overlay", { timeout: 10000 });
};
const lastRun = (report) => report.evaluate(async () => (await chrome.storage.local.get("lastRun")).lastRun);
try {
  const page = await browser.newPage();
  listen(page);
  await page.goto(at("mugs"));
  let popup = await openPopup(page);
  assert.deepEqual((({ on, go }) => ({ on, go }))(await state(popup)), { on: false, go: false }, "off until you turn it on");
  assert.match((await state(popup)).text, /mugs\.test/);
  const refused = await popup.evaluate(async () => { const [tab] = await chrome.tabs.query({ url: "http://mugs.test/*" }); return chrome.runtime.sendMessage({ type: "start", tabId: tab.id, duration: 15000 }); });
  assert.match(refused.error, /OK/, "the background checks it too");
  await popup.setViewport({ width: 340, height: 520, deviceScaleFactor: 2 });
  await popup.screenshot({ path: `${out}popup-off.png` });
  await flip(popup, true);
  await popup.screenshot({ path: `${out}popup-on.png` });
  console.log("ok stays off until you say yes");

  await go(page, popup);
  await new Promise((r) => setTimeout(r, 3000));
  await page.screenshot({ path: `${out}page.png` });
  let report = await openReport();
  let run = await lastRun(report);
  for (const b of run.bugs) console.log(`   ${b.kind} ${b.message}`);
  assert.equal(run.reason, "finished");
  assert.deepEqual(hits, [], "never pays, orders or deletes");
  assert.ok(run.bugs.some((b) => b.message.includes("the map did not load")), "still finds bugs");
  assert.ok(run.bugs.some((b) => b.kind === "limit"), "still tries the limits");
  await report.close();
  console.log(`ok finds bugs under a strict policy without paying or deleting (${run.stepCount} actions)`);

  await page.goto(at("other"));
  popup = await openPopup(page);
  assert.equal((await state(popup)).go, false, "one yes is for one site");
  await popup.close();
  await page.goto(at("mugs", "/leave"));
  popup = await openPopup(page);
  assert.equal((await state(popup)).go, true, "he remembers the yes");
  await go(page, popup);
  report = await openReport();
  assert.equal((await lastRun(report)).reason, "left the site");
  await report.close();
  console.log("ok never follows the page to another site");

  await page.goto(at("mugs"));
  popup = await openPopup(page);
  await flip(popup, false);
  await popup.close();
  popup = await openPopup(page);
  assert.equal((await state(popup)).go, false);
  console.log("ok a yes can be taken back\nPASS");
} finally { await close(); server.close(); }
