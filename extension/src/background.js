import { isLocalUrl, isAllowed, pattern, stays } from "./guard.js";
import { KINDS, fingerprint, plan, compare } from "./bugs.js";
import { check } from "./update.js";

const MAX_SHOTS = 15;
const TRAIL = 8, MOVES = 14;
let run = null, last = { at: 0, shot: null };
const ready = chrome.storage.session.get("run").then((s) => { run ??= s.run ?? null; });

const persist = () => chrome.storage.session.set({ run }).catch(() => {});
const clip = (v, n) => String(v ?? "").slice(0, n);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// errors in the first lines of a page are gone before a script injected later could see them
const EARLY = "page-hook";
async function listenEarly(url) {
  await hush();
  const script = { id: EARLY, js: ["src/page-hook.js"], matches: [pattern(url)], runAt: "document_start", world: "MAIN", allFrames: true, persistAcrossSessions: false };
  // Chrome 116 to 118 do not know about frames without an address
  await chrome.scripting.registerContentScripts([{ ...script, matchOriginAsFallback: true }]).catch(() => chrome.scripting.registerContentScripts([script])).catch(() => {});
}
const hush = () => chrome.scripting.unregisterContentScripts({ ids: [EARLY] }).catch(() => {});

async function release(tabId) {
  await chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", files: ["src/page-hook.js"] });
  await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, world: "MAIN", files: ["src/page-hook.js"] }).catch(() => {});
  await chrome.scripting.executeScript({ target: { tabId }, files: ["src/goblin-art.js", "src/goblin.js", "src/dom.js", "src/probes.js", "src/checks.js", "src/forms.js", "src/lists.js", "src/shop.js", "src/jobs.js", "src/tricks.js", "src/chaos.js"] });
  if (!run) return;
  const remaining = Math.max(0, run.duration - (Date.now() - run.startedAt));
  await chrome.tabs.sendMessage(tabId, { type: "go", remaining, total: run.duration, seed: run.seed + run.pages, bugs: run.bugs.length, memory: run.memory, repeat: run.repeat, guest: !isLocalUrl(run.url) });
}

async function start({ tabId, duration }) {
  const tab = await chrome.tabs.get(tabId);
  if (!await isAllowed(tab.url)) throw new Error("I need your OK for this site first.");
  if (run) throw new Error("The goblin is already loose. Stop it first.");
  run = {
    tabId, windowId: tab.windowId, url: tab.url, duration,
    seed: Math.floor(Math.random() * 1e6), startedAt: Date.now(),
    pages: 0, stepCount: 0, steps: [], moves: [], bugs: [], seen: {}, savedWindow: null, memory: null, visited: [],
    ignoring: Object.keys((await site(tab.url)).ignored ?? {}), ignored: []
  };
  persist();
  await listenEarly(tab.url);
  try { await release(tabId); } catch (e) { run = null; persist(); hush(); throw e; }
}

const origin = (url) => new URL(url).origin;
const site = async (url) => (await chrome.storage.local.get("sites")).sites?.[origin(url)] ?? {};
// what he knows about each site: the bugs of the last runs and the ones to leave alone
async function keep(url, change) {
  const { sites = {} } = await chrome.storage.local.get("sites"), key = origin(url);
  const next = { ...sites[key], ...change(sites[key] ?? {}) };
  delete sites[key];
  await chrome.storage.local.set({ sites: Object.fromEntries([...Object.entries(sites).slice(-11), [key, next]]) });
}
const without = (all, id) => { const { [id]: gone, ...rest } = all ?? {}; return rest; };

async function ignore(id, on) {
  const { lastRun } = await chrome.storage.local.get("lastRun"), [from, to] = on ? ["bugs", "ignored"] : ["ignored", "bugs"];
  const bug = lastRun?.[from]?.find((b) => b.id === id);
  if (!bug) return;
  lastRun[from] = lastRun[from].filter((b) => b !== bug);
  lastRun[to] = [...(lastRun[to] ?? []), bug];
  await chrome.storage.local.set({ lastRun });
  await keep(lastRun.url, ({ ignored, known }) => on ? { ignored: { ...ignored, [id]: bug.message }, known: without(known, id) } : { ignored: without(ignored, id), known: { ...known, [id]: { ...bug, shot: null, missed: 0 } } });
}

// the same moves again, on a page of its own
async function repeat(id, reportTab) {
  if (run) throw new Error("The goblin is already loose. Stop it first.");
  const { lastRun } = await chrome.storage.local.get("lastRun");
  const bug = [...(lastRun?.bugs ?? []), ...(lastRun?.unseen ?? [])].find((b) => b.id === id);
  if (!bug || !await isAllowed(bug.url)) throw new Error("This bug can't be repeated.");
  if (lastRun.repeatTab) await chrome.tabs.remove(lastRun.repeatTab).catch(() => {});
  const tab = await chrome.tabs.create({ url: "about:blank" });
  const [first, ...rest] = plan(bug), { url } = first;
  run = {
    tabId: tab.id, windowId: tab.windowId, url, duration: 60000, seed: lastRun.seed, startedAt: Date.now(),
    pages: 0, stepCount: 0, steps: [], moves: [], bugs: [], seen: {}, savedWindow: null, memory: bug.memory ?? null, visited: [],
    repeat: { id, kind: bug.kind, message: bug.message, reportTab, moves: first.moves, rest, habits: bug.memory ?? null, phase: bug.phase }
  };
  persist();
  await chrome.storage.local.set({ lastRun: { ...lastRun, repeatTab: tab.id } });
  await listenEarly(url);
  await chrome.tabs.update(tab.id, { url });
}

async function repeated(done, reason, missing) {
  const { repeat: { id, found, reportTab } } = done, { lastRun } = await chrome.storage.local.get("lastRun");
  const bug = [...(lastRun?.bugs ?? []), ...(lastRun?.unseen ?? [])].find((b) => b.id === id);
  if (bug) {
    bug.again = { result: found ? "still" : /^(stopped|tab closed)$/.test(reason) ? "stopped" : missing || reason !== "finished" ? "lost" : "gone", missing: clip(missing, 100), at: Date.now() };
    await chrome.storage.local.set({ lastRun });
    if (bug.again.result === "gone") await keep(lastRun.url, ({ known }) => ({ known: without(known, id) }));
  }
  await chrome.tabs.update(reportTab, { active: true }).catch(() => {});
}

async function screenshot(current) {
  if (current.bugs.filter((b) => b.shot).length >= MAX_SHOTS) return null;
  try {
    // captureVisibleTab grabs whichever tab is in front
    const tab = await chrome.tabs.get(current.tabId);
    if (!tab.active) return null;
    // Chrome allows two captures a second, so bugs found together share one
    if (Date.now() - last.at > 550) last = { at: Date.now(), shot: chrome.tabs.captureVisibleTab(tab.windowId, { format: "jpeg", quality: 60 }) };
    return await last.shot;
  } catch { return null; }
}

// a button is only dead next to its twins, so he has to remember them
const habits = (kind, memory) => kind === "dead" && memory ? { presses: memory.presses, alive: memory.alive } : null;

async function addBug(raw) {
  const current = run;
  if (!KINDS[raw.kind]) return;
  const id = fingerprint(raw);
  if (current.repeat) {
    if (id === current.repeat.id || (raw.kind === current.repeat.kind && raw.message === current.repeat.message)) current.repeat.found = true;
    return persist();
  }
  if (current.seen[id] !== undefined) { current.bugs[current.seen[id]].count++; return; }
  const bug = {
    id, phase: raw.phase, moves: [...current.moves, raw.move].filter(Boolean).slice(-MOVES), memory: habits(raw.kind, current.memory),
    kind: raw.kind, message: clip(raw.message, 300), detail: clip(raw.detail, 2000), url: clip(raw.url, 500),
    at: (Date.now() - current.startedAt) / 1000, steps: current.steps.slice(-TRAIL), count: 1, shot: null
  };
  if (current.ignoring.includes(id)) {
    if (!current.ignored.some((b) => b.id === id)) current.ignored.push(bug);
    return persist();
  }
  current.seen[id] = current.bugs.push(bug) - 1;
  if (!raw.bare) bug.shot = await screenshot(current);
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

async function finish(reason, missing) {
  if (!run) return;
  const next = !run.repeat?.found && reason === "finished" && run.repeat?.rest.shift();
  if (next) {
    // an address with only another # would not load the page again
    Object.assign(run, { url: next.url, startedAt: Date.now(), pages: 0, memory: run.repeat.habits });
    run.repeat.moves = next.moves;
    await chrome.tabs.update(run.tabId, { url: "about:blank" });
    await sleep(150);
    return chrome.tabs.update(run.tabId, { url: next.url });
  }
  const done = run;
  run = null;
  await hush();
  await unsqueeze(done);
  if (done.repeat) { await repeated(done, reason, missing); return persist(); }
  const { url, duration, seed, startedAt, stepCount, bugs, ignored, visited } = done;
  const past = await site(url), { known, unseen, seenAt } = compare(past.seenAt && past, { bugs, ignored, startedAt, reason });
  await keep(url, () => ({ known, seenAt }));
  await chrome.storage.local.set({
    lastRun: { url, duration, seed, startedAt, stepCount, bugs, ignored, unseen, before: past.seenAt ?? null, visited, reason, elapsed: (Date.now() - startedAt) / 1000 }
  });
  await persist();
  await chrome.tabs.create({ url: chrome.runtime.getURL("src/report.html") });
}

async function handle(msg, sender) {
  await ready;
  if (msg.type === "status") return { running: !!run };
  if (msg.type === "update") { await check(msg.seen); return { ok: true }; }
  if (msg.type === "start") { await start(msg); return { ok: true }; }
  if (msg.type === "repeat") { await repeat(msg.id, sender.tab.id); return { ok: true }; }
  if (msg.type === "ignore") { await ignore(msg.id, msg.on); return { ok: true }; }
  if (msg.type === "stop") {
    if (run) await chrome.tabs.sendMessage(run.tabId, { type: "stop" }).catch(() => {});
    await finish("stopped");
    return { ok: true };
  }
  if (!run || sender.tab?.id !== run.tabId) return { gone: true };
  if (msg.memory) { run.memory = msg.memory; run.visited = [...new Set((msg.memory.pages ?? []).map(([route]) => route))]; }
  if (msg.type === "step") {
    run.stepCount++;
    if (msg.move) run.moves = [...run.moves, msg.move].slice(-MOVES);
    run.steps.push(clip(msg.text, 300));
    run.steps = run.steps.slice(-TRAIL);
    persist();
  } else if (msg.type === "bug") await addBug(msg.bug);
  else if (msg.type === "squeeze") await squeeze();
  else if (msg.type === "end") await finish(msg.reason, msg.missing);
  return { bugs: run?.bugs.length ?? 0, found: !!run?.repeat?.found };
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender).then(reply, (e) => reply({ error: e.message }));
  return true;
});

chrome.runtime.onStartup.addListener(() => check());
chrome.runtime.onInstalled.addListener(() => check());

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  await ready;
  if (!run || run.tabId !== tabId || !info.status) return;
  if (run.repeat && !run.pages && !stays(run.url, tab.url)) return;
  if (!stays(run.url, tab.url)) { if (info.status === "complete") finish("left the site"); return; }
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
