import { preview } from "vite";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { launch } from "./chrome.mjs";
const sizes = { desktop: [1440, 900], phone: [390, 844], small: [360, 640] };
const name = process.argv[2] ?? "desktop";
const [width, height] = sizes[name];
const phone = name !== "desktop";
const out = `test/output/site-${name}`;
await mkdir(out, { recursive: true });
const server = await preview({ preview: { port: 0, host: "127.0.0.1" } });
const browser = await launch({ ignoreDefaultArgs: ["--hide-scrollbars", "--mute-audio"], args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const timer = setTimeout(() => { console.error("Timed out"); browser.process().kill(); process.exit(1); }, 55000);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = false;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => ["error", "warn"].includes(m.type()) && errors.push(m.text()));
  await page.setViewport({ width, height, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => document.querySelector("#stage").scene, { timeout: 10000 });
  const order = await page.$$eval(".step", (s) => s.map((e) => e.dataset.breaks));
  const toCard = (i) => page.evaluate((i) => {
    const step = document.querySelectorAll(".step")[i].getBoundingClientRect();
    scrollTo(0, scrollY + step.top + step.height / 2 - innerHeight / 2);
  }, i);
  const expectBroken = async (n, what) => {
    await page.waitForFunction((want) => document.querySelector("#stage").scene.broken().join() === want, { timeout: 7000, polling: 50 }, order.slice(0, n).join())
      .catch(async () => assert.fail(`${what}: wanted ${order.slice(0, n)}, got ${await page.evaluate(() => document.querySelector("#stage").scene.broken().join())}`));
    console.log("ok", what);
  };
  await page.waitForFunction(() => /1 bug/.test(document.querySelector("#tally").textContent), { timeout: 8000 });
  await wait(900);
  await page.screenshot({ path: `${out}/0-hero.png` });
  const soundIs = (text) => page.waitForFunction((t) => document.querySelector("#sound").textContent === t, { timeout: 3000 }, text);
  await soundIs("Sound off");
  await page.click("#sound"); await soundIs("Sound on");
  await page.screenshot({ path: `${out}/0-sound.png` });
  await page.click("#sound"); await soundIs("Sound off");
  assert.equal(await page.evaluate(() => localStorage.getItem("bugoblin-sound")), "off");
  console.log("ok sound starts off and the button switches it");
  for (const i of [0, 1, 2, 3]) {
    await toCard(i);
    await expectBroken(i + 1, `card ${i + 1} breaks ${order[i]}`);
    await wait(250);
    if (i !== 1) await page.screenshot({ path: `${out}/card-${i + 1}.png` });
  }
  if (phone) {
    const fits = await page.$$eval(".card", (cards) => cards.every((c) => { const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top > innerHeight * 0.5; }));
    assert.ok(fits, "cards stay in the lower half");
    assert.equal(await page.$$eval(".card", (c) => c.filter((e) => getComputedStyle(e).opacity > 0.5).length), 1, "one card at a time");
    console.log("ok one card at a time, in the lower half");
  }
  await page.reload();
  await page.waitForFunction(() => document.querySelector("#stage").scene, { timeout: 10000 });
  assert.deepEqual(await page.evaluate(() => [Math.round(scrollY), document.querySelector("#stage").scene.broken().length]), [0, 0], "a reload starts from the top, unbroken");
  console.log("ok a reload starts from the top");
  await toCard(3); await expectBroken(4, "the story plays again after a reload");
  await toCard(1); await expectBroken(2, "scrolling up rebuilds");
  await toCard(6); await expectBroken(7, "a jump to the end catches up");
  await wait(500);
  await page.screenshot({ path: `${out}/card-7.png` });
  for (const i of [2, 5, 0, 4]) { await toCard(i); await wait(180); }
  await expectBroken(5, "restless scrolling settles on the right card");
  await page.evaluate(() => { const r = document.querySelector(".report").getBoundingClientRect(); scrollTo(0, scrollY + r.top - innerHeight * 0.62); });
  await wait(900);
  await page.screenshot({ path: `${out}/report-enters.png` });
  await page.evaluate(() => { const r = document.querySelector(".report").getBoundingClientRect(); scrollTo(0, scrollY + r.top); });
  await wait(500);
  await page.screenshot({ path: `${out}/report.png` });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await wait(500);
  await page.screenshot({ path: `${out}/end.png` });
  assert.equal(await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight - 20).closest("footer")), true, "nothing covers the footer");
  const unrolled = [];
  for (const [i, part] of [0.05, 0.4, 1].entries()) {
    await page.evaluate((part) => { const r = document.querySelector(".receipt").getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height * part - innerHeight * 0.75); }, part);
    await wait(500);
    unrolled.push(Number(await page.$eval(".receipt", (r) => r.style.getPropertyValue("--p"))));
    await page.screenshot({ path: `${out}/receipt-${i + 1}.png` });
  }
  assert.ok(unrolled[0] < 0.2 && unrolled[1] > 0.3 && unrolled[1] < 0.6 && unrolled[2] === 1, `receipt unrolls: ${unrolled}`);
  console.log("ok the receipt unrolls while scrolling");
  const mute = () => page.$eval("#sound", (b) => getComputedStyle(b).display !== "none");
  assert.equal(await mute(), false, "no sound button past the shop while it is off");
  await page.evaluate(() => scrollTo(0, 0)); await wait(400);
  await page.click("#sound"); await soundIs("Sound on");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait(400);
  assert.equal(await mute(), true, "sound can be muted at the end of the page");
  await soundIs("Sound on");
  await page.click("#sound"); await soundIs("Sound off");
  console.log("ok music follows down the page and can be muted there");
  await page.evaluate(() => scrollTo(0, 0));
  await expectBroken(0, "back at the top the shop is whole");
  if (name === "desktop") {
    assert.equal(await page.$eval("#stage canvas", (c) => c.getBoundingClientRect().right === innerWidth), true, "the scene reaches the edge of the window");
    const thumb = await page.$eval(".scrollbar div", (t) => { const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await page.mouse.move(thumb.x, thumb.y); await page.mouse.down();
    await page.mouse.move(thumb.x, thumb.y + 300, { steps: 5 }); await page.mouse.up();
    assert.ok(await page.evaluate(() => scrollY > innerHeight), "dragging the scrollbar scrolls");
    await page.evaluate(() => scrollTo(0, 0)); await wait(300);
    console.log("ok the scrollbar floats and drags");
    const y = await page.evaluate(() => scrollY);
    await page.mouse.move(300, 450); await page.mouse.wheel({ deltaY: 600 });
    const seen = new Set();
    for (let i = 0; i < 12; i++) { seen.add(Math.round(await page.evaluate(() => scrollY))); await wait(40); }
    assert.ok(seen.size > 5 && Math.max(...seen) > y + 200, `wheel scrolling is smooth: ${[...seen]}`);
    console.log("ok wheel scrolling is smooth");
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "no sideways scroll");
  assert.deepEqual(errors, []);
  ok = true;
  console.log("PASS");
} catch (e) { console.error(e.message); }
clearTimeout(timer);
await browser.close();
await server.close();
process.exit(ok ? 0 : 1);
