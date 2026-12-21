import { isLocalUrl } from "./guard.js";

const $ = (id) => document.getElementById(id);
const say = (text) => { $("note").textContent = text; };
$("art").innerHTML = BUGOBLIN_SVG;

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const { running } = await chrome.runtime.sendMessage({ type: "status" });
const { lastRun } = await chrome.storage.local.get("lastRun");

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
} else if (!isLocalUrl(tab?.url)) {
  say("I only work on localhost.");
  $("time").disabled = true;
  $("warning").textContent = "Open your local site in this tab, then click the icon again.";
} else {
  say("Nice site. Can I break it?");
  go.disabled = false;
  go.onclick = async () => {
    go.disabled = true;
    const duration = Number(document.querySelector("[name=t]:checked").value) * 1000;
    const res = await chrome.runtime.sendMessage({ type: "start", tabId: tab.id, duration });
    if (res.error) { say(res.error); go.disabled = false; } else window.close();
  };
}
