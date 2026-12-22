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

  let probe = null;
  const onTyped = (e) => { probe = JSON.parse(e.detail); };
  document.addEventListener("bugoblin:typed", onTyped);
  const tell = (name, detail) => document.dispatchEvent(new CustomEvent(`bugoblin:${name}`, { detail: JSON.stringify(detail) }));

  function* leaves(value, key = "", depth = 0) {
    if (value && typeof value === "object") {
      if (depth < 6) for (const [k, v] of Object.entries(value)) yield* leaves(v, Array.isArray(value) ? key : k, depth + 1);
    } else yield [key, value];
  }
  const entries = (body) => {
    if (body instanceof FormData || body instanceof URLSearchParams) return [...body];
    if (typeof body !== "string") return [];
    try { return [...leaves(JSON.parse(body))]; } catch {}
    return body.includes("=") ? [...new URLSearchParams(body)] : [["", body]];
  };
  const simple = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  // a bare 6 could be anyone's id, so a common value only counts under the field's own name
  const carries = (body, { value, names }) => entries(body).some(([key, v]) => {
    if (typeof v === "object" && v !== null) return false;
    const text = String(v), k = simple(key);
    const named = k.length > 1 && names.map(simple).some((n) => n.length > 1 && (n.includes(k) || k.includes(n)));
    if (!value.trim()) return named && !text.trim();
    const same = text === value || (text.trim() !== "" && Number(text) === Number(value));
    return same && (named || /^-|\./.test(value) || value.length > 3);
  });
  const accepted = (method, url, body, sent) => {
    if (!sent || /^(GET|HEAD|OPTIONS)$/.test(method) || !carries(body, sent)) return;
    const took = sent.value.trim() ? sent.value : sent.value ? "only spaces" : "nothing";
    report("limit", `"${sent.name}" ${sent.rule}, but the page took ${took}`, `The server accepted it in ${method} ${url}`, `limit ${sent.name}`);
  };

  const calls = new Map();
  const countCalls = (method, address) => {
    const id = `${method} ${address}`, now = performance.now();
    const times = (calls.get(id) ?? []).filter((t) => now - t < 3000);
    times.push(now);
    calls.set(id, times);
    if (times.length === 15) report("loop", `${method} ${path(address)} was called 15 times in ${now - times[0] < 1000 ? "under a second" : `${((now - times[0]) / 1000).toFixed(1)} seconds`}`, "", `loop ${method} ${path(address)}`);
  };

  const recent = new Map();
  const sawRequest = (method, url, body) => {
    if (/^(GET|HEAD|OPTIONS)$/i.test(method)) return;
    const id = `${method} ${url} ${typeof body === "string" ? body : ""}`;
    const now = performance.now();
    if (now - (recent.get(id) ?? -Infinity) < 500) {
      report("duplicate", `${method} ${url} was sent twice in under half a second`, "", `${method} ${url}`);
    }
    recent.set(id, now);
    return id;
  };
  const path = (url) => { try { const u = new URL(url, location.href); return u.origin === location.origin ? u.pathname : u.origin + u.pathname; } catch { return String(url); } };
  const failed = (method, url, status, id) => {
    // turning down bad input is what a server should do, the question is whether the page says so
    if (/^(400|409|413|422|429)$/.test(status) && !/^(GET|HEAD|OPTIONS)$/.test(method)) {
      recent.delete(id);
      return tell("refused", { method, url, status });
    }
    report("http", `${method} ${url} returned ${status}`, "", `${method} ${url} s${status === 0 ? "x" : String(status).split("").map((d) => "abcdefghij"[d]).join("")}`);
  };

  const original = {
    fetch: window.fetch, open: XMLHttpRequest.prototype.open, send: XMLHttpRequest.prototype.send,
    error: console.error, alert: window.alert, confirm: window.confirm, prompt: window.prompt,
    print: window.print, windowOpen: window.open
  };
  const patched = {
    fetch: async function (input, init) {
      const method = (init?.method || input?.method || "GET").toUpperCase();
      const url = path(input?.url || input);
      const sent = probe;
      countCalls(method, String(input?.url || input));
      const id = sawRequest(method, url, init?.body);
      try {
        const res = await original.fetch.apply(this, arguments);
        if (res.status >= 400) failed(method, url, res.status, id); else accepted(method, url, init?.body, sent);
        return res;
      } catch (e) {
        if (e?.name !== "AbortError") report("http", `${method} ${url} never got a response`, e?.message);
        throw e;
      }
    },
    open: function (method, url) {
      this.__bugoblin = { method: String(method).toUpperCase(), url: path(url), address: String(url) };
      return original.open.apply(this, arguments);
    },
    send: function (body) {
      const info = this.__bugoblin;
      if (info) {
        const sent = probe;
        countCalls(info.method, info.address);
        const id = sawRequest(info.method, info.url, body);
        this.addEventListener("load", () => {
          if (this.status >= 400) failed(info.method, info.url, this.status, id); else accepted(info.method, info.url, body, sent);
        }, { once: true });
        this.addEventListener("error", () => report("http", `${info.method} ${info.url} never got a response`));
      }
      return original.send.apply(this, arguments);
    },
    error: function (...args) {
      report("console", args.map(describe).join(" "));
      return original.error.apply(this, args);
    },
    // native dialogs block the page, and confirm() has to say no or things get deleted
    alert: () => { tell("spoke"); }, confirm: () => { tell("spoke"); return false; }, prompt: () => null, print: () => {}, windowOpen: () => null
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
    document.removeEventListener("bugoblin:typed", onTyped);
    apply(original, patched);
    window.__bugoblinHook = false;
  }, { once: true });
})();
