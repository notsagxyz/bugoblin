import { isLocalUrl, isWebUrl, isAllowed, allow, pattern } from "./guard.js";
import { waiting } from "./update.js";

const $ = (id) => document.getElementById(id);
const say = (text) => { $("note").textContent = text; };
$("art").innerHTML = BUGOBLIN_SVG;

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const { running } = await chrome.runtime.sendMessage({ type: "status" });
const { lastRun } = await chrome.storage.local.get("lastRun");

const version = await waiting();
if (version) {
  $("update").hidden = false;
  $("version").textContent = version;
}
chrome.runtime.sendMessage({ type: "update", seen: version });

if (lastRun) {
  const n = lastRun.bugs.length;
  $("last").hidden = false;
  $("last").textContent = `Last report: ${n} ${n === 1 ? "bug" : "bugs"}`;
  $("last").onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("src/report.html") });
}

const go = $("go");
for (const type of ["mouseenter", "focus"]) go.addEventListener(type, () => document.body.classList.toggle("ready", !go.disabled));
for (const type of ["mouseleave", "blur"]) go.addEventListener(type, () => document.body.classList.remove("ready"));

if (running) {
  say("Busy! I'm still breaking things.");
  $("time").hidden = $("warning").hidden = true;
  go.textContent = "Stop the goblin";
  go.disabled = false;
  go.onclick = async () => { await chrome.runtime.sendMessage({ type: "stop" }); window.close(); };
} else if (!isWebUrl(tab?.url)) {
  say("I can't play here.");
  $("time").disabled = true;
  $("warning").textContent = "Open your site in this tab, then click the icon again.";
} else {
  const local = isLocalUrl(tab.url), box = $("ok");
  const show = (on) => {
    say(on ? "Nice site. Can I break it?" : "This isn't localhost. May I?");
    box.checked = on;
    go.disabled = $("time").disabled = !on;
  };
  show(await isAllowed(tab.url));
  if (!local) {
    const origins = [pattern(tab.url)];
    $("let").hidden = false;
    $("host").textContent = new URL(tab.url).host;
    $("warning").textContent = "Only on a site that is yours, or with the owner's permission. He sends real forms, and what he types stays there. He won't press buttons that pay or delete.";
    box.onchange = async () => {
      const on = box.checked;
      // Chrome asks too, and it only does right after a click
      const asked = on ? chrome.permissions.request({ origins }).catch(() => false) : chrome.permissions.remove({ origins }).catch(() => {});
      await allow(tab.url, on);
      if (on && !await asked) await allow(tab.url, false);
      show(await isAllowed(tab.url));
    };
  }
  go.onclick = async () => {
    go.disabled = true;
    const duration = Number(document.querySelector("[name=t]:checked").value) * 1000;
    const res = await chrome.runtime.sendMessage({ type: "start", tabId: tab.id, duration });
    if (res.error) { say(res.error); go.disabled = false; } else window.close();
  };
}
