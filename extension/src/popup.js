import { isLocalUrl } from "./guard.js";

const $ = (id) => document.getElementById(id);
const note = (text, bad = false) => { $("note").textContent = text; $("note").className = bad ? "bad" : ""; };
$("art").innerHTML = BUGOBLIN_SVG;

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const { running } = await chrome.runtime.sendMessage({ type: "status" });
const { lastRun } = await chrome.storage.local.get("lastRun");

$("last").hidden = !lastRun;
$("last").onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("src/report.html") });

if (running) {
  $("go").textContent = "Stop the goblin";
  $("go").disabled = false;
  $("go").onclick = async () => { await chrome.runtime.sendMessage({ type: "stop" }); window.close(); };
} else if (!isLocalUrl(tab?.url)) {
  note("The goblin only runs on localhost. Open your local site and try again.", true);
} else {
  note("It will click, type and submit forms, so your local test data may change.");
  $("go").disabled = false;
  $("go").onclick = async () => {
    $("go").disabled = true;
    const duration = Number(document.querySelector("[name=t]:checked").value) * 1000;
    const res = await chrome.runtime.sendMessage({ type: "start", tabId: tab.id, duration });
    if (res.error) { note(res.error, true); $("go").disabled = false; } else window.close();
  };
}
