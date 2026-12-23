import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "./chrome.mjs";

const out = fileURLToPath(new URL("./output/update/", import.meta.url));
await mkdir(out, { recursive: true });
let latest = null, asked = 0;
const github = createServer((req, res) => {
  asked++;
  if (!latest) return req.socket.destroy();
  res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ tag_name: latest }));
}).listen(0, "127.0.0.1");
await new Promise((r) => github.once("listening", r));
const { browser, openPopup, close } = await setup(out, 40000, [], async (copy) => {
  const file = `${copy}/src/update.js`, code = await readFile(file, "utf8");
  const local = code.replace(/https:\/\/api\.github\.com[^"]+/, `http://127.0.0.1:${github.address().port}/`);
  assert.notEqual(local, code);
  await writeFile(file, local);
});
try {
  const page = await browser.newPage();
  const visit = async () => {
    const popup = await openPopup(page);
    // waits for the check that the popup has started
    await popup.evaluate(() => chrome.runtime.sendMessage({ type: "update" }));
    const said = await popup.evaluate(() => { const e = document.querySelector("#update"); return e.checkVisibility() ? e.innerText.replace(/\s+/g, " ") : ""; });
    const badge = await popup.evaluate(() => chrome.action.getBadgeText({}));
    return { popup, said, badge };
  };
  const tomorrow = (popup) => popup.evaluate(async () => {
    const { update } = await chrome.storage.local.get("update");
    await chrome.storage.local.set({ update: { ...update, at: 0 } });
  });

  let { popup, said, badge } = await visit();
  assert.deepEqual([said, badge], ["", ""]);
  assert.ok(asked > 0);
  console.log("ok says nothing without a connection");

  latest = `v${await popup.evaluate(() => chrome.runtime.getManifest().version)}`;
  await visit();
  asked = 0;
  ({ popup, said, badge } = await visit());
  assert.deepEqual([said, badge], ["", ""]);
  assert.equal(asked, 0, "asks once a day");
  console.log("ok says nothing when it is up to date");

  latest = "v99.1.0";
  await tomorrow(popup);
  assert.equal((await visit()).badge, "new");
  ({ popup, said, badge } = await visit());
  assert.match(said, /Version 99\.1\.0 is out/);
  assert.equal(await popup.$eval("#update", (e) => e.href), "https://github.com/notsagxyz/bugoblin/releases/latest");
  assert.equal(badge, "", "the icon stops once you have seen it");
  await popup.setViewport({ width: 340, height: 560, deviceScaleFactor: 2 });
  await popup.screenshot({ path: `${out}popup.png` });
  assert.match((await visit()).said, /99\.1\.0/, "the link stays");
  console.log("ok tells about a new version");

  latest = "v99.2.0";
  await tomorrow(popup);
  assert.equal((await visit()).badge, "new");
  console.log("ok tells about the next one too\nPASS");
} finally { await close(); github.close(); }
