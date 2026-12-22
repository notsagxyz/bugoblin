(() => {
  if (globalThis.__bugoblinChaos) return;
  globalThis.__bugoblinChaos = true;

  const { XSS, isNumeric, strange, sane, brokenRule, garbage, negativeMoney, complains, mentions, addsUp } = globalThis.BugoblinProbes;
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

  // text split by frameworks into several nodes still reads as one line
  function lines() {
    const texts = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let i = 0; i < 20000 && walker.nextNode(); i++) {
      const owner = walker.currentNode.parentElement;
      if (owner) texts.set(owner, (texts.get(owner) ?? "") + walker.currentNode.data);
    }
    return [...texts].map(([owner, text]) => ({ owner, line: text.replace(/\s+/g, " ").trim() }))
      .filter(({ owner, line }) => line && line.length <= 300 && !owner.closest("script,style,noscript,template,code,pre,textarea,[contenteditable=true]"));
  }
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });

  class Run {
    constructor({ remaining, seed, bugs }) {
      this.end = performance.now() + remaining;
      this.state = seed + 1;
      this.bugs = bugs;
      this.visits = new Map();
      this.pending = new Set();
      this.noticed = new Set();
      this.turns = new Map();
      this.filled = new WeakMap();
      this.vocal = new Set();
      this.changes = 0;
      this.target = "page load";
      this.sprite = new BugoblinSprite(() => this.stop("stopped"));
      this.abort = new AbortController();
      const { signal } = this.abort;
      document.addEventListener("bugoblin:bug", (e) => {
        try { this.bug(JSON.parse(e.detail)); } catch {}
      }, { signal });
      document.addEventListener("bugoblin:refused", (e) => this.refused(JSON.parse(e.detail)), { signal });
      document.addEventListener("bugoblin:spoke", () => { this.changes++; }, { signal });
      document.addEventListener("invalid", () => { this.changes++; }, { signal, capture: true });
      this.watcher = new MutationObserver(() => { this.changes++; });
      this.watcher.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && e.isTrusted) this.stop("stopped"); }, { signal, capture: true });
      // routers already call preventDefault, the rest would leave the page
      window.addEventListener("click", (e) => {
        const link = !e.isTrusted && e.target.closest?.("a[href]");
        if (!link || e.defaultPrevented) return;
        if (link.getAttribute("href").startsWith("#")) this.jump(link); else e.preventDefault();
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

    // fields have more to try than buttons, so they get more turns
    count(el) {
      const visits = this.visits.get(this.id(el)) ?? 0;
      return !isTypable(el) ? visits : visits / (isNumeric(el) || el.min || el.max || el.required ? 3 : 1.5);
    }
    // a field with limits gets a few values in a row before he wanders off
    hasMore(el) {
      const turn = this.turns.get(this.id(el)) ?? 0;
      return turn < strange(el).length && turn % (el.min || el.max ? 4 : isNumeric(el) || el.required ? 2 : 1) !== 0;
    }
    needsValue(el) {
      if (el === this.lead) return false;
      if (isTypable(el)) return this.filled.has(el) ? this.filled.get(el) !== el.value : !el.isContentEditable && (!el.value || !el.validity.valid);
      if (el.matches("input[type=checkbox],input[type=radio],select")) return el.required && el.validity.valueMissing;
      return false;
    }
    // one odd value at a time: the rest of the form gets normal ones
    followUp(all) {
      const form = this.lead.closest("form");
      if (form) {
        const inside = all.filter((e) => form.contains(e));
        return inside.find((e) => this.needsValue(e))
          ?? inside.find((e) => e.matches("button:not([type=button],[type=reset]),input[type=submit],input[type=image]"));
      }
      for (const el of all.slice(all.indexOf(this.lead) + 1).slice(0, 6)) {
        if (el.closest("form")) return null;
        if (el.matches("button,[role=button],input[type=button]")) return el;
        if (this.needsValue(el)) return el;
      }
      return null;
    }
    next() {
      const all = candidates();
      if (this.lead) {
        const el = this.lead.isConnected ? this.followUp(all) : null;
        if (el && this.needsValue(el) && this.helped < 12) { this.helped++; return el; }
        if (el && !this.needsValue(el)) {
          this.insist = this.hasMore(this.lead) ? this.lead : null;
          this.lead = null;
          if (this.probe) { this.probe.pressed = performance.now(); this.probe.before = new Set(lines().map((l) => l.line)); }
          return el;
        }
        this.lead = null;
      }
      const again = this.insist;
      this.insist = null;
      if (all.includes(again)) return again;
      const least = Math.min(...all.map((el) => this.count(el)));
      return this.pick(all.filter((el) => this.count(el) === least));
    }
    id(el) { return `${el.tagName}|${el.id}|${el.name ?? ""}|${label(el)}`; }

    async act(el) {
      const helping = !!this.lead;
      if (!helping) this.visits.set(this.id(el), (this.visits.get(this.id(el)) ?? 0) + 1);
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const rect = el.getBoundingClientRect();
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!top || !(el.contains(top) || top.contains(el) || [...(el.labels ?? [])].some((l) => l.contains(top)))) { await sleep(30); return; }
      await this.sprite.goTo(rect);
      this.target = label(el);
      if (this.stopped || !el.isConnected) return;
      if (isTypable(el)) await this.type(el, helping);
      else if (el.matches("input[type=range]")) await this.slide(el);
      else if (el.matches("select")) await this.choose(el);
      else await this.click(el);
      this.sprite.hit();
      await sleep(260);
    }
    write(el, value) {
      if (el.isContentEditable) el.textContent = value;
      else {
        const proto = el.matches("textarea") ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      }
      el.dispatchEvent(new InputEvent("input", { bubbles: true, data: value }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    async type(el, helping) {
      let value;
      if (helping) value = sane(el);
      else {
        const list = strange(el), turn = this.turns.get(this.id(el)) ?? 0;
        this.turns.set(this.id(el), turn + 1);
        value = list[turn % list.length];
      }
      if (el.maxLength > 0) value = value.slice(0, el.maxLength);
      const name = label(el);
      await this.step(!value ? `Leave "${name}" empty` : !value.trim() ? `Type only spaces into "${name}"` :
        `Type "${short(value, 60)}"${value.length > 60 ? ` (${value.length} characters)` : ""} into "${name}"`);
      el.focus({ preventScroll: true });
      this.write(el, value);
      if (helping) { this.filled.set(el, el.value); return; }
      this.lead = el;
      this.helped = 0;
      this.filled.set(el, sane(el));
      // a page that corrects the value on the spot is doing its job
      const kept = !el.isContentEditable && el.value === value;
      this.probe = kept ? { value, name, rule: brokenRule(el), numeric: isNumeric(el), signed: el.min !== "" && Number(el.min) < 0, names: [el.name, el.id, name] } : null;
      document.dispatchEvent(new CustomEvent("bugoblin:typed", { detail: JSON.stringify(this.probe?.rule ? this.probe : null) }));
    }
    async slide(el) {
      const value = (this.visits.get(this.id(el)) ?? 0) % 2 ? el.max || "100" : el.min || "0";
      await this.step(`Drag "${label(el)}" to ${value}`);
      this.write(el, value);
    }
    async choose(el) {
      const option = this.pick([...el.options].filter((o) => !o.disabled && (o.value || !el.required)));
      if (!option) return;
      await this.step(`Choose "${short(option.text)}" in "${label(el)}"`);
      el.value = option.value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    async click(el) {
      const twice = el.matches("button,[role=button],input[type=submit]") && !this.probe?.rule && this.random() < 0.4;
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
    // the server said no: fine, as long as the page tells the user
    async refused({ method, url, status }) {
      const before = this.changes;
      await sleep(550);
      // showing the same error twice changes nothing, so one answer is enough
      if (this.changes !== before) this.vocal.add(`${method} ${url}`);
      else if (!this.stopped && !this.vocal.has(`${method} ${url}`)) {
        this.bug({ kind: "silent", message: `${method} ${url} returned ${status} and nothing changed on the page`, key: `${method} ${url}` });
      }
    }
    async jump(link) {
      const hash = link.getAttribute("href");
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch {}
      if (!id || /^(top$|[/!])/.test(id) || document.getElementById(id) || document.getElementsByName(id).length) return;
      const before = this.changes;
      await sleep(250);
      if (!this.stopped && this.changes === before) this.notice({ kind: "link", message: `"${label(link)}" points to ${hash}, which is not on the page` });
    }
    async checkLinks() {
      const seen = new Set([location.pathname]);
      const links = [...document.querySelectorAll("a[href]")].filter((a) => {
        if (a.matches(SKIP) || a.origin !== location.origin || seen.has(a.pathname) || /log-?out|sign-?out|delete|remove|unsubscribe/i.test(a.href)) return false;
        return seen.add(a.pathname);
      }).slice(0, 20);
      for (const link of links) {
        if (this.stopped) return;
        const missing = async (method) => {
          // no cookies, so a link can't act on the user's session
          const res = await fetch(link.href, { method, credentials: "omit", signal: AbortSignal.timeout(3000) }).catch(() => null);
          return res?.status === 404 || res?.status === 410;
        };
        if (await missing("HEAD") && await missing("GET") && !this.stopped) {
          this.notice({ kind: "link", message: `"${label(link)}" goes to ${link.pathname}, which does not exist` });
        }
      }
    }
    read() {
      const all = lines(), probe = this.probe;
      for (const { owner, line } of all) {
        if (line.includes("goblin49") && visible(owner)) {
          this.notice({ kind: "injection", message: "Typed template code was run by the page", detail: "He typed goblin{{7*7}} and the page shows goblin49" });
        }
        const junk = garbage(line);
        if (junk && visible(owner)) this.notice({ kind: "text", message: `The page shows ${junk}`, detail: `In the text: ${line}`, key: `${junk} ${owner.tagName} ${owner.id || owner.className}` });
      }
      if (!probe?.pressed || !probe.numeric || performance.now() - probe.pressed > 1800) return;
      const fresh = all.filter((l) => !probe.before.has(l.line) && !complains(l.line) && !l.owner.closest("[role=alert]") && visible(l.owner));
      if (probe.rule) {
        const shown = fresh.find((l) => mentions(l.line, probe.value) || addsUp([...probe.before], l.line, probe.value));
        if (shown) this.notice({ kind: "limit", message: `"${probe.name}" ${probe.rule}, but the page took ${probe.value}`, detail: `The page now shows: ${shown.line}`, key: `limit ${probe.name}` });
      }
      if (probe.value.startsWith("-") && !probe.signed) {
        const owed = fresh.find((l) => negativeMoney(l.line));
        if (owed) this.notice({ kind: "limit", message: `Typing ${probe.value} into "${probe.name}" gives a negative amount: ${negativeMoney(owed.line)}`, detail: `The page now shows: ${owed.line}`, key: `negative ${probe.name}` });
      }
    }
    inspect() {
      this.read();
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
      const visit = performance.getEntriesByType("navigation")[0];
      if (visit?.responseStatus >= 400 && !/^(400|409|413|422|429)$/.test(visit.responseStatus)) this.bug({ kind: "http", message: `Opening ${location.pathname} returned ${visit.responseStatus}`, key: `open ${location.pathname}` });
      this.pending.add(this.checkLinks());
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
      this.watcher.disconnect();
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
