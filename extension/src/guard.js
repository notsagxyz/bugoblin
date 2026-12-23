// he submits real forms: anywhere else he needs a yes for that one site
export function isLocalUrl(url) {
  let parsed;
  try { parsed = new URL(url); } catch { return false; }
  if (!/^https?:$/.test(parsed.protocol)) return false;
  const host = parsed.hostname;
  return host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1";
}
export const isWebUrl = (url) => /^https?:\/\//.test(url ?? "");
export const pattern = (url) => { const { protocol, host } = new URL(url); return `${protocol}//${host}/*`; };
// a run on localhost can move between local sites, anywhere else it stays where you let him in
export const stays = (from, to) => isLocalUrl(from) ? isLocalUrl(to) : isWebUrl(to) && new URL(to).origin === new URL(from).origin;

const friends = async () => (await chrome.storage.local.get("friends")).friends ?? [];
export async function isAllowed(url) {
  if (isLocalUrl(url)) return true;
  return isWebUrl(url) && (await friends()).includes(new URL(url).origin) && chrome.permissions.contains({ origins: [pattern(url)] });
}
export async function allow(url, yes) {
  const { origin } = new URL(url), others = (await friends()).filter((o) => o !== origin);
  await chrome.storage.local.set({ friends: yes ? [...others, origin] : others });
}
