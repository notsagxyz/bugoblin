// don't loosen this, it submits real forms
export function isLocalUrl(url) {
  let parsed;
  try { parsed = new URL(url); } catch { return false; }
  if (!/^https?:$/.test(parsed.protocol)) return false;
  const host = parsed.hostname;
  return host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1";
}
