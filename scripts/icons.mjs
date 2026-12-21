import "../extension/src/goblin-art.js";
import { launch } from "../test/chrome.mjs";
const browser = await launch();
const page = await browser.newPage();
for (const size of [16, 32, 48, 128]) {
  await page.setViewport({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}.bg-hammer{display:none}</style>${BUGOBLIN_SVG.replace("0 0 23 16", "1 0 16 16")}`);
  await page.screenshot({ path: `extension/icons/${size}.png`, omitBackground: true });
}
await browser.close();
