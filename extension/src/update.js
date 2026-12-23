// by number, so it still works if the account changes its name
const LATEST = "https://api.github.com/repositories/1506277263/releases/latest";
const DAY = 86400000;

const parts = (v) => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v ?? "")?.slice(1).map(Number);
export function newer(a, b) {
  const x = parts(a), y = parts(b);
  if (!x || !y) return false;
  const i = x.findIndex((n, k) => n !== y[k]);
  return i >= 0 && x[i] > y[i];
}

export async function waiting() {
  const { update } = await chrome.storage.local.get("update");
  return newer(update?.version, chrome.runtime.getManifest().version) ? update.version : null;
}

async function ask() {
  const res = await fetch(LATEST, { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", signal: AbortSignal.timeout(8000) });
  const tag = (await res.json()).tag_name;
  return parts(tag) ? tag.replace("v", "") : null;
}

export async function check(seen) {
  // the store updates its own copies
  if (chrome.runtime.getManifest().update_url) return;
  let { update = {} } = await chrome.storage.local.get("update");
  if (seen) update.seen = seen;
  if (Math.abs(Date.now() - (update.at ?? 0)) > DAY) {
    const version = await ask().catch(() => null);
    if (version) update = { ...update, version, at: Date.now() };
  }
  await chrome.storage.local.set({ update });
  const version = await waiting();
  await chrome.action.setBadgeBackgroundColor({ color: "#3a4fe0" });
  await chrome.action.setBadgeText({ text: version && version !== update.seen ? "new" : "" });
}
