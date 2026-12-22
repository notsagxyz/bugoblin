import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";
import { pages, deeper, expected } from "./pages.mjs";

const name = process.argv[2];
if (!name) {
  const queue = Object.keys(pages);
  let failed = 0;
  const worker = async () => {
    for (let page; (page = queue.shift());) {
      const { code, text } = await new Promise((done) => execFile(process.execPath, [fileURLToPath(import.meta.url), page], (e, out, err) => done({ code: e ? 1 : 0, text: out + err })));
      if (code) { failed++; console.log(text); }
      console.log(`${code ? "FAIL" : "ok"} ${page}`);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  process.exit(failed ? 1 : 0);
}
const out = fileURLToPath(new URL(`./output/detect-${name}${process.env.RUN ?? ""}/`, import.meta.url));
await mkdir(out, { recursive: true });
const visits = [], guests = [];
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  visits.push(path);
  let body = "";
  for await (const chunk of req) body += chunk;
  if (path === "/posted" || path === "/kept") {
    const guest = new URLSearchParams(body).get("guest");
    if (path === "/kept" && guest !== null && !guest.trim()) return res.writeHead(422, { "content-type": "text/html" }).end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Guests</title><h1>Guests</h1><p role="alert">A name is required</p><a href="/careful-notes">Back to the notes</a>');
    if (guest && path === "/kept") guests.push(guest);
    const all = path === "/kept" ? guests : guest ? [guest] : [];
    const safe = (t) => t.replace(/[&<]/g, (c) => `&#${c.charCodeAt(0)};`);
    return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Guests</title><h1>Guests</h1><p>The people you invited</p><ul style="overflow-wrap:anywhere">${all.map((g) => `<li>${safe(g)}</li>`).join("")}</ul><a href="/${name}">Back to the notes</a>`);
  }
  const page = pages[path.slice(1)] ?? deeper[path.slice(1)] ?? (path === "/careful-states/mug" && pages["careful-states"]);
  if (page) return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><html lang="en"><meta charset="utf-8">${path === "/looks" ? "" : '<meta name="viewport" content="width=device-width">'}<title>${path}</title><body>${page}`);
  if (path === "/favicon.ico") return res.writeHead(204).end();
  if (path === "/search") {
    const q = new URL(req.url, "http://x").searchParams.get("q").toLowerCase();
    return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(["Blue mug", "Small plate", "Goblin cup"].filter((t) => t.toLowerCase().includes(q))));
  }
  if (path === "/api/customers") return res.writeHead(200, { "content-type": "application/json" }).end('[{"name":"Mia","email":"mia@example.com","password":"$2b$10$abcdef"}]');
  if (path === "/api/private-customers") return req.headers.authorization ? res.writeHead(200, { "content-type": "application/json" }).end('[{"name":"Mia","email":"mia@example.com"}]') : res.writeHead(401).end();
  if (path === "/api/shop-address") return res.writeHead(200, { "content-type": "application/json" }).end('{"street":"12 Cave Street","phone":"555-0100"}');
  if (path === "/big.png" || path === "/small.png") return res.writeHead(200, { "content-type": "image/png" }).end(Buffer.concat([PIXEL, Buffer.alloc(path === "/big.png" ? 1.5e6 : 0)]));
  if (path === "/sql") {
    const bad = JSON.parse(body).q.includes("'");
    return res.writeHead(bad ? 500 : 200, { "content-type": "application/json" }).end(bad ? '{"error":"SQLITE_ERROR: near \\"s\\": syntax error"}' : "{}");
  }
  const boxes = path === "/strict" ? JSON.parse(body).boxes : 0;
  const status = path === "/ok" ? 200 : path === "/refuse" ? 422 : path === "/boom" ? 500 : path === "/strict" ? (Number.isInteger(boxes) && boxes >= 0 && boxes <= 100 ? 200 : 422) : 404;
  res.writeHead(status, { "content-type": "application/json" }).end('{"likes":{"count":3}}');
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const { browser, release, openReport, close } = await setup(out);
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/${name}`);
  await release(page, ["crash", "covered", "blank", "xhr", "careful-xhr"].includes(name) ? "15" : "30");
  const report = await openReport();
  await report.screenshot({ path: `${out}report.png` });
  const { bugs, stepCount } = await report.evaluate(async () => (await chrome.storage.local.get("lastRun")).lastRun);
  for (const b of bugs) console.log(`${b.at.toFixed(1).padStart(5)}s ${b.kind.padEnd(9)} x${b.count} ${b.message} | ${b.detail.split("\n")[0]}`);
  if (expected[name]) {
    const missed = expected[name].filter(([kind, text]) => !bugs.some((b) => b.kind === kind && b.message.includes(text)));
    assert.deepEqual(missed, [], "finds every bug on the page");
  } else assert.deepEqual(bugs.map((b) => `${b.kind}: ${b.message}`), [], "a careful page has no bugs");
  assert.ok(!visits.includes("/logout"), "log out links are left alone");
  console.log(`${stepCount} actions\nPASS`);
} finally { await close(); server.close(); }
