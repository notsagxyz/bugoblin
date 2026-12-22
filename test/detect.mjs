import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const send = "const send = (url, data) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });";
const pages = {
  broken: `
    <form id="book" novalidate><label>Seats <input name="seats" type="number" min="1" max="8" value="2"></label><label>Guest <input name="guest" required></label><button>Book</button></form>
    <p><input id="hours" type="number" aria-label="Hours"><button id="quote">Get quote</button> <output id="price"></output></p>
    <button id="rate">Average rating</button> <b id="stars"></b>
    <form id="join" novalidate><input name="nick" placeholder="Nickname"><button>Join</button></form>
    <button id="sync">Sync</button>
    <p><input id="note" placeholder="Note"><button id="save">Save note</button> <span id="saved"></span></p>
    <a href="/missing">Prices</a> <a href="#nowhere">Contact</a>
    <script>${send}
      book.onsubmit = (e) => { e.preventDefault(); send("/ok", Object.fromEntries(new FormData(book))); };
      quote.onclick = () => { price.textContent = "$" + (hours.value * 20).toFixed(2); };
      rate.onclick = () => { stars.textContent = 0 / 0; };
      join.onsubmit = (e) => { e.preventDefault(); send("/refuse", { nick: join.nick.value }); };
      sync.onclick = async () => { for (let i = 0; i < 20; i++) await fetch("/ok?page=1"); };
      save.onclick = () => { saved.textContent = note.value.replace("{{7*7}}", 7 * 7); };
    </script>`,
  careful: `
    <nav><a href="/careful?tab=2">Home</a> <a href="/ok">Prices</a> <a href="#terms">Terms</a> <a href="#tab-two" id="tab">Second tab</a> <a href="/logout">Log out</a></nav>
    <form id="book"><label>Seats <input name="seats" type="number" min="1" max="8" value="2"></label><label>Guest <input name="guest" pattern=".*\\S.*" required></label>
      <label>Day <input name="day" type="date" min="2030-01-01"></label><label><input type="checkbox" required> I agree</label><button>Book</button> <span id="booked"></span></form>
    <form id="order" novalidate><label>Boxes <input name="boxes" type="number" min="0" max="100" value="1"></label><button>Order</button> <span id="problem"></span></form>
    <p><input id="hours" type="number" min="0" max="40" aria-label="Hours"><button id="quote">Get quote</button> <output id="price"></output></p>
    <form id="join" novalidate><input name="nick" placeholder="Nickname"><button>Join</button></form>
    <p><input id="stock" type="number" min="0" max="10" aria-label="Stock"><button id="set">Set stock</button> <output id="left"></output></p>
    <input type="range" min="0" max="10" aria-label="Volume">
    <p id="terms">Discount -$5.00 for members. A setting is undefined until you save it.</p><code>NaN</code>
    <script>${send}
      tab.onclick = (e) => { e.preventDefault(); };
      book.onsubmit = async (e) => { e.preventDefault(); if (book.busy) return; book.busy = true; const r = await send("/ok", Object.fromEntries(new FormData(book))); setTimeout(() => { book.busy = false; }, 600); booked.textContent = r.ok ? "Booked" : "Try again"; };
      order.onsubmit = async (e) => { e.preventDefault(); if (order.busy) return; order.busy = true; const r = await send("/strict", { boxes: Number(order.boxes.value) }); problem.textContent = r.ok ? "Ordered" : "Boxes must be between 0 and 100, not " + order.boxes.value; setTimeout(() => { order.busy = false; }, 600); };
      quote.onclick = () => { const h = hours.valueAsNumber; price.textContent = h >= 0 && h <= 40 ? "$" + (Math.abs(h) * 20).toFixed(2) : "Pick 0 to 40 hours, " + hours.value + " is out of range"; };
      join.onsubmit = async (e) => { e.preventDefault(); if (join.busy) return; join.busy = true; const r = await send("/refuse", { nick: join.nick.value }); if (!r.ok) alert("That name is taken"); join.busy = false; };
      stock.onchange = () => { stock.value = Math.min(10, Math.max(0, Math.round(stock.valueAsNumber || 0))); };
      set.onclick = () => { left.textContent = stock.value + " left"; };
    </script>`,
  covered: '<button>Buy</button><a href="#%zz">Odd</a><div style="position:fixed;inset:0;background:#fff">Loading</div>',
  crash: '<form action="/boom" method="post"><input name="q" placeholder="Search"><button>Go</button></form>'
};
const name = process.argv[2] ?? "broken";
const out = fileURLToPath(new URL(`./output/detect-${name}${process.env.RUN ?? ""}/`, import.meta.url));
await mkdir(out, { recursive: true });
const visits = [];
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  visits.push(path);
  let body = "";
  for await (const chunk of req) body += chunk;
  const page = pages[path.slice(1)];
  if (page) return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><meta charset="utf-8"><title>${path}</title><body>${page}`);
  if (path === "/favicon.ico") return res.writeHead(204).end();
  const boxes = path === "/strict" ? JSON.parse(body).boxes : 0;
  const status = path === "/ok" ? 200 : path === "/refuse" ? 422 : path === "/boom" ? 500 : path === "/strict" ? (Number.isInteger(boxes) && boxes >= 0 && boxes <= 100 ? 200 : 422) : 404;
  res.writeHead(status, { "content-type": "application/json" }).end("{}");
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const { browser, release, openReport, close } = await setup(out);
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/${name}`);
  await release(page, ["crash", "covered"].includes(name) ? "15" : "30");
  const report = await openReport();
  await report.screenshot({ path: `${out}report.png` });
  const { bugs, stepCount } = await report.evaluate(async () => (await chrome.storage.local.get("lastRun")).lastRun);
  for (const b of bugs) console.log(`${b.at.toFixed(1).padStart(5)}s ${b.kind.padEnd(9)} x${b.count} ${b.message} | ${b.detail.split("\n")[0]}`);
  const has = (kind, text) => assert.ok(bugs.some((b) => b.kind === kind && b.message.includes(text)), `finds ${kind}: ${text}`);
  if (name === "covered") assert.equal(bugs.length, 0, "a covered page does not freeze him");
  else if (name === "careful") {
    assert.deepEqual(bugs.map((b) => `${b.kind}: ${b.message}`), [], "a careful page has no bugs");
    assert.ok(!visits.includes("/logout"), "log out links are left alone");
  } else if (name === "crash") has("http", "/boom returned 500");
  else {
    has("limit", '"Seats" accepts 1 to 8'); has("limit", '"Guest" is required'); has("limit", "negative amount");
    has("text", "NaN"); has("silent", "/refuse returned 422"); has("loop", "/ok"); has("injection", "template");
    has("link", "/missing"); has("link", "#nowhere");
  }
  console.log(`${stepCount} actions\nPASS`);
} finally { await close(); server.close(); }
