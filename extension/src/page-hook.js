(() => {
  if (window.__bugoblinHook) return;
  window.__bugoblinHook = true;

  const report = (kind, message, detail = "", key = "") =>
    document.dispatchEvent(new CustomEvent("bugoblin:bug", {
      detail: JSON.stringify({ kind, message: String(message).slice(0, 300), detail: String(detail).slice(0, 2000), key })
    }));
  const ours = (s) => String(s).includes("bugoblin-xss") || String(s).startsWith("chrome-extension:");
  const describe = (v) => {
    if (v instanceof Error) return v.message;
    if (typeof v === "object" && v !== null) { try { return JSON.stringify(v); } catch { return String(v); } }
    return String(v);
  };

  const onError = (e) => {
    if (e.target && e.target !== window) {
      const src = e.target.src || e.target.href;
      if (src && !ours(src)) report("resource", `${e.target.tagName.toLowerCase()} failed to load: ${src}`);
    } else if (!ours(e.filename)) {
      report("exception", e.message, e.error?.stack || `${e.filename}:${e.lineno}`);
    }
  };
  const onRejection = (e) => report("rejection", describe(e.reason), e.reason?.stack);
  window.addEventListener("error", onError, true);
  window.addEventListener("unhandledrejection", onRejection);

  const recent = new Map();
  const sawRequest = (method, url, body) => {
    if (/^(GET|HEAD|OPTIONS)$/i.test(method)) return;
    const id = `${method} ${url} ${typeof body === "string" ? body : ""}`;
    const now = performance.now();
    if (now - (recent.get(id) ?? -Infinity) < 500) {
      report("duplicate", `${method} ${url} was sent twice in under half a second`, "", `${method} ${url}`);
    }
    recent.set(id, now);
  };
  const path = (url) => { try { const u = new URL(url, location.href); return u.origin === location.origin ? u.pathname : u.origin + u.pathname; } catch { return String(url); } };
  const failed = (method, url, status) => report("http", `${method} ${url} returned ${status}`, "", `${method} ${url} s${status === 0 ? "x" : String(status).split("").map((d) => "abcdefghij"[d]).join("")}`);

  const original = {
    fetch: window.fetch, open: XMLHttpRequest.prototype.open, send: XMLHttpRequest.prototype.send,
    error: console.error, alert: window.alert, confirm: window.confirm, prompt: window.prompt,
    print: window.print, windowOpen: window.open
  };
  const patched = {
    fetch: async function (input, init) {
      const method = (init?.method || input?.method || "GET").toUpperCase();
      const url = path(input?.url || input);
      sawRequest(method, url, init?.body);
      try {
        const res = await original.fetch.apply(this, arguments);
        if (res.status >= 400) failed(method, url, res.status);
        return res;
      } catch (e) {
        if (e?.name !== "AbortError") report("http", `${method} ${url} never got a response`, e?.message);
        throw e;
      }
    },
    open: function (method, url) {
      this.__bugoblin = { method: String(method).toUpperCase(), url: path(url) };
      return original.open.apply(this, arguments);
    },
    send: function (body) {
      const info = this.__bugoblin;
      if (info) {
        sawRequest(info.method, info.url, body);
        this.addEventListener("load", () => { if (this.status >= 400) failed(info.method, info.url, this.status); });
        this.addEventListener("error", () => report("http", `${info.method} ${info.url} never got a response`));
      }
      return original.send.apply(this, arguments);
    },
    error: function (...args) {
      report("console", args.map(describe).join(" "));
      return original.error.apply(this, args);
    },
    // native dialogs block the page, and confirm() has to say no or things get deleted
    alert: () => {}, confirm: () => false, prompt: () => null, print: () => {}, windowOpen: () => null
  };
  const apply = (from, to) => {
    const swap = (obj, prop, name) => { if (!to || obj[prop] === to[name]) obj[prop] = from[name]; };
    swap(window, "fetch", "fetch"); swap(XMLHttpRequest.prototype, "open", "open");
    swap(XMLHttpRequest.prototype, "send", "send"); swap(console, "error", "error");
    for (const n of ["alert", "confirm", "prompt", "print"]) swap(window, n, n);
    swap(window, "open", "windowOpen");
  };
  apply(patched);

  document.addEventListener("bugoblin:stop", () => {
    window.removeEventListener("error", onError, true);
    window.removeEventListener("unhandledrejection", onRejection);
    apply(original, patched);
    window.__bugoblinHook = false;
  }, { once: true });
})();
