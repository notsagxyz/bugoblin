import { isLocalUrl } from "./guard.js";
import { KINDS, fingerprint } from "./bugs.js";

const MAX_SHOTS = 15;
const TRAIL = 8;
let run = null;
const ready = chrome.storage.session.get("run").then((s) => { run ??= s.run ?? null; });

const persist = () => chrome.storage.session.set({ run }).catch(() => {});
const clip = (v, n) => String(v ?? "").slice(0, n);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function release(tabId) {
  await chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", files: ["src/page-hook.js"] });
  await chrome.scripting.executeScript({ target: { tabId }, files: ["src/goblin-art.js", "src/goblin.js", "src/probes.js", "src/chaos.js"] });
  if (!run) return;
  const remaining = Math.max(0, run.duration - (Date.now() - run.startedAt));
  await chrome.tabs.sendMessage(tabId, { type: "go", remaining, seed: run.seed + run.pages, bugs: run.bugs.length });
}

async function start({ tabId, duration }) {
  const tab = await chrome.tabs.get(tabId);
  if (!isLocalUrl(tab.url)) throw new Error("Bugoblin only runs on localhost.");
  if (run) throw new Error("The goblin is already loose. Stop it first.");
  run = {
    tabId, windowId: tab.windowId, url: tab.url, duration,
    seed: Math.floor(Math.random() * 1e6), startedAt: Date.now(),
    pages: 0, stepCount: 0, steps: [], bugs: [], seen: {}, savedWindow: null
  };
  persist();
  try { await release(tabId); } catch (e) { run = null; persist(); throw e; }
}

async function screenshot(current) {
  if (current.bugs.filter((b) => b.shot).length >= MAX_SHOTS) return null;
  try {
    // captureVisibleTab grabs whichever tab is in front
    const tab = await chrome.tabs.get(current.tabId);
    if (!tab.active) return null;
    return await chrome.tabs.captureVisibleTab(tab.windowId, { format: "jpeg", quality: 60 });
  } catch { return null; }
}

async function addBug(raw) {
  const current = run;
  if (!KINDS[raw.kind]) return;
  const id = fingerprint(raw);
  if (current.seen[id] !== undefined) { current.bugs[current.seen[id]].count++; return; }
  const bug = {
    kind: raw.kind, message: clip(raw.message, 300), detail: clip(raw.detail, 2000), url: clip(raw.url, 500),
    at: (Date.now() - current.startedAt) / 1000, steps: current.steps.slice(-TRAIL), count: 1, shot: null
  };
  current.seen[id] = current.bugs.push(bug) - 1;
  bug.shot = await screenshot(current);
  persist();
}

async function squeeze() {
  const win = await chrome.windows.get(run.windowId);
  run.savedWindow = { state: win.state, width: win.width, height: win.height };
  if (win.state !== "normal") await chrome.windows.update(run.windowId, { state: "normal" });
  await chrome.windows.update(run.windowId, { width: 500 });
  await sleep(600);
}

async function unsqueeze(current) {
  const saved = current.savedWindow;
  if (!saved) return;
  current.savedWindow = null;
  try {
    await chrome.windows.update(current.windowId, saved.state === "normal"
      ? { width: saved.width, height: saved.height } : { state: saved.state });
  } catch {}
}

async function finish(reason) {
  if (!run) return;
  const done = run;
  run = null;
  await unsqueeze(done);
  const { url, duration, seed, startedAt, stepCount, bugs } = done;
  await chrome.storage.local.set({
    lastRun: { url, duration, seed, startedAt, stepCount, bugs, reason, elapsed: (Date.now() - startedAt) / 1000 }
  });
  await persist();
  await chrome.tabs.create({ url: chrome.runtime.getURL("src/report.html") });
}

async function handle(msg, sender) {
  await ready;
  if (msg.type === "status") return { running: !!run };
  if (msg.type === "start") { await start(msg); return { ok: true }; }
  if (msg.type === "stop") {
    if (run) await chrome.tabs.sendMessage(run.tabId, { type: "stop" }).catch(() => {});
    await finish("stopped");
    return { ok: true };
  }
  if (!run || sender.tab?.id !== run.tabId) return { gone: true };
  if (msg.type === "step") {
    run.stepCount++;
    run.steps.push(clip(msg.text, 300));
    run.steps = run.steps.slice(-TRAIL);
    persist();
  } else if (msg.type === "bug") await addBug(msg.bug);
  else if (msg.type === "squeeze") await squeeze();
  else if (msg.type === "end") await finish(msg.reason);
  return { bugs: run?.bugs.length ?? 0 };
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender).then(reply, (e) => reply({ error: e.message }));
  return true;
});

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  await ready;
  if (!run || run.tabId !== tabId || !info.status) return;
  if (!isLocalUrl(tab.url)) { if (info.status === "complete") finish("left localhost"); return; }
  if (info.status === "loading") {
    chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", files: ["src/page-hook.js"], injectImmediately: true }).catch(() => {});
  } else {
    run.pages++;
    release(tabId).catch(() => {});
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  await ready;
  if (run?.tabId === tabId) finish("tab closed");
});
