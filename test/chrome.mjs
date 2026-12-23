import puppeteer from "puppeteer-core";
import { cp, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const launch = (options = {}) => puppeteer.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  headless: !process.env.HEADED, ...options
});

export async function setup(out, limit = 58000, args = [], change = null) {
  const browser = await launch({ pipe: true, enableExtensions: true, defaultViewport: null, args: ["--window-size=1200,900", "--enable-unsafe-extension-debugging", "--blink-settings=preferredColorScheme=1", ...args] });
  const deadline = setTimeout(() => { console.error("Timed out"); browser.process().kill(); process.exit(1); }, limit);
  // activeTab needs a real toolbar click, so the test copy gets <all_urls>
  const copy = `${out}extension`;
  await cp(fileURLToPath(new URL("../extension", import.meta.url)), copy, { recursive: true });
  const manifest = JSON.parse(await readFile(`${copy}/manifest.json`, "utf8"));
  manifest.host_permissions = ["<all_urls>"];
  await writeFile(`${copy}/manifest.json`, JSON.stringify(manifest));
  await change?.(copy);
  const cdp = await browser.target().createCDPSession();
  const { id } = await cdp.send("Extensions.loadUnpacked", { path: copy });

  async function openPopup(page) {
    const popup = await browser.newPage();
    await page.bringToFront();
    await popup.goto(`chrome-extension://${id}/src/popup.html`);
    await popup.waitForFunction(() => document.querySelector("#note").textContent, { polling: 100, timeout: 5000 });
    return popup;
  }
  const trips = [];
  const listen = (page) => page.on("console", async (m) => {
    if (m.text().includes("Bugoblin tripped")) trips.push((await Promise.all(m.args().map((a) => a.evaluate((x) => x?.stack ?? "").catch(() => "")))).join(""));
  });
  async function release(page, seconds) {
    listen(page);
    const popup = await openPopup(page);
    await popup.evaluate((s) => { document.querySelector(`[value="${s}"]`).checked = true; setTimeout(() => document.querySelector("#go").click(), 50); }, seconds);
    await page.waitForSelector("bugoblin-overlay", { timeout: 10000 });
  }
  async function openReport(timeout = 50000) {
    if (trips.length) throw new Error(trips.join("\n"));
    const report = await (await browser.waitForTarget((t) => t.url().endsWith("report.html"), { timeout })).page();
    // waitForFunction hangs when it starts while the tab is still changing pages
    for (let i = 0; ; i++) {
      if (await report.evaluate(() => (document.querySelector("#title")?.textContent ?? "Loading") !== "Loading").catch(() => false)) break;
      if (i > 80) throw new Error("The report never loaded");
      await new Promise((r) => setTimeout(r, 100));
    }
    if (trips.length) throw new Error(trips.join("\n"));
    return report;
  }
  const close = async () => { clearTimeout(deadline); await browser.close(); };
  return { browser, listen, openPopup, release, openReport, close };
}
