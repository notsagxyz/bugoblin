(() => {
  if (window.__bugoblinHook) return;
  // frames report to the page they are in, except the copies he opens himself
  const bus = (() => {
    try {
      for (let w = window; w !== window.top; w = w.parent) if (!w.frameElement || w.frameElement.getRootNode().host?.localName === "bugoblin-overlay") return null;
      return window.top.document;
    } catch { return null; }
  })();
  if (!bus) return;
  window.__bugoblinHook = true;

  // what breaks while the page loads waits here until the goblin arrives
  let early = window.top.__bugoblinHeard ? null : [];
  const emit = (name, detail) => {
    if (early && early.length < 50) early.push([name, detail]);
    else bus.dispatchEvent(new CustomEvent(`bugoblin:${name}`, { detail }));
  };
  bus.addEventListener("bugoblin:ready", () => {
    if (window === window.top) window.__bugoblinHeard = true;
    const waiting = early ?? [];
    early = null;
    for (const [name, detail] of waiting) emit(name, detail);
  });
  const report = (kind, message, detail = "", key = "") =>
    emit("bug", JSON.stringify({ kind, message: String(message).slice(0, 300), detail: String(detail).slice(0, 2000), key }));
  const ours = (s) => String(s).includes("bugoblin-xss") || String(s).startsWith("chrome-extension:");
  const describe = (v) => {
    if (v instanceof Error) return v.message;
    if (typeof v === "object" && v !== null) { try { return JSON.stringify(v); } catch { return String(v); } }
    return String(v);
  };
  // console.error("Hello %s", name)
  const format = ([first, ...rest]) => {
    if (typeof first !== "string") return [first, ...rest].map(describe).join(" ");
    const text = first.replace(/%([sdifoOc%])/g, (all, type) => type === "%" ? "%" : !rest.length ? "" : type === "c" ? (rest.shift(), "") : describe(rest.shift()));
    return [text, ...rest.map(describe)].join(" ").trim();
  };

  const tell = (name, detail = null) => emit(name, JSON.stringify(detail));

  // what he is breaking on purpose, and what may go wrong because of it
  let trick = null, broken = null;
  const crashes = new Set();
  const onArm = (e) => {
    const next = JSON.parse(e.detail);
    if (next.mode !== "release") trick = { ...next, until: performance.now() + next.ms };
    else { trick?.release?.(); trick = broken = null; }
  };
  bus.addEventListener("bugoblin:arm", onArm);
  const armed = (...modes) => trick && modes.includes(trick.mode) && performance.now() < trick.until;
  const fallout = (message, stack) => {
    if (!broken || performance.now() > broken.until) return false;
    // the same request failing in another way is not another bug
    if (broken.first !== false) report("fragile", `When ${broken.what}, the page does not handle it: ${message}`, stack, `fragile ${broken.what}`);
    if (broken.id) crashes.add(broken.id);
    return true;
  };
  const MINOR = /analytics|track|telemetry|metrics|beacon|collect|\/logs?\b|hot-update|__|sentry|segment\.|mixpanel|hotjar|backtrace|bugsnag|datadog|posthog|doubleclick|googletagmanager|facebook\./i;
  const sabotage = (method, url) => {
    if (!armed("error", "offline", "expired") || MINOR.test(url) || (trick.url && trick.url !== url)) return null;
    const id = `${method} ${url}`, expired = trick.mode === "expired";
    broken = { id, what: expired ? `the session runs out and ${id} answers 401` : `${id} fails`, first: !(expired && crashes.has(id)), until: performance.now() + 1500 };
    tell("sabotaged", { method, url });
    return trick.mode;
  };
  const FAILS = { error: [503, "Service Unavailable", '{"error":"Service unavailable"}'], expired: [401, "Unauthorized", '{"error":"Unauthorized"}'] };
  const hold = (method, url, address) => {
    if (armed("slow") && trick.method === method && trick.url === url) {
      const { wait } = trick;
      tell("reply", trick.held ? "more" : "held");
      trick.held = true;
      return new Promise((r) => setTimeout(r, wait));
    }
    if (!armed("race") || method !== "GET" || url !== trick.url || trick.first) return null;
    trick.first = address;
    const mine = trick;
    tell("reply", "held");
    return new Promise((r) => { mine.release = r; setTimeout(r, 5000); });
  };
  const arrived = (method, url, address, late) => {
    if (late) tell("reply", "late");
    else if (method === "GET" && trick?.first && url === trick.url && address !== trick.first) tell("reply", "passed");
  };

  const PASSWORD = "Goblin-1234!";
  const SQL = /SQL syntax|SQLITE_ERROR|SQLSTATE\[|unterminated quoted (string|identifier)|syntax error at or near|ORA-\d{5}|unrecognized token: |near \\?".{0,40}\\?": syntax error/i;
  const readable = (s) => { try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch { return s; } };
  const asked = (method, url, address) => {
    if (MINOR.test(url)) return;
    tell("asked", { method, url, address: readable(address) });
    if (readable(address).includes(PASSWORD)) report("secret", `The password is sent in the address of ${method} ${url}`);
  };
  const peek = (method, url, text) => {
    const found = String(text).match(SQL);
    if (found) report("sql", `${method} ${url} answered with a database error`, String(text).slice(0, 600));
  };

  const onError = (e) => {
    if (e.target && e.target !== window) {
      const src = e.target.src || e.target.href;
      if (src && !ours(src)) report("resource", `${e.target.tagName.toLowerCase()} failed to load: ${src}`);
    } else if (!fallout(/^Uncaught\s*$/.test(e.message) ? describe(e.error) : e.message, e.error?.stack) && !ours(e.filename)) {
      report("exception", /^Uncaught\s*$/.test(e.message) ? describe(e.error) : e.message, e.error?.stack || `${e.filename}:${e.lineno}`);
    }
  };
  const onRejection = (e) => { if (!fallout(describe(e.reason), e.reason?.stack)) report("rejection", describe(e.reason), e.reason?.stack); };
  window.addEventListener("error", onError, true);
  window.addEventListener("unhandledrejection", onRejection);

  let probe = null;
  const onTyped = (e) => { probe = JSON.parse(e.detail); };
  bus.addEventListener("bugoblin:typed", onTyped);

  function* leaves(value, key = "", depth = 0) {
    if (value && typeof value === "object") {
      if (depth < 6) for (const [k, v] of Object.entries(value)) yield* leaves(v, Array.isArray(value) ? key : k, depth + 1);
    } else yield [key, value];
  }
  const entries = (body) => {
    if (body instanceof FormData || body instanceof URLSearchParams) return [...body];
    if (body instanceof File) return [["", body]];
    if (typeof body !== "string") return [];
    try { return [...leaves(JSON.parse(body))]; } catch {}
    return body.includes("=") ? [...new URLSearchParams(body)] : [["", body]];
  };
  const simple = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  // a bare 6 could be anyone's id, so a common value only counts under the field's own name
  const called = (key, names) => { const k = simple(key); return k.length > 1 && names.map(simple).some((n) => n.length > 1 && (n.includes(k) || k.includes(n))); };
  const carries = (body, { value, names }) => entries(body).some(([key, v]) => {
    if (v instanceof File) return v.name === value;
    if (typeof v === "object" && v !== null) return false;
    const text = v === null ? "" : String(v), named = called(key, names);
    if (!value.trim()) return named && !text.trim();
    const day = /^\d{4}-\d\d-\d\d/.test(value) && Math.abs(Date.parse(text) - Date.parse(value)) < 864e5;
    const same = text === value || day || (text.trim() !== "" && Number(text) === Number(value));
    return same && (named || /^-|\./.test(value) || value.length > 3);
  });
  const accepted = (method, url, body, sent) => {
    if (!sent || /^(GET|HEAD|OPTIONS)$/.test(method) || MINOR.test(url)) return;
    if (sent.comma) {
      const hit = entries(body).find(([k, v]) => called(k, sent.names) && (v === null || sent.comma.includes(Number(v))));
      return hit && tell("took", hit[1] === null ? "nothing" : String(hit[1]));
    }
    if (sent.pair?.any) return tell("took", `${method} ${url}`);
    if (!carries(body, sent)) return;
    if (sent.pair) return sent.pair.value === null || carries(body, sent.pair) ? tell("took", `${method} ${url}`) : undefined;
    const took = sent.value.trim() ? sent.value : sent.value ? "only spaces" : "nothing";
    if (sent.kind === "upload") return report("upload", `"${sent.name}" ${sent.rule}, but the server took ${sent.value}`, `Accepted in ${method} ${url}`, `upload ${sent.name}`);
    report("limit", `"${sent.name}" ${sent.rule}, but the page took ${took}`, `The server accepted it in ${method} ${url}`, sent.key);
  };

  // private data has to stay private when nobody is logged in: he asks again without the session
  const PERSONAL = /user|account|profile|\bme\b|customer|client|order|addresses|invoice|admin|payment|patient|member|employee|contract|booking/i;
  const FACTS = [/mail/i, /phone|mobile|telefono/i, /address|street|direccion/i, /birth|dob/i, /card|iban|account_?number/i, /ssn|dni|passport|tax_?id/i];
  const tried = new Set();
  let member = false, waiting = [];
  const facts = (text) => {
    let body;
    try { body = JSON.parse(text); } catch { return []; }
    return [...leaves(body)].filter(([, v]) => typeof v === "string" && v.trim());
  };
  const again = async ({ method, url, address, text, headers }) => {
    const found = facts(text), kinds = FACTS.filter((re) => found.some(([k]) => re.test(k))), mail = found.find(([, v]) => /^[^\s@]+@[^\s@]+\.\w+$/.test(v));
    if (!mail && kinds.length < 2) return;
    try {
      const res = await original.fetch.call(window, address, { credentials: "omit", cache: "no-store", headers });
      const proof = mail?.[1] ?? found.find(([k]) => kinds[0].test(k))[1];
      if (!res.ok || !(await res.text()).includes(proof)) return;
      report("open", `${method} ${url} gives personal data to anybody, without logging in`, `The answer has: ${[...new Set(found.map(([k]) => k).filter(Boolean))].slice(0, 12).join(", ")}`, `open ${url}`);
    } catch {}
  };
  const onMember = () => { member = true; for (const w of waiting.splice(0)) again(w); };
  bus.addEventListener("bugoblin:member", onMember);
  const answer = (method, url, address, text, headers) => {
    if (method !== "GET" || text.length > 1e6) return;
    if (!tried.has(`secret ${url}`) && facts(text).some(([k, v]) => /^(password|passwd|pwd|password_?hash|contrasena)$/i.test(k) && v.length > 5 && !/^\*+$/.test(v))) {
      tried.add(`secret ${url}`);
      report("secret", `${method} ${url} sends passwords to the browser`, "", `password ${url}`);
    }
    const full = new URL(address, location.href);
    if (tried.has(url) || tried.size > 20 || !PERSONAL.test(url) || !/^(localhost|127\.0\.0\.1|.+\.localhost)$/.test(full.hostname)) return;
    tried.add(url);
    const names = Object.keys(headers), secret = names.filter((h) => /auth|token|session|api-?key|cookie/i.test(h)), rest = Object.fromEntries(names.filter((h) => !secret.includes(h)).map((h) => [h, headers[h]]));
    const job = { method, url, address: full.href, text, headers: rest };
    if (member || secret.length) setTimeout(() => again(job), 300); else waiting.push(job);
  };

  let authed = false;
  const sniff = (headers) => { if (!authed && Object.keys(headers).some((h) => /^authorization$|session|auth-?token/i.test(h))) { authed = true; tell("authed"); } };

  const calls = new Map();
  const countCalls = (method, address) => {
    const id = `${method} ${address}`, now = performance.now();
    const times = (calls.get(id) ?? []).filter((t) => now - t < 3000);
    times.push(now);
    calls.set(id, times);
    if (times.length === 15) report("loop", `${method} ${path(address)} was called 15 times in ${now - times[0] < 1000 ? "under a second" : `${((now - times[0]) / 1000).toFixed(1)} seconds`}`, "", `loop ${method} ${path(address)}`);
  };

  const recent = new Map();
  // two buttons that send the same thing are not a double submit
  const onPress = () => recent.clear();
  bus.addEventListener("bugoblin:pressing", onPress);
  const sawRequest = (method, url, body) => {
    if (/^(GET|HEAD|OPTIONS)$/i.test(method) || MINOR.test(url)) return;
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
    if (/^(400|401|403|409|413|422|429)$/.test(status) && !/^(GET|HEAD|OPTIONS)$/.test(method)) {
      recent.delete(id);
      return tell("refused", { method, url, status });
    }
    tell("failing", `${method} ${url}`);
    report("http", `${method} ${url} returned ${status}`, "", `${method} ${url} s${status === 0 ? "x" : String(status).split("").map((d) => "abcdefghij"[d]).join("")}`);
  };

  const timers = new Map(), presses = new Map();
  let pressing = null;
  const onSettled = (e) => {
    const { when, id, name, size } = JSON.parse(e.detail), running = {};
    for (const code of timers.values()) running[code] = (running[code] ?? 0) + 1;
    if (when === "before") { pressing = { running, size }; return; }
    const more = Object.keys(running).filter((c) => running[c] > (pressing?.running[c] ?? 0));
    // a page that also grows may need one timer per new item
    const log = pressing?.size === size ? [...(presses.get(id) ?? []), more].slice(-3) : [];
    presses.set(id, log);
    const code = log.length === 3 && more.find((c) => log.every((m) => m.includes(c)));
    if (code) report("leak", `Every click on "${name}" starts another timer, and ${running[code]} are running now`, code, `leak ${name}`);
  };
  bus.addEventListener("bugoblin:settled", onSettled);

  const original = {
    setItem: Storage.prototype.setItem, setInterval: window.setInterval, clearInterval: window.clearInterval, abort: XMLHttpRequest.prototype.abort, header: XMLHttpRequest.prototype.setRequestHeader,
    fetch: window.fetch, open: XMLHttpRequest.prototype.open, send: XMLHttpRequest.prototype.send,
    error: console.error, alert: window.alert, confirm: window.confirm, prompt: window.prompt,
    print: window.print, windowOpen: window.open, warn: console.warn, press: HTMLElement.prototype.click,
    writeText: globalThis.Clipboard?.prototype.writeText, socket: WebSocket.prototype.send, go: History.prototype.go, back: History.prototype.back
  };
  const quiet = () => broken && performance.now() < broken.until;
  const patched = {
    fetch: async function (input, init) {
      const method = (init?.method || input?.method || "GET").toUpperCase();
      const url = path(input?.url || input);
      const sent = probe, address = String(input?.url || input), signal = init?.signal || input?.signal;
      const failure = sabotage(method, url);
      if (failure) {
        await new Promise((r) => setTimeout(r, 60));
        if (failure === "offline") throw new TypeError("Failed to fetch");
        const [status, statusText, body] = FAILS[failure];
        return new Response(body, { status, statusText, headers: { "content-type": "application/json" } });
      }
      const wait = hold(method, url, address);
      if (wait) { await wait; if (signal?.aborted) { tell("reply", "late"); throw signal.reason; } }
      countCalls(method, address);
      asked(method, url, address);
      sniff(Object.fromEntries(new Headers(init?.headers ?? input?.headers)));
      const id = sawRequest(method, url, init?.body);
      const counts = !MINOR.test(url);
      if (counts) tell("sent");
      try {
        const res = await original.fetch.apply(this, arguments);
        arrived(method, url, address, !!wait);
        if (res.status >= 400 && /json|text/.test(res.headers.get("content-type"))) res.clone().text().then((t) => peek(method, url, t), () => {});
        if (res.ok && method === "GET" && /json/.test(res.headers.get("content-type"))) res.clone().text().then((t) => answer(method, url, address, t, Object.fromEntries(new Headers(init?.headers ?? input?.headers))), () => {});
        if (res.status >= 400) failed(method, url, res.status, id); else accepted(method, url, init?.body, sent);
        return res;
      } catch (e) {
        if (e?.name !== "AbortError" && !MINOR.test(url)) {
          // the browser refused to send it, and then usually every request after it too
          const unsent = e?.message && !/^(Failed to fetch|Load failed|NetworkError)/.test(e.message);
          report("http", unsent ? `${method} ${url} could not even be sent: ${e.message}` : `${method} ${url} never got a response`, e?.message, unsent ? e.message : "");
        }
        throw e;
      } finally { if (counts) tell("answered"); }
    },
    open: function (method, url) {
      this.__bugoblin = { method: String(method).toUpperCase(), url: path(url), address: String(url), headers: {} };
      return original.open.apply(this, arguments);
    },
    send: function (body) {
      const info = this.__bugoblin;
      if (info) {
        if (!info.held) {
          const failure = sabotage(info.method, info.url), [status, statusText, answer] = FAILS[failure] ?? [];
          if (status) {
            original.open.call(this, "GET", `data:application/json,${encodeURIComponent(answer)}`, true);
            for (const [name, value] of [["status", status], ["statusText", statusText]]) Object.defineProperty(this, name, { configurable: true, get: () => this.readyState < 2 ? 0 : value });
            this.addEventListener("loadend", () => { delete this.status; delete this.statusText; });
            return original.send.call(this);
          }
          if (failure) {
            // port 9 is blocked by the browser, so this fails like a dead connection
            original.open.call(this, info.method, "http://127.0.0.1:9/", true);
            return original.send.call(this);
          }
          const wait = hold(info.method, info.url, info.address);
          if (wait) {
            info.held = true;
            wait.then(() => { if (!info.aborted) patched.send.call(this, body); else tell("reply", "late"); });
            return;
          }
        }
        const sent = probe;
        countCalls(info.method, info.address);
        asked(info.method, info.url, info.address);
        sniff(info.headers);
        const id = sawRequest(info.method, info.url, body);
        if (!MINOR.test(info.url)) tell("sent");
        this.addEventListener("loadend", () => tell("answered"), { once: true });
        this.addEventListener("load", () => {
          arrived(info.method, info.url, info.address, !!info.held);
          if (this.status < 400 && /^(text|json)?$/.test(this.responseType) && /json/.test(this.getResponseHeader("content-type"))) answer(info.method, info.url, info.address, this.responseType === "json" ? JSON.stringify(this.response) : this.responseText, info.headers);
          if (this.status >= 400 && /^(text)?$/.test(this.responseType)) peek(info.method, info.url, this.responseText);
          if (this.status >= 400) failed(info.method, info.url, this.status, id); else accepted(info.method, info.url, body, sent);
        }, { once: true });
        this.addEventListener("error", () => MINOR.test(info.url) || report("http", `${info.method} ${info.url} never got a response`));
      }
      return original.send.apply(this, arguments);
    },
    header: function (name, value) {
      if (this.__bugoblin) this.__bugoblin.headers[name] = value;
      return original.header.apply(this, arguments);
    },
    abort: function () {
      if (this.__bugoblin) this.__bugoblin.aborted = true;
      return original.abort.apply(this, arguments);
    },
    setItem: function () {
      if (this === window.localStorage) {
        if (armed("full")) {
          broken = { what: "the browser storage is full", until: performance.now() + 1500 };
          throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
        }
        tell("stored", null);
      }
      return original.setItem.apply(this, arguments);
    },
    setInterval: function (fn) {
      const id = original.setInterval.apply(window, arguments), code = String(fn).slice(0, 400);
      if (!code.includes("[native code]")) { timers.set(id, code); tell("acted"); }
      return id;
    },
    clearInterval: (id) => { timers.delete(Number(id)); return original.clearInterval.call(window, id); },
    error: function (...args) {
      // Angular catches what the code throws and prints it like this
      const thrown = args[0] === "ERROR" && args[1];
      if (thrown?.name === "HttpErrorResponse") return original.error.apply(this, args);
      if (thrown) { if (!fallout(describe(thrown), thrown.stack)) report(thrown instanceof Error ? "exception" : "console", describe(thrown), thrown.stack); }
      else if (!quiet()) report("console", format(args), args.find((a) => a instanceof Error)?.stack);
      return original.error.apply(this, args);
    },
    warn: function (...args) {
      if (String(args[0]).startsWith("[Vue warn]") && !quiet()) report("console", format(args));
      return original.warn.apply(this, args);
    },
    press: function () {
      if (this.matches("input[type=file],a[download],a[href^='blob:'],a[href^='data:']")) return tell("acted");
      return original.press.apply(this, arguments);
    },
    writeText: function () { tell("acted"); return original.writeText.apply(this, arguments); },
    socket: function () { tell("acted"); return original.socket.apply(this, arguments); },
    go: function () { tell("acted"); return original.go.apply(this, arguments); },
    back: function () { tell("acted"); return original.back.apply(this, arguments); },
    // native dialogs block the page, and confirm() has to say no or things get deleted
    alert: (text) => { tell("spoke", String(text ?? "")); }, confirm: () => { tell("spoke"); return false; }, prompt: () => { tell("spoke"); return null; }, print: () => { tell("acted"); }, windowOpen: () => { tell("acted"); return null; }
  };
  const apply = (from, to) => {
    const swap = (obj, prop, name) => { if (!to || obj[prop] === to[name]) obj[prop] = from[name]; };
    swap(window, "fetch", "fetch"); swap(XMLHttpRequest.prototype, "open", "open");
    swap(XMLHttpRequest.prototype, "send", "send"); swap(XMLHttpRequest.prototype, "abort", "abort"); swap(XMLHttpRequest.prototype, "setRequestHeader", "header"); swap(Storage.prototype, "setItem", "setItem"); swap(console, "error", "error");
    for (const n of ["alert", "confirm", "prompt", "print", "setInterval", "clearInterval"]) swap(window, n, n);
    swap(window, "open", "windowOpen"); swap(console, "warn", "warn"); swap(HTMLElement.prototype, "click", "press");
    swap(WebSocket.prototype, "send", "socket"); swap(History.prototype, "go", "go"); swap(History.prototype, "back", "back");
    if (original.writeText) swap(Clipboard.prototype, "writeText", "writeText");
  };
  apply(patched);

  const stop = () => {
    window.removeEventListener("error", onError, true);
    window.removeEventListener("unhandledrejection", onRejection);
    bus.removeEventListener("bugoblin:typed", onTyped);
    bus.removeEventListener("bugoblin:arm", onArm);
    bus.removeEventListener("bugoblin:pressing", onPress);
    bus.removeEventListener("bugoblin:member", onMember);
    bus.removeEventListener("bugoblin:settled", onSettled);
    trick?.release?.();
    apply(original, patched);
    window.__bugoblinHook = window.__bugoblinHeard = false;
  };
  bus.addEventListener("bugoblin:stop", stop, { once: true });
  // what is left of a frame that went away should not keep listening
  if (window !== window.top) window.addEventListener("pagehide", () => { stop(); bus.removeEventListener("bugoblin:stop", stop); }, { once: true });
})();
