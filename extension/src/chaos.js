(() => {
  if (globalThis.__bugoblinChaos) return;
  globalThis.__bugoblinChaos = true;

  const XSS = '<img src="bugoblin-xss">';
  const JUNK = {
    text: [XSS, "W".repeat(180), "👺🔥 goblin was here", "'; DROP TABLE users; --", "   ", "null", "Zoë O'Brien-Smythe"],
    email: ["goblin@example.com", "GOBLIN+bugs@example.com", "not-an-email", `${"g".repeat(60)}@example.com`],
    number: ["-1", "0", "99999999999", "0.0001"],
    tel: ["+1 (555) 010-0199", "000", "call me"],
    url: ["https://example.com/?q=%F0%9F%91%BA", "javascript:void(0)", "goblin"],
    date: ["0001-01-01", "9999-12-31", "2024-02-29"], time: ["00:00", "23:59"]
  };
  const CHEERS = ["Broke it!", "Hehehe!", "Crunch!", "Mine now!", "Oops!", "Snack time!"];
  const SKIP = "[data-bugoblin-ignore],[data-bugoblin-ignore] *,[disabled],[aria-disabled=true],[inert] *,input[type=hidden],input[type=file],input[readonly],textarea[readonly]";
  const TARGETS = "button,a[href],input,textarea,select,summary,[role=button],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[onclick],[contenteditable=true]";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const short = (s, n = 40) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n)}…` : s; };
  const send = (msg) => chrome.runtime.sendMessage(msg).catch(() => ({ gone: true }));
  let active = null;

  const label = (el) => short(el.getAttribute("aria-label") || el.labels?.[0]?.innerText || el.placeholder ||
    (el.matches("input,textarea,select") ? el.name || el.value : el.innerText) || el.title || el.id || el.tagName.toLowerCase());
  const isTypable = (el) => el.isContentEditable || el.matches("textarea,input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=image],[type=color],[type=range])");

  function candidates() {
    return [...document.querySelectorAll(TARGETS)].filter((el) =>
      !el.matches(SKIP) && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && el.getBoundingClientRect().width > 2);
  }

  function overflowing() {
    const width = document.documentElement.clientWidth;
    if (document.scrollingElement.scrollWidth <= width + 4) return null;
    let worst = null, right = width + 4;
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right + scrollX > right) { right = r.right + scrollX; worst = el; }
    }
    if (!worst) return null;
    const cls = [...worst.classList][0];
    return worst.tagName.toLowerCase() + (worst.id ? `#${worst.id}` : cls ? `.${cls}` : "");
  }

  class Run {
    constructor({ remaining, seed, bugs }) {
      this.end = performance.now() + remaining;
      this.state = seed + 1;
      this.bugs = bugs;
      this.visits = new Map();
      this.pending = new Set();
      this.noticed = new Set();
      this.target = "page load";
      this.sprite = new BugoblinSprite(() => this.stop("stopped"));
      this.abort = new AbortController();
      const { signal } = this.abort;
      document.addEventListener("bugoblin:bug", (e) => {
        try { this.bug(JSON.parse(e.detail)); } catch {}
      }, { signal });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && e.isTrusted) this.stop("stopped"); }, { signal, capture: true });
      // routers already call preventDefault, the rest would leave the page
      window.addEventListener("click", (e) => {
        if (!e.isTrusted && e.target.closest?.("a[href]")) e.preventDefault();
      }, { signal });
      window.addEventListener("submit", (e) => {
        const action = new URL(e.submitter?.formAction || e.target.action || location.href, location.href);
        if (action.origin !== location.origin) e.preventDefault();
      }, { signal });
      this.observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 400) this.bug({ kind: "freeze", message: `The page froze for ${Math.round(entry.duration)} ms`, key: `freeze ${this.target}` });
        }
      });
      this.observer.observe({ type: "longtask" });
      this.clock = setInterval(() => this.tick(), 200);
      this.tick();
    }
    random() { // mulberry32
      let t = (this.state += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    pick(list) { return list[Math.floor(this.random() * list.length)]; }
    tick() { this.sprite.status(Math.max(0, this.end - performance.now()), this.bugs); }

    bug(bug) {
      const job = send({ type: "bug", bug: { ...bug, url: location.href } }).then((res) => {
        if (this.stopped || !(res?.bugs > this.bugs)) return;
        this.bugs = res.bugs;
        this.sprite.celebrate(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
        this.tick();
      });
      this.pending.add(job);
      job.finally(() => this.pending.delete(job));
    }
    step(text) { return send({ type: "step", text }); }

    count(el) { return this.visits.get(this.id(el)) ?? 0; }
    followUp(el, all) {
      const form = el.closest("form");
      if (!form) {
        const after = all[all.indexOf(el) + 1];
        return after?.matches("button,[role=button],input[type=button]") ? after : null;
      }
      const inside = all.filter((e) => form.contains(e));
      return inside.find((e) => isTypable(e) && this.count(e) < this.count(el))
        ?? inside.find((e) => e.matches("button:not([type=button],[type=reset]),input[type=submit]"));
    }
    next() {
      const all = candidates();
      const typed = this.typed;
      this.typed = null;
      if (typed?.isConnected && (this.count(typed) <= 2 || this.random() < 0.5)) {
        const el = this.followUp(typed, all);
        if (el) return el;
      }
      const count = (el) => this.count(el);
      const least = Math.min(...all.map(count));
      return this.pick(all.filter((el) => count(el) === least));
    }
    id(el) { return `${el.tagName}|${el.id}|${el.name ?? ""}|${label(el)}`; }

    async act(el) {
      this.visits.set(this.id(el), (this.visits.get(this.id(el)) ?? 0) + 1);
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const rect = el.getBoundingClientRect();
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!top || !(el.contains(top) || top.contains(el) || [...(el.labels ?? [])].some((l) => l.contains(top)))) return;
      await this.sprite.goTo(rect);
      this.target = label(el);
      if (this.stopped || !el.isConnected) return;
      if (isTypable(el)) { await this.type(el); this.typed = el; }
      else if (el.matches("select")) await this.choose(el);
      else await this.click(el);
      this.sprite.hit();
      await sleep(260);
    }
    async type(el) {
      const junk = JUNK[el.type] ?? JUNK.text;
      const visit = this.visits.get(this.id(el)) - 1;
      let value = visit < 2 ? junk[visit] : this.pick(junk);
      if (el.maxLength > 0) value = value.slice(0, el.maxLength);
      await this.step(`Type "${short(value, 60)}"${value.length > 60 ? ` (${value.length} characters)` : ""} into "${label(el)}"`);
      el.focus({ preventScroll: true });
      if (el.isContentEditable) el.textContent = value;
      else {
        const proto = el.matches("textarea") ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      }
      el.dispatchEvent(new InputEvent("input", { bubbles: true, data: value }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    async choose(el) {
      const option = this.pick([...el.options].filter((o) => !o.disabled));
      if (!option) return;
      await this.step(`Choose "${short(option.text)}" in "${label(el)}"`);
      el.value = option.value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    async click(el) {
      const twice = el.matches("button,[role=button],input[type=submit]") && this.random() < 0.4;
      await this.step(`${twice ? "Double-click" : "Click"} "${label(el)}"`);
      for (let i = 0; i < (twice ? 2 : 1); i++) {
        if (!el.isConnected || el.disabled) break;
        for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) {
          el.dispatchEvent(new (type.startsWith("p") ? PointerEvent : MouseEvent)(type, { bubbles: true, cancelable: true, composed: true }));
        }
        el.click();
        if (twice && !i) await sleep(60);
      }
    }
    notice(bug) {
      if (this.noticed.has(bug.message)) return;
      this.noticed.add(bug.message);
      this.bug(bug);
    }
    inspect() {
      if (document.querySelector('img[src="bugoblin-xss"]')) {
        this.notice({ kind: "injection", message: "Typed text was inserted into the page as HTML", detail: `Payload: ${XSS}` });
      }
      const wide = overflowing();
      if (wide) this.notice({ kind: "layout", message: `${wide} is wider than the screen` });
    }
    async loop() {
      for (const img of document.images) {
        if (img.complete && !img.naturalWidth && img.currentSrc) this.bug({ kind: "resource", message: `img failed to load: ${img.currentSrc}` });
      }
      this.inspect();
      while (!this.stopped && performance.now() < this.end) {
        const el = this.next();
        if (el) await this.act(el); else await sleep(300);
        this.inspect();
      }
      if (this.stopped) return;
      await this.step("Shrink the window to 500 px wide");
      await send({ type: "squeeze" });
      this.inspect();
      await Promise.all(this.pending);
      this.stop("finished");
    }
    stop(reason) {
      if (this.stopped) return;
      this.stopped = true;
      clearInterval(this.clock);
      this.observer.disconnect();
      this.abort.abort();
      this.sprite.remove();
      document.dispatchEvent(new CustomEvent("bugoblin:stop"));
      active = null;
      if (reason) send({ type: "end", reason });
    }
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "go" && !active) { active = new Run(msg); active.loop(); }
    if (msg.type === "stop") active?.stop();
  });
})();
