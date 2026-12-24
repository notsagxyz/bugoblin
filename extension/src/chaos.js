(() => {
  if (globalThis.__bugoblinChaos) return;
  globalThis.__bugoblinChaos = true;

  const { SKIP, LEAVE, visit, risky, sleep, short, label, isTypable, visible, all: every, roots, box, within, at, candidates, mouseOnly, lines, shown, still, snapshot, card, texts, context, kin, route, overflowing } = globalThis.BugoblinDom;
  const { XSS, PASSWORD, SQL, regrets, objects, praises, waits, isNumeric, dated, strange, sane, goodFile, brokenRule, limitKey, garbage, negativeMoney, complains, mentions, addsUp } = globalThis.BugoblinProbes;
  const { scan, heavy, phone, views, isDark, sums, order, total, samePicture, worth, prices, priced } = globalThis.BugoblinChecks;
  const { rows, filterOf, filtered, turner, turned, counted, search } = globalThis.BugoblinLists;
  const CHEERS = ["Broke it!", "Hehehe!", "Crunch!", "Mine now!", "Oops!", "Snack time!"];
  const MODAL = "[aria-modal=true]:not(dialog,[role=alertdialog])";
  const send = (msg) => chrome.runtime.sendMessage(msg).catch(() => ({ gone: true }));
  const said = () => shown().join("\n");
  const place = () => location.pathname + location.search + (/^#!?\//.test(location.hash) ? location.hash : "");
  const isHere = (href) => new URL(href).origin === location.origin;
  const FILE = /\.(pdf|zip|gz|csv|xlsx?|docx?|png|jpe?g|gif|svg|webp|mp[34]|json|xml|txt|ics|exe|dmg)$/i;
  const HARM = /delete|remove|destroy/i;
  const leads = (a) => a.matches("a[href]") && a.origin === location.origin && !FILE.test(a.pathname) && !HARM.test(a.href) && !LEAVE.test(a.href) && route(a.href) !== route();
  // buttons that rightly do nothing when there is nothing to do
  const IDLE = /clear|reset|prev|next|back|undo|redo|close|cancel|dismiss|refresh|reload/i, NAMELESS = /^(\W*|button|div|span|x|ok|(.* )?icon)$/i;
  const SENDS = /\b(register|sign ?up|log ?in|sign ?in|save|send|create|add|submit|continue|next|post|update|search|pay|order|check ?out|apply|subscribe|join|book|confirm|publish|guardar|enviar|crear|agregar|siguiente|continuar|registrar|reservar|confirmar|aceptar)\b/i;
  const LISTS = "[role=combobox]:not(input),[aria-haspopup=listbox]:not(input)";
  const digest = (text) => { let h = 0; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0; return h; };
  const MAPS = ["visits", "turns", "crowds", "plays", "pages", "frontier", "presses", "spent", "given"];
  const SETS = ["played", "noticed", "scanned", "tamed", "vocal", "failing", "alive", "gone", "lasting", "faults", "past"];
  let active = null;

  class Run {
    constructor({ remaining, total, seed, bugs, memory, repeat, guest }) {
      visit(guest);
      this.guest = guest;
      this.end = performance.now() + remaining;
      this.total = total;
      this.state = seed + 1;
      this.bugs = bugs;
      // what he already tried, also on the pages before this one
      for (const name of MAPS) this[name] = new Map(memory?.[name]);
      for (const name of SETS) this[name] = new Set(memory?.[name]);
      this.home = memory?.home ?? location.href;
      this.detour = memory?.detour ?? null;
      this.expected = memory?.expected ?? null;
      this.claim = memory?.claim ?? null;
      this.kept = memory?.kept ?? null;
      this.sought = memory?.sought ?? null;
      this.turning = memory?.turning ?? null;
      this.member = memory?.member ?? false;
      this.safe = memory?.safe ?? null;
      this.coupon = memory?.coupon ?? null;
      this.editing = memory?.editing ?? null;
      this.checking = memory?.checking ?? null;
      this.knocking = memory?.knocking ?? null;
      this.repeat = repeat ?? null;
      this.cursor = memory?.cursor ?? 0;
      this.missing = memory?.missing ?? null;
      this.loads = (memory?.loads ?? 0) + 1;
      this.pending = new Set();
      this.filled = new WeakMap();
      this.first = new WeakMap();
      this.watched = new WeakSet();
      this.answered = new WeakSet();
      this.changes = 0;
      this.signs = 0;
      this.changedAt = 0;
      this.effects = 0;
      this.flying = 0;
      this.idle = 0;
      this.spoken = 0;
      this.calm = memory?.calm ?? 0;
      this.denied = 0;
      this.took = null;
      this.clash = null;
      this.bored = false;
      this.arrivedAt = performance.now();
      this.askers = new Map();
      this.searchers = new Map();
      this.savers = new Map();
      this.busy = [];
      this.replies = new Set();
      this.startedAt = performance.now();
      this.wordy = !!this.detour || said().length > 40;
      this.locked = this.isLocked();
      this.target = "page load";
      this.sprite = new BugoblinSprite(() => this.stop("stopped"));
      this.abort = new AbortController();
      const { signal } = this.abort;
      document.addEventListener("bugoblin:bug", (e) => {
        try { const bug = JSON.parse(e.detail); if (/^(exception|rejection|console|fragile)$/.test(bug.kind)) this.effects++; if (bug.kind === "fragile") this.crashed = true; if (/does not handle it/.test(bug.message)) this.pending.add(this.unhandled(bug)); else this.bug(bug); } catch {}
      }, { signal });
      document.addEventListener("bugoblin:took", (e) => { this.took = JSON.parse(e.detail); }, { signal });
      document.addEventListener("bugoblin:refused", (e) => this.refused(JSON.parse(e.detail)), { signal });
      document.addEventListener("bugoblin:spoke", (e) => { this.words = JSON.parse(e.detail || "null") ?? ""; this.changes++; this.effects++; this.spoken++; }, { signal });
      document.addEventListener("bugoblin:acted", () => { this.effects++; }, { signal });
      document.addEventListener("bugoblin:sent", () => { this.effects++; this.flying++; }, { signal });
      document.addEventListener("bugoblin:answered", () => { this.flying = Math.max(0, this.flying - 1); this.changedAt = performance.now(); }, { signal });
      document.addEventListener("bugoblin:authed", () => { this.member = true; }, { signal });
      document.addEventListener("bugoblin:asked", (e) => this.asked(JSON.parse(e.detail)), { signal });
      document.addEventListener("bugoblin:sabotaged", (e) => { this.effects++; this.sabotage ??= JSON.parse(e.detail); }, { signal });
      document.addEventListener("bugoblin:failing", (e) => this.failing.add(JSON.parse(e.detail)), { signal });
      document.addEventListener("bugoblin:reply", (e) => this.replies.add(JSON.parse(e.detail)), { signal });
      document.addEventListener("bugoblin:stored", () => { this.effects++; this.savedAt = performance.now(); if (this.justPressed()) this.savers.set(this.press.id, { el: this.press.el }); }, { signal });
      document.addEventListener("invalid", () => { this.changes++; }, { signal, capture: true });
      this.watcher = new MutationObserver((records) => {
        this.changes++;
        this.changedAt = performance.now();
        // an old message going away is not an answer to anything
        if (records.some((r) => r.type === "attributes" || r.addedNodes.length || (r.type === "characterData" ? r.target.data.trim() : [...r.removedNodes].some((n) => n.nodeType !== 3)))) this.signs++;
      });
      this.watch();
      window.addEventListener("beforeunload", () => { this.leaving = performance.now(); }, { signal });
      window.addEventListener("pagehide", () => { send({ type: "memory", memory: this.pack() }); }, { signal });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && e.isTrusted) this.stop("stopped"); }, { signal, capture: true });
      // routers already call preventDefault, for the rest he looks where the link goes first
      window.addEventListener("click", (e) => {
        const link = !e.isTrusted && e.composedPath()[0].closest?.("a[href]");
        if (!link || e.defaultPrevented) return;
        if (link.getAttribute("href").startsWith("#")) this.jump(link); else { e.preventDefault(); this.going = link; }
      }, { signal });
      this.observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const end = entry.startTime + entry.duration;
          const mine = this.busy.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(end, to) - Math.max(entry.startTime, from)), 0);
          const frozen = entry.duration - mine;
          if (frozen > 400) this.bug({ kind: "freeze", message: `The page froze for ${Math.round(frozen)} ms`, key: `freeze ${this.target}` });
        }
      });
      this.observer.observe({ type: "longtask" });
      this.jumps = 0;
      this.shifts = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput && e.startTime < this.startedAt + (this.repeat ? 900 : 0)) this.jumps += e.value;
      });
      this.shifts.observe({ type: "layout-shift", buffered: true });
      this.clock = setInterval(() => this.tick(), 200);
      this.tick();
      document.dispatchEvent(new CustomEvent("bugoblin:ready"));
      if (every("a,button,[role=button]").some((e) => /log ?out|sign ?out|log ?off|cerrar sesi/i.test(label(e)))) { this.member = true; document.dispatchEvent(new CustomEvent("bugoblin:member")); }
    }
    pack() {
      const memory = { home: this.home, detour: this.detour, expected: this.expected, claim: this.claim, kept: this.kept, sought: this.sought, turning: this.turning, member: this.member, safe: this.safe, coupon: this.coupon, editing: this.editing, checking: this.checking, knocking: this.knocking, calm: this.calm, cursor: this.cursor, missing: this.missing, loads: this.loads };
      for (const name of [...MAPS, ...SETS]) memory[name] = [...this[name]].slice(-600);
      return memory;
    }
    watch() {
      for (const root of roots()) {
        if (this.watched.has(root)) continue;
        this.watched.add(root);
        this.watcher.observe(root.documentElement ?? root, { subtree: true, childList: true, attributes: true, characterData: true });
        if (this.guest) for (const type of ["click", "submit"]) (root === document ? window : root).addEventListener(type, (e) => this.behave(e), { capture: true, signal: this.abort.signal });
        if (root !== document && root.documentElement) root.addEventListener("click", (e) => this.framed(e), { signal: this.abort.signal });
        (root === document ? window : root).addEventListener("submit", (e) => this.submitted(e), { signal: this.abort.signal });
      }
    }
    // whatever way he got to it, that button stays unpressed
    behave(e) {
      if (e.type === "click" && e.isTrusted) return;
      const el = e.type === "submit" ? e.submitter ?? e.target.querySelector("button:not([type=button],[type=reset]),input[type=submit]") ?? e.target.elements[0] : e.composedPath()[0].closest?.("button,a,input,[role=button],[onclick]") ?? e.composedPath()[0];
      if (!el?.matches || !risky(el)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    // links in a frame only move the frame, so he just keeps it from leaving the site
    framed(e) {
      const link = !e.isTrusted && e.composedPath()[0].closest?.("a[href]");
      if (!link || e.defaultPrevented || link.getAttribute("href").startsWith("#")) return;
      if (link.origin !== location.origin || link.target || link.hasAttribute("download") || FILE.test(link.pathname) || HARM.test(link.href) || LEAVE.test(`${link.href} ${label(link)}`)) return e.preventDefault();
      const { href, pathname } = link, name = label(link);
      this.pending.add(this.look404(href).then((res) => { if (res === "missing" && !this.stopped) this.notice({ kind: "link", message: `"${name}" goes to ${pathname}, which does not exist` }); }));
    }
    // the page may throw the session away when it hears a 401, and it was not over for real
    guard() {
      const store = [localStorage, sessionStorage].map((s) => Object.entries(s));
      if (JSON.stringify(store).length > 2e5) return false;
      this.safe = { store, cookies: document.cookie.split("; ").filter(Boolean), back: location.href };
      return true;
    }
    async giveBack() {
      const { store, cookies, back } = this.safe;
      this.safe = null;
      let lost = false;
      for (const [i, s] of [localStorage, sessionStorage].entries()) for (const [key, value] of store[i]) if (s.getItem(key) === null) { s.setItem(key, value); lost = true; }
      const now = new Set(document.cookie.split("; ").map((c) => c.split("=")[0]));
      for (const c of cookies) if (!now.has(c.split("=")[0])) { document.cookie = `${c}; path=/`; lost = true; }
      if (lost || route(back) !== route()) await this.visit(back);
    }
    submitted(e) {
      this.effects++;
      const action = new URL(e.submitter?.getAttribute("formaction") || e.target.getAttribute("action") || e.target.baseURI, e.target.baseURI);
      if (action.origin !== location.origin) e.preventDefault();
      const broken = this.clash ?? (!this.keeping && !this.checking && this.probe?.rule && { kind: "limit", message: `"${this.probe.name}" ${this.probe.rule}, but the page took ${this.probe.value.trim() || (this.probe.value ? "only spaces" : "nothing")}`, key: this.probe.key, values: [this.probe.value] });
      if (!e.defaultPrevented && e.target.method === "post" && action.origin === location.origin) this.claim = broken && { ...broken, form: this.shape(e.target), where: `POST ${action.pathname}` };
      const { claim } = this;
      setTimeout(() => { if (this.claim === claim) this.claim = null; }, 4000);
      const password = e.target.querySelector("input[type=password]");
      if (!e.defaultPrevented && e.target.method === "get" && password?.name && password.value) this.notice({ kind: "secret", message: `The password is sent in the address of ${action.pathname}`, detail: 'The form has no method="post"' });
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
      if (this.detour) {
        // being told that item 999999999 does not exist is what should happen
        if (/^(resource|console|http|link)$/.test(bug.kind) && !/ 5\d\d$/.test(bug.message)) return;
        if (/^(exception|rejection)$/.test(bug.kind)) bug = { ...bug, kind: "fragile", message: `With ${this.detour.what} in the address, the page crashes: ${bug.message}`, key: `address ${route()}` };
      }
      const job = send({ type: "bug", bug: { ...bug, move: this.move && { ...this.move, href: location.href }, phase: bug.kind === "wrong" ? undefined : this.phase, url: bug.seenOn ?? location.href } }).then((res) => {
        if (res?.found && !this.stopped) return this.caught();
        if (this.stopped || !(res?.bugs > this.bugs)) return;
        this.bugs = res.bugs;
        this.sprite.celebrate(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
        this.tick();
      });
      this.pending.add(job);
      job.finally(() => this.pending.delete(job));
    }
    step(text) {
      const move = this.move && { ...this.move, href: location.href };
      this.move = null;
      return send({ type: "step", text, move, memory: this.pack() });
    }

    // fields have more to try than buttons, so they get more turns
    count(el) {
      const visits = this.visits.get(this.id(el)) ?? 0;
      if (isTypable(el)) return visits / (isNumeric(el) || el.min || el.max || el.required ? 3 : 1.5);
      // after a few of twenty equal rows the rest can wait
      const crowd = Math.floor((this.crowds.get(kin(el)) ?? 0) / 3);
      return Math.max(visits, crowd) + (!leads(el) ? 0 : this.pages.has(route(el.href)) ? 1 : 0.5);
    }
    // a field with limits gets a few values in a row before he wanders off
    hasMore(el) {
      if (!isTypable(el)) return false;
      const turn = this.turns.get(this.id(el)) ?? 0;
      if (!turn) return this.tamed.has(this.formOf(el));
      return turn < strange(el).length && turn % (el.min || el.max ? 4 : isNumeric(el) || el.required ? 2 : 1) !== 0;
    }
    needsValue(el) {
      if (el === this.lead) return false;
      if (isTypable(el)) return this.filled.has(el) ? this.filled.get(el) !== el.value : !el.isContentEditable && (!el.value || !el.validity.valid);
      if (el.matches(LISTS)) return !this.filled.has(el);
      if (el.matches("input[type=checkbox],input[type=radio],select")) return el.required && el.validity.valueMissing;
      return false;
    }
    // plenty of apps have forms without a form tag, so the nearest box with a button that sends will do
    boxOf(el) {
      for (let node = el.parentElement; node && !node.matches("body,main,[role=main]"); node = node.parentElement) {
        const sends = [...node.querySelectorAll("button,[role=button],input[type=button]")].filter((b) => (b.form ?? null) === (el.form ?? null) && visible(b) && !risky(b) && SENDS.test(b.value || b.innerText || label(b)));
        if (sends.length) return node.querySelectorAll("input,textarea,select").length > 15 || sends.length > 2 ? null : { node, sends };
      }
      return null;
    }
    // one odd value at a time: the rest of the form gets normal ones
    followUp(all) {
      const form = this.lead.closest("form");
      if (form) {
        const inside = all.filter((e) => form.contains(e));
        for (const e of form.querySelectorAll("input[type=file][required]")) if (!e.files.length) this.attach(e, goodFile(e.accept));
        const sends = inside.filter((e) => !risky(e) && e.matches("button:not([type=button],[type=reset]),input[type=submit],input[type=image]"));
        return inside.find((e) => this.needsValue(e)) ?? sends.find((e) => !/cancel|back|close|previous/i.test(label(e))) ?? sends[0];
      }
      const box = this.boxOf(this.lead);
      if (box) return all.find((e) => box.node.contains(e) && this.needsValue(e)) ?? all.find((e) => box.sends.includes(e)) ?? null;
      for (const el of all.filter((e) => this.lead.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING).slice(0, 6)) {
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
          this.sends = true;
          this.send();
          return el;
        }
        const alone = !el && this.lead.isConnected && this.lead.matches("input") && isTypable(this.lead) && this.lead;
        this.lead = null;
        if (alone) { this.enter = alone; return alone; }
      }
      const again = this.insist;
      this.insist = null;
      if (all.includes(again)) return again;
      const doubt = all.find((el) => this.doubtful(el));
      if (doubt) return doubt;
      if ((this.spent.get(route()) ?? 0) > Math.max(5000, this.total * (route() === route(this.home) ? 0.3 : 0.12))) {
        const ways = all.filter((el) => leads(el) && !this.pages.has(route(el.href)) && !this.visits.has(this.id(el)));
        if (ways.length) return this.pick(ways);
        this.overdue = true;
      }
      const counts = new Map(all.map((el) => [el, this.count(el)])), least = Math.min(...counts.values());
      this.bored = least >= 2;
      return this.pick(all.filter((el) => counts.get(el) === least));
    }
    send() { if (this.probe) { this.probe.pressed = performance.now(); this.probe.before = new Set(lines().map((l) => l.line)); } }
    id(el) { return `${el.tagName}|${el.id}|${el.name ?? ""}|${label(el)}|${context(el)}`; }
    // "Add to cart" says little when there are twenty of them
    called(el) {
      const name = label(el), of = context(el);
      return of && (/icon$/.test(name) || every(el.localName).filter((e) => label(e) === name).length > 1) ? `"${name}" of "${of}"` : `"${name}"`;
    }
    formOf(el) { return `${route()} ${el.form ? [...el.form.elements].map((f) => f.name || f.id).join() : this.id(el)}`; }

    kind(el) { return `${el.localName} ${label(el)}`; }
    pressable(el) { return el.matches("button,[role=button],input[type=button]") && !el.matches("[aria-current],[aria-selected=true],[aria-pressed=true],[aria-checked=true],[class*=disabled i],[class*=active i]"); }
    doubtful(el) {
      const press = this.pressable(el) && this.presses.get(this.id(el));
      return press && !press.hits && press.n < 2 && !NAMELESS.test(label(el)) && this.alive.has(this.kind(el));
    }
    // one press without an answer proves little, so he comes back and compares it with its twins
    async judge(el, id, name, kind, worked) {
      const press = this.presses.get(id) ?? { n: 0, hits: 0, seen: [] };
      press.n++;
      if (worked) { press.hits++; this.alive.add(kind); }
      else { const now = digest(snapshot()); if (!press.seen.includes(now)) press.seen = [...press.seen, now].slice(-3); }
      this.presses.set(id, press);
      // "Picked" that says "Picked" again looks like nothing happened
      if (worked) this.answered.add(el);
      if (press.hits || this.answered.has(el) || NAMELESS.test(label(el))) return;
      const twins = this.alive.has(kind);
      if (twins ? press.n >= 2 : press.n >= 3 && press.seen.length >= 2 && !IDLE.test(label(el))) {
        const before = this.changes, acts = this.effects;
        await sleep(700);
        if (this.stopped || this.changes > before || this.effects > acts) { press.hits++; return; }
        this.notice({ kind: "dead", message: `${name} does nothing when clicked`, detail: twins ? "The same button works in other places on the page." : `Clicked ${press.n} times.`, key: `dead ${id}` });
      }
    }
    async settle() {
      const from = performance.now();
      await sleep(110);
      while (!this.stopped) {
        const now = performance.now();
        if (this.flying ? now - from > 1200 : now - this.changedAt > 90 || now - from > 420) break;
        await sleep(30);
      }
      if (performance.now() - from > 1200) this.flying = 0;
    }

    async act(el) {
      const helping = this.redoing ? this.redoing.helping : !!this.lead;
      const entering = this.enter === el;
      this.enter = null;
      const id = this.id(el), twins = this.repeat ? [] : candidates().filter((e) => this.id(e) === id);
      this.move = { do: "act", id, nth: Math.max(0, twins.indexOf(el)), helping, entering, sends: this.sends };
      this.sends = false;
      const herd = isTypable(el) ? null : kin(el);
      if (!helping && !entering) {
        this.visits.set(id, (this.visits.get(id) ?? 0) + 1);
        if (herd) this.crowds.set(herd, (this.crowds.get(herd) ?? 0) + 1);
      }
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const rect = box(el);
      const top = at(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!top || !(within(el, top) || within(top, el) || [...(el.labels ?? [])].some((l) => l.contains(top)))) { await sleep(30); return; }
      await this.sprite.goTo(rect);
      this.target = label(el);
      if (this.stopped || !el.isConnected) return;
      const clicking = !isTypable(el) && !el.matches("input[type=range],select");
      const from = location.href, path = place(), text = clicking ? snapshot() : "", dialogs = new Set(every(MODAL).filter(visible)), before = this.changes;
      const name = this.called(el), kind = this.kind(el), pressable = clicking && this.pressable(el), items = clicking ? this.items(el) : null;
      const acts = this.effects, scroll = scrollY, focus = document.activeElement;
      const filter = clicking || el.matches("select") ? filterOf(el, rows()) : null, page = clicking ? turner(el) : null;
      if (page) this.turning = { page, name };
      if (this.press?.el === el) await sleep(this.press.at + 560 - performance.now());
      const settled = (when) => document.dispatchEvent(new CustomEvent("bugoblin:settled", { detail: JSON.stringify({ when, id, name: this.target, size: document.body.querySelectorAll("*").length }) }));
      if (clicking) settled("before");
      if (entering) await this.pressEnter(el);
      else if (isTypable(el)) await this.type(el, helping);
      else if (el.matches("input[type=range]")) await this.slide(el);
      else if (el.matches("select")) await this.choose(el);
      else await this.click(el);
      this.sprite.hit();
      await this.settle();
      if (this.stopped) return;
      if (this.going) await this.follow(items && { items, name });
      if (el.matches(LISTS) && !this.redoing) await this.unfold(el, name);
      this.turning = null;
      if (filter || page) await this.sorted(() => filter ? filtered(filter, el) : turned(page, name), before);
      if (!clicking) return;
      settled("after");
      if (pressable) await this.judge(el, id, name, kind, this.changes > before || this.effects > acts || place() !== path || scrollY !== scroll || ![focus, el].includes(document.activeElement));
      if (place() !== path && items) await this.compare(items, name);
      if (mouseOnly(el) && this.changes > before) this.notice({ kind: "keyboard", el, message: `${name} works with the mouse, but the keyboard can't reach it`, detail: `Go through the page with the Tab key: it never stops here. A <button> would fix it.\n${el.outerHTML.slice(0, 300)}`, key: `reach ${el.localName}.${el.classList[0] ?? id}` });
      if (place() !== path) this.route = { from, text };
      const opened = every(MODAL).find((d) => !dialogs.has(d) && visible(d));
      if (opened) await this.escape(opened);
    }
    // lists take a moment to load, so what looks wrong gets a second look
    async sorted(check, before = -1) {
      if (this.changes === before || !check()) return;
      await sleep(700);
      const found = !this.stopped && check();
      if (found) this.notice({ kind: "wrong", ...found, key: `${found.key} ${route()}` });
    }
    async unfold(el, name, quiet, wanted) {
      this.filled.set(el, true);
      const options = every("[role=option]").filter((o) => visible(o) && !o.matches(SKIP)), option = options.find((o) => label(o) === wanted) ?? this.pick(options);
      if (!option) return;
      this.move ??= { do: "option", id: this.id(el), name, option: label(option) };
      if (!quiet) await this.step(`Choose "${label(option)}" in ${name}`);
      await this.click(option, true);
      await this.settle();
    }
    // what tells one product or row from the others
    items(el) {
      const home = card(el);
      if (!home || home.alike.length > 60) return null;
      const all = home.alike.map((n) => new Set(texts(n).filter((t) => t.length > 4 && /\p{L}{3}/u.test(t))));
      const own = [...all[home.alike.indexOf(home.node)]].filter((t) => all.filter((s) => s.has(t)).length === 1);
      const others = home.alike.map((n, i) => n === home.node ? [] : [...all[i]].filter((t) => all.filter((s) => s.has(t)).length === 1)).filter((o) => o.length);
      // in a cart it is the price of all of them together
      const cost = home.node.querySelector("input,select") || /[×x]\s?\d|\d\s?[×x]|\bqty\b|quantity|cantidad|^\W*[-−+]\W*$/im.test(home.node.innerText) ? [] : prices(home.node.innerText);
      return own.length && others.length ? { own, others, cost: cost.length === 1 ? cost[0] : null } : null;
    }
    async compare({ own, others, cost }, name) {
      const wrong = () => {
        const page = new Set(shown()), text = `${document.title}\n${said()}`.toLowerCase();
        if (own.some((t) => text.includes(t.toLowerCase()))) return null;
        const hits = others.filter((o) => o.some((t) => page.has(t)));
        return hits.length === 1 ? hits[0].find((t) => page.has(t)) : null;
      };
      const dearer = () => {
        const now = cost ? priced(own[0]) : [];
        return now.length && now.length < 4 && !now.some((p) => Math.abs(worth(p) - worth(cost)) < 0.005) ? now[0] : null;
      };
      if (dearer()) {
        await sleep(900);
        const now = !this.stopped && dearer();
        if (now) return this.notice({ kind: "wrong", message: `"${short(own[0], 50)}" costs ${cost} in the list and ${now} on its own page`, key: `price ${route()}` });
      }
      if (!wrong()) return;
      await sleep(400);
      const other = !this.stopped && wrong();
      if (other) this.notice({ kind: "wrong", message: `${name} opens "${short(other, 50)}" instead of "${short(own[0], 50)}"`, key: `opens ${route()}` });
    }
    async follow(expected) {
      const link = this.going;
      this.going = null;
      if (link.origin !== location.origin || link.hasAttribute("download") || FILE.test(link.pathname) || HARM.test(link.href) || LEAVE.test(`${link.href} ${label(link)}`)) return;
      const res = await this.look404(link.href);
      if (this.stopped) return;
      if (res === "missing") return this.notice({ kind: "link", message: `"${label(link)}" goes to ${link.pathname}, which does not exist` });
      this.expected = expected;
      if (res === "page") await this.visit(link.href); else this.pages.set(route(link.href), link.href);
    }
    remember() { return send({ type: "memory", memory: this.pack() }); }
    async visit(href) {
      await this.remember();
      const near = href.split("#")[0] === location.href.split("#")[0];
      if (href === location.href) location.reload(); else location.assign(href);
      await sleep(near ? 500 : 6000);
    }
    // somewhere he has seen a link to and never been
    elsewhere() { return [...this.frontier].find(([key]) => !this.pages.has(key) && !this.gone.has(key)); }
    async wander() {
      // nothing left to press here, an empty error page for example
      const stranded = this.idle > 3 && (this.plays.get("stranded") ?? 0) < 3;
      const next = this.elsewhere();
      const href = next?.[1] ?? (stranded || route() !== route(this.home) ? this.home : null);
      if (!href) return false;
      const entries = window.navigation?.entries() ?? [], now = window.navigation?.currentEntry?.index ?? 0;
      const behind = entries.findLastIndex((e, i) => i < now && e.sameDocument && route(e.url) !== route());
      if (!next && behind >= 0 && !stranded) {
        // a reload would throw away everything he did here
        this.move = { do: "back", by: now - behind };
        await this.step(now - behind > 1 ? `Press Back ${now - behind} times` : "Press Back");
        history.go(behind - now);
        await sleep(400);
        return true;
      }
      if (next) this.gone.add(next[0]);
      else if (stranded) this.plays.set("stranded", (this.plays.get("stranded") ?? 0) + 1);
      if (new URL(href).pathname !== location.pathname && await this.look404(href) !== "page") return !this.stopped;
      this.move = { do: "open", to: href };
      await this.step(`Open ${href.replace(location.origin, "")}`);
      await this.visit(href);
      return true;
    }
    // plenty of forms ignore a second press for half a second
    rest() { return sleep(this.press ? Math.max(0, this.press.at + 650 - performance.now()) : 0); }
    async walk(el) {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      await this.sprite.goTo(box(el));
      this.target = label(el);
      this.sprite.hit();
    }
    key(el, key, keyCode) {
      const init = { key, code: key, keyCode, which: keyCode, bubbles: true, cancelable: true, composed: true };
      const free = el.dispatchEvent(new KeyboardEvent("keydown", init));
      if (key === "Enter" && free) el.dispatchEvent(new KeyboardEvent("keypress", init));
      el.dispatchEvent(new KeyboardEvent("keyup", init));
      return free;
    }
    async pressEnter(el) {
      await this.step(`Press Enter in "${label(el)}"`);
      this.pressing(el);
      this.send();
      if (this.key(el, "Enter", 13) && el.form && el.isConnected) el.form.requestSubmit();
    }
    async escape(dialog) {
      const name = label(dialog.querySelector("h1,h2,h3,[role=heading]") ?? dialog);
      if (this.played.has(`escape ${name}`)) return;
      this.played.add(`escape ${name}`);
      await sleep(150);
      await this.step("Press Escape");
      this.key(dialog.contains(document.activeElement) ? document.activeElement : dialog, "Escape", 27);
      await sleep(700);
      if (!this.stopped && dialog.isConnected && visible(dialog)) this.notice({ kind: "keyboard", message: `The dialog "${name}" does not close with Escape`, key: `escape ${name}` });
    }
    attach(el, file) {
      const data = new DataTransfer();
      data.items.add(file);
      el.files = data.files;
      for (const type of ["input", "change"]) el.dispatchEvent(new Event(type, { bubbles: true }));
    }
    // normal values everywhere, so the only odd thing is what he breaks
    fillAround(el, lead, fields = el.form ? [...el.form.elements] : lead?.isConnected ? [lead] : []) {
      for (const f of fields) {
        if (f.type === "file" && f.required && !f.matches("[disabled]")) this.attach(f, goodFile(f.accept));
        if (f.matches(SKIP) || !visible(f)) continue;
        if (isTypable(f)) {
          this.write(f, this.usual(f));
          // many pages only read a field once he leaves it
          if (f.form) this.blur(f);
        }
        else if (f.matches("input[type=checkbox],input[type=radio]") && f.required && f.validity.valueMissing) f.click();
        else if (f.matches("select") && f.required && !f.value) {
          f.value = [...f.options].find((o) => o.value && !o.disabled)?.value ?? "";
          for (const type of ["input", "change"]) f.dispatchEvent(new Event(type, { bubbles: true }));
        }
      }
      this.typed(null);
    }
    pressing(el) {
      document.dispatchEvent(new CustomEvent("bugoblin:pressing"));
      const fields = el.form ? [...el.form.elements].filter((f) => isTypable(f) && f.type !== "password" && f.value && visible(f)) : [];
      this.press = { el, id: this.id(el), at: performance.now(), lead: this.typedInto, fields };
    }
    justPressed() { return this.press && performance.now() - this.press.at < 400; }
    asked({ method, url, address }) {
      if (this.sabotage?.url === url && this.sabotage.method === method) this.retried = true;
      if (this.justPressed()) this.askers.set(this.press.id, { method, url, el: this.press.el, lead: this.press.lead });
      const { typedInto: el, wrote } = this;
      if (method === "GET" && el && !el.form?.contains(this.press?.el) && wrote?.trim() && address.includes(wrote)) this.searchers.set(this.id(el), { url, el });
    }
    // an error in the console is no harm if the page told the visitor about it
    async unhandled(bug) {
      const { calmly } = this, told = () => calmly && shown().some((l) => !calmly.has(still(l)) && (regrets(l) || complains(l)));
      for (let i = 0; i < 6; i++) { if (told()) return; await sleep(100); }
      if (!told()) this.bug(bug);
    }
    lost(press, why) {
      if (press && /\b(reset|clear|limpiar|vaciar|restablecer)\b/i.test(label(press.el))) return;
      const gone = press?.fields.filter((f) => f.isConnected && visible(f) && !f.value) ?? [];
      if (gone.length && gone.length === press.fields.length) this.notice({ kind: "lost", message: `"${label(gone[0])}" was emptied after ${why}`, key: `lost ${label(gone[0])}` });
    }
    // the day a page fills in by itself is one it likes, and some only take days gone by
    usual(el) {
      if (!dated(el)) return sane(el);
      const id = this.id(el), day = this.given.get(id) ?? el.value;
      if (this.past.has(id)) return sane(el, true);
      return /\d/.test(day) && !(el.min && day < el.min) && !(el.max && day > el.max) ? day : sane(el);
    }
    write(el, value) {
      if (!this.first.has(el)) this.first.set(el, el.value);
      if (dated(el) && !this.given.has(this.id(el))) this.given.set(this.id(el), el.value);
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
      if (helping) value = this.usual(el);
      else {
        const list = strange(el), turn = this.turns.get(this.id(el)) ?? 0;
        this.turns.set(this.id(el), turn + 1);
        value = list[turn % list.length];
      }
      if (el.maxLength > 0) value = value.slice(0, el.maxLength);
      const again = this.redoing, name = label(el), fresh = again ? again.fresh : !helping && !this.tamed.has(this.formOf(el));
      if (again) value = again.value;
      else if (fresh) {
        // the first time he fills it in like anyone would, to get to what comes after
        this.tamed.add(this.formOf(el));
        this.turns.set(this.id(el), 0);
        value = this.usual(el);
      }
      if (this.move) Object.assign(this.move, { value, fresh });
      await this.step(!value ? `Leave "${name}" empty` : !value.trim() ? `Type only spaces into "${name}"` :
        `Type "${short(value, 60)}"${value.length > 60 ? ` (${value.length} characters)` : ""} into "${name}"`);
      el.focus({ preventScroll: true });
      if (!helping) { this.typedInto = el; this.wrote = value; }
      const near = el.form ? [...el.form.elements].filter((f) => f !== el && isTypable(f)).map((f) => [f, f.value]) : [];
      this.write(el, value);
      if (el.form) this.blur(el);
      if ((helping || fresh) && el.form && !isNumeric(el) && value) await this.lands(el, value, name, near);
      if (helping) { this.filled.set(el, el.value); return; }
      this.lead = el;
      this.helped = 0;
      this.filled.set(el, this.usual(el));
      // a page that corrects the value on the spot is doing its job
      const kept = !el.isContentEditable && el.value === value;
      this.typed(!kept ? null : { value, name, rule: brokenRule(el), numeric: isNumeric(el), signed: el.min !== "" && Number(el.min) < 0, names: [el.name, el.id, name] });
    }
    blur(el) {
      let left = false;
      el.addEventListener("focusout", () => { left = true; }, { once: true });
      el.blur();
      // a window in the background changes the focus without saying so
      if (!left) for (const type of ["blur", "focusout"]) el.dispatchEvent(new FocusEvent(type, { bubbles: type === "focusout", composed: true }));
    }
    async lands(el, value, name, near) {
      await sleep(40);
      if (!el.isConnected || el.value) return;
      const thief = near.find(([f, old]) => f.isConnected && f.value !== old && f.value === value)?.[0];
      if (thief) return this.notice({ kind: "field", message: `What you type in "${name}" ends up in "${label(thief)}"`, key: `lands ${name}` });
      this.write(el, value);
      await sleep(80);
      if (el.isConnected && !el.value && !this.stopped) this.notice({ kind: "field", message: `"${name}" stays empty when you type in it`, key: `lands ${name}` });
    }
    typed(probe) {
      if (probe?.rule) probe.key ??= limitKey(probe.name, probe.rule);
      this.probe = probe;
      document.dispatchEvent(new CustomEvent("bugoblin:typed", { detail: JSON.stringify(this.probe?.rule ? this.probe : null) }));
    }
    async slide(el) {
      let value = (this.visits.get(this.id(el)) ?? 0) % 2 ? el.max || "100" : el.min || "0";
      if (this.redoing) value = this.redoing.value;
      if (this.move) this.move.value = value;
      await this.step(`Drag "${label(el)}" to ${value}`);
      this.write(el, value);
    }
    async choose(el) {
      const able = [...el.options].filter((o) => !o.disabled && (o.value || !el.required)), tries = (o) => this.visits.get(`${this.id(el)} > ${o.text}`) ?? 0;
      const least = Math.min(...able.map((o) => tries(o) + (o.selected ? 0.5 : 0)));
      const option = [...el.options].find((o) => o.text === this.redoing?.option) ?? this.pick(able.filter((o) => tries(o) + (o.selected ? 0.5 : 0) === least));
      if (!option) return;
      this.visits.set(`${this.id(el)} > ${option.text}`, tries(option) + 1);
      if (this.move) this.move.option = option.text;
      await this.step(`Choose "${short(option.text)}" in "${label(el)}"`);
      const from = el.selectedOptions[0]?.text, changes = this.changes, effects = this.effects;
      el.value = option.value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      await this.settle();
      if (this.stopped || !el.isConnected) return;
      if (el.value !== option.value) {
        if (this.changes === changes && this.effects === effects) this.notice({ kind: "field", message: `"${label(el)}" goes back to "${short(from)}" after choosing "${short(option.text)}"`, detail: "Nothing else on the page changed.", key: `choice ${label(el)}` });
        return;
      }
      const mess = order(option.text);
      if (mess) this.notice({ kind: "wrong", message: `Sorted by "${short(option.text)}", but ${mess}`, key: `order ${label(el)}` });
    }
    async click(el, quiet) {
      const twice = !quiet && el.matches("button,[role=button],input[type=submit]") && (this.redoing ? this.redoing.twice : !this.probe?.rule && this.random() < 0.4);
      if (this.move && !quiet) this.move.twice = twice;
      if (!quiet) await this.step(`${twice ? "Double-click" : "Click"} ${this.called(el)}`);
      this.pressing(el);
      const fire = (...types) => {
        for (const type of types) el.dispatchEvent(new (type.startsWith("p") ? PointerEvent : MouseEvent)(type, { bubbles: !/enter$/.test(type), cancelable: true, composed: true }));
      };
      fire("pointerover", "pointerenter", "mouseover", "mouseenter", "mousemove");
      for (let i = 0; i < (twice ? 2 : 1); i++) {
        if (!el.isConnected || el.disabled || (i && !visible(el))) break;
        fire("pointerdown", "mousedown", "pointerup", "mouseup");
        el.click();
        if (twice && !i) await sleep(60);
      }
      if (twice && el.isConnected && !el.disabled) fire("dblclick");
    }
    // stays still until the picture is taken, or it would show what he did next
    shot() { return Promise.race([Promise.all(this.pending), sleep(900)]); }
    notice({ el, ...bug }) {
      if (this.noticed.has(bug.message)) return;
      this.noticed.add(bug.message);
      if (el?.isConnected) this.sprite.mark(box(el));
      this.bug(bug);
    }
    // the server said no: fine, as long as the page tells the user
    async refused({ method, url, status }) {
      this.denied++;
      const before = this.changes, press = this.press, id = `${method} ${url} ${press?.id}`;
      await sleep(550);
      // showing the same error twice changes nothing, so one answer is enough
      if (this.changes !== before) this.vocal.add(id);
      else if (!this.stopped && !this.vocal.has(id) && !shown().some(regrets)) {
        this.bug({ kind: "silent", message: `${method} ${url} returned ${status} and nothing changed on the page`, key: `${method} ${url}` });
      }
      if (!this.stopped) this.lost(press, `${method} ${url} returned ${status}`);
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
    // no cookies, so a link can't act on the user's session
    async look404(href) {
      for (const method of ["HEAD", "GET"]) {
        const res = await fetch(href, { method, credentials: "omit", signal: AbortSignal.timeout(3000) }).catch(() => null);
        if (res && (method === "GET" || res.status < 400)) {
          if (res.status === 404 || res.status === 410) return "missing";
          if (!isHere(res.url)) return "away";
          return /html/.test(res.headers.get("content-type") ?? "html") ? "page" : "file";
        }
      }
      // a redirect to some other site ends here
      return "away";
    }
    async reachable(path) {
      if (this.played.has(`reach ${route()}`)) return;
      this.played.add(`reach ${route()}`);
      if (await this.look404(path) === "missing" && !this.stopped) this.notice({ kind: "link", message: `The page moves to ${path}, but reloading it there gives a 404` });
    }
    async checkLinks() {
      const links = every("a[href]").filter((a) => {
        const key = route(a.href);
        if (a.matches(SKIP) || a.origin !== location.origin || HARM.test(a.href) || LEAVE.test(`${a.href} ${label(a)}`) || this.frontier.has(key) || key === route()) return false;
        return this.frontier.set(key, a.href);
      }).slice(0, 20);
      for (const link of links) {
        if (this.stopped) return;
        const { href, pathname } = link, name = label(link), found = pathname === location.pathname ? "page" : await this.look404(href);
        if (found !== "page" || FILE.test(pathname)) this.gone.add(route(href));
        if (found === "missing" && !this.stopped) this.notice({ kind: "link", message: `"${name}" goes to ${pathname}, which does not exist` });
      }
    }
    read() {
      const all = lines(), probe = this.probe;
      for (const { owner, line } of all) {
        if (line.includes("goblin49") && visible(owner)) {
          this.notice({ kind: "injection", message: "Typed template code was run by the page", detail: "He typed goblin{{7*7}} and the page shows goblin49" });
        }
        if (SQL.test(line) && visible(owner)) this.notice({ kind: "sql", message: "The page shows a database error", detail: line });
        const junk = garbage(line);
        if (junk && visible(owner)) this.notice({ kind: "text", message: `The page shows ${junk}`, detail: `In the text: ${line}`, key: `${junk} ${owner.tagName} ${owner.id || owner.className}` });
      }
      if (!probe?.pressed || !probe.numeric || performance.now() - probe.pressed > 1800) return;
      const fresh = all.filter((l) => !probe.before.has(l.line) && !complains(l.line) && !l.owner.closest("[role=alert]") && visible(l.owner));
      if (probe.rule) {
        const shown = fresh.find((l) => mentions(l.line, probe.value) || addsUp([...probe.before], l.line, probe.value));
        if (shown) this.notice({ kind: "limit", message: `"${probe.name}" ${probe.rule}, but the page took ${probe.value}`, detail: `The page now shows: ${shown.line}`, key: probe.key });
      }
      if (probe.value.startsWith("-") && !probe.signed) {
        const owed = fresh.find((l) => negativeMoney(l.line));
        if (owed) this.notice({ kind: "limit", message: `Typing ${probe.value} into "${probe.name}" gives a negative amount: ${negativeMoney(owed.line)}`, detail: `The page now shows: ${owed.line}`, key: `negative ${probe.name}` });
      }
    }
    isLocked() {
      const root = document.scrollingElement;
      return root.scrollHeight > innerHeight + 60 && [document.documentElement, document.body].some((el) => getComputedStyle(el).overflowY === "hidden");
    }
    // a dialog that closed and left the page unable to scroll
    unlocked() {
      const covered = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      let over = every("dialog[open],[role=dialog],[role=alertdialog]").some(visible);
      for (let el = covered; el && !over; el = el.parentElement) over = getComputedStyle(el).position === "fixed";
      const locked = !this.locked && !over && this.isLocked();
      if (locked && this.wasLocked) this.notice({ kind: "stuck", message: "The page can't be scrolled any more", detail: "overflow: hidden was left on the page" });
      this.wasLocked = locked;
    }
    stash() {
      for (const [name, store] of [["localStorage", localStorage], ["sessionStorage", sessionStorage]]) {
        for (const [key, value] of Object.entries(store)) {
          if (value.includes(PASSWORD)) this.notice({ kind: "secret", message: `The password is saved as plain text in ${name}, under "${short(key)}"` });
        }
      }
      if (document.cookie.includes(PASSWORD) || document.cookie.includes(encodeURIComponent(PASSWORD))) this.notice({ kind: "secret", message: "The password is saved as plain text in a cookie" });
    }
    survey() {
      const phase = this.phase;
      this.phase ??= "survey";
      let found;
      this.own(() => { found = [...heavy(), ...samePicture(), ...total(), ...sums()]; for (const bug of scan(this.scanned)) this.bug({ ...bug, key: `${bug.key} ${route()}`, bare: true }); });
      for (const bug of found) {
        if (this.scanned.has(bug.key)) continue;
        this.scanned.add(bug.key);
        this.bug({ ...bug, bare: bug.kind === "heavy" });
      }
      this.phase = phase;
      this.pending.add(this.sorted(counted));
    }
    // an address nobody links to: it may say no, it may not fall apart
    shape(form) { return [...form.elements].map((f) => f.name).filter(Boolean).join(); }
    // the proof that the page took something it should not, or nothing if it said no
    verdict(news, { values, form }, left) {
      const shows = (l) => values.every((v) => v.length > 1 && l.includes(/^\d{4}-/.test(v) ? v.slice(0, 4) : v));
      const cheer = news.find((l) => praises(l));
      if (cheer) return `The page says: ${cheer}`;
      if (news.some((l) => objects(l) || regrets(l))) return null;
      const line = news.find(shows) ?? (shows(news.join(" ")) && news.join(" "));
      if (line) return `The page now shows: ${short(line, 200)}`;
      return left ? `It went on to ${location.pathname}` : null;
    }
    // a form that loads a new page is judged there
    async judged(status) {
      const { form, where, kind, message, detail, key, bugs = [{ kind, message, key }] } = this.claim, claim = this.claim;
      this.claim = null;
      if (status >= 400) return;
      await sleep(300);
      const again = every("form").some((f) => visible(f) && this.shape(f) === form);
      const proof = !this.stopped && this.verdict(shown(), claim, !again);
      if (proof) for (const bug of bugs) this.notice({ ...bug, detail: [detail, `Sent with ${where}. ${proof}`].filter(Boolean).join("\n") });
    }
    async endure() {
      const { what, back } = this.detour, from = performance.now();
      const waiting = () => shown().find((l) => waits(l)), empty = () => !said() && !every("img,svg,canvas,input,button").some(visible);
      await sleep(500);
      while (!this.stopped && (waiting() || empty() || this.flying) && performance.now() - from < 3000) await sleep(100);
      if (this.stopped) return;
      this.inspect();
      if (empty()) this.notice({ kind: "blank", message: `The page is blank with ${what} in the address`, key: `blank ${route()}` });
      else if (waiting()) this.notice({ kind: "stuck", message: `With ${what} in the address, the page stays on "${short(waiting())}"`, key: `address ${route()}` });
      await sleep(80);
      this.detour = null;
      await this.visit(back);
    }
    tools() {
      const vite = document.querySelector("vite-error-overlay");
      if (vite) {
        this.notice({ kind: "exception", message: short(vite.shadowRoot?.querySelector(".message-body")?.textContent ?? "Vite could not build the page", 250), detail: vite.shadowRoot?.querySelector(".stack")?.textContent ?? "" });
        vite.remove();
      }
      document.querySelector("#webpack-dev-server-client-overlay")?.remove();
      const next = document.querySelector("nextjs-portal");
      if (next && next.style.display !== "none") { this.hidden = next; next.style.display = "none"; }
    }
    arrive() {
      const here = route(), now = performance.now();
      this.spent.set(here, (this.spent.get(here) ?? 0) + now - (this.tickedAt ?? now));
      this.tickedAt = now;
      this.watch();
      this.tools();
      // the button that turns the lights off gives him a new page to read
      const dark = isDark();
      if (here === this.here && this.dark !== undefined && dark !== this.dark) this.pending.add(sleep(400).then(() => { if (!this.stopped) this.survey(); }));
      this.dark = dark;
      if (here === this.here) {
        if (this.fresh && performance.now() - this.arrivedAt > 500) { this.fresh = false; this.pending.add(this.checkLinks()); this.survey(); }
        return;
      }
      this.fresh = !!this.here;
      this.here = here;
      this.arrivedAt = performance.now();
      if (!this.pages.has(here)) this.pages.set(here, location.href);
    }
    async blank() {
      const empty = () => !said() && !every("img,svg,canvas,video,iframe,input,button").some(visible);
      if (!this.wordy || !empty()) return;
      await sleep(700);
      if (this.stopped || !empty()) return;
      this.notice({ kind: "blank", message: `The page went blank after "${this.target}"`, key: `blank ${this.target}` });
      await sleep(300);
      location.assign(location.href.split("#")[0]);
      await sleep(3000);
    }
    async tryPhone() {
      await this.step("Open the page on a phone, 360 px wide");
      // two copies of the page at once, so a slow moment says nothing
      this.busy.push([performance.now(), Infinity]);
      this.phase = "phone";
      const from = performance.now();
      const others = this.repeat ? [] : [...this.pages].filter(([key]) => key !== route() && !this.gone.has(key)).map(([, href]) => href);
      for (const href of [location.href, ...others].slice(0, 4)) {
        if (href !== location.href && performance.now() - from > 5000) break;
        const doc = await this.sprite.phone(href);
        if (this.stopped || !doc) break;
        await sleep(600);
        for (const bug of phone(doc)) this.bug({ ...bug, detail: [bug.detail, `Seen on ${href.replace(location.origin, "")}`].filter(Boolean).join("\n"), seenOn: href });
        await sleep(400);
      }
      this.sprite.putPhoneAway();
      this.phase = undefined;
    }
    async tryLooks() {
      await this.step("Look at the page in dark mode, at 200% zoom, with big letters and with very long names");
      this.busy.push([performance.now(), Infinity]);
      this.phase = "looks";
      const from = performance.now();
      const others = this.repeat ? [] : [...this.pages].filter(([key]) => key !== route() && !this.gone.has(key)).map(([, href]) => href);
      for (const href of [location.href, ...others].slice(0, 3)) {
        if (href !== location.href && performance.now() - from > 5000) break;
        const doc = await this.sprite.tab(href);
        if (this.stopped || !doc) break;
        await sleep(350);
        for (const bug of await views(doc, this.sprite.frame)) this.bug({ ...bug, detail: `${bug.detail}\nSeen on ${href.replace(location.origin, "")}`, seenOn: href });
        if (this.stopped) break;
      }
      this.sprite.putPhoneAway();
      this.phase = undefined;
    }
    async nextTrick() {
      // forms in a dialog are gone once he sends them, so these can't wait
      for (const trick of globalThis.BugoblinTricks.slice(0, 4)) {
        const target = trick.pick(this);
        if (!target) continue;
        this.typed(null);
        this.plays.set(trick.name, (this.plays.get(trick.name) ?? 0) + 1);
        this.move = this.noted(trick, target);
        await trick.play(this, target);
        this.move = null;
        return true;
      }
      if (this.lead || this.enter) return false;
      const count = (trick) => this.plays.get(trick.name) ?? 0;
      // a server that fails breaks most pages and bad values come right after, so those two come up twice as often
      const turn = (trick) => count(trick) * (/^(error|single)$/.test(trick.name) ? 0.5 : 1);
      for (const trick of globalThis.BugoblinTricks.slice(4).sort((a, b) => turn(a) - turn(b))) {
        const target = trick.pick(this);
        if (!target || (this.calm < 2 && target !== this.route && !/^(address|coupon)$/.test(trick.name))) continue;
        this.calm = 0;
        this.plays.set(trick.name, count(trick) + 1);
        this.typed(null);
        this.move = this.noted(trick, target);
        await trick.play(this, target);
        this.move = null;
        document.dispatchEvent(new CustomEvent("bugoblin:arm", { detail: '{"mode":"release"}' }));
        return true;
      }
      this.calm++;
      return false;
    }
    // enough to find the same target again
    noted(trick, { key, id, el, what, href, turn, late }) {
      const { method, url } = this.askers.get(id) ?? this.searchers.get(id) ?? {};
      return { do: "trick", name: trick.name, key, id: el ? this.id(el) : id, what, to: href, turn, late, method, url };
    }
    async seek({ id, nth = 0 }) {
      const loose = (i) => i.replace(/\d+/g, "#"), bare = (i) => loose(i).split("|").slice(0, 4).join("|");
      for (let i = 0; i < 18 && !this.stopped; i++) {
        const all = candidates(), exact = all.filter((e) => this.id(e) === id);
        const el = exact[nth] ?? exact[0] ?? all.find((e) => loose(this.id(e)) === loose(id)) ?? (i > 8 && all.find((e) => bare(this.id(e)) === bare(id)));
        if (el) return el;
        await sleep(150);
      }
      return null;
    }
    async redo(move) {
      if (move.do === "back") { await this.step("Press Back"); history.go(-move.by); return sleep(500); }
      if (move.do === "open") { await this.step(`Open ${move.to.replace(location.origin, "")}`); return this.visit(move.to); }
      this.missing = null;
      if (move.do === "trick") {
        const trick = globalThis.BugoblinTricks.find((t) => t.name === move.name);
        let target = null;
        for (const from = performance.now(); !target && !this.stopped && performance.now() - from < 2500;) { target = await trick.recall(this, move); if (!target) await sleep(200); }
        if (!target) { this.missing = move.id?.split("|")[3] ?? "the form"; return; }
        this.typed(null);
        await trick.play(this, target);
        document.dispatchEvent(new CustomEvent("bugoblin:arm", { detail: '{"mode":"release"}' }));
        return;
      }
      if (this.safe) await this.giveBack();
      const el = await this.seek(move);
      if (el && move.do === "option") return this.unfold(el, move.name, false, move.option);
      if (!el) { this.missing = move.id.split("|")[3]; return; }
      this.redoing = move;
      if (move.sends) { this.lead = null; this.send(); }
      if (move.entering) this.enter = el;
      await this.act(el);
      this.redoing = null;
    }
    // goes through the same moves and stops as soon as the bug shows up
    async replay() {
      const { moves, phase } = this.repeat;
      while (this.cursor < moves.length && !this.stopped && performance.now() < this.end) {
        // it goes up first, because a move can take him to another page
        await this.redo(moves[this.cursor++]);
        await sleep(300);
        while (this.leaving && performance.now() - this.leaving < 4000 && !this.stopped) await sleep(100);
        this.leaving = 0;
        this.arrive();
        if (this.detour) await this.endure();
        await this.blank();
        this.inspect();
      }
      if (this.stopped) return;
      await sleep(900);
      this.survey();
      if (phase === "phone") await this.tryPhone();
      if (phase === "looks") await this.tryLooks();
      if (phase === "narrow") { await send({ type: "squeeze" }); this.inspect(); }
      await sleep(900);
      await Promise.all(this.pending);
      this.stop("finished");
    }
    async caught() {
      if (this.seen) return;
      this.seen = true;
      this.sprite.celebrate("Still broken!");
      await sleep(1400);
      this.stop("finished");
    }
    // his own checks also take time, and that is not the page's fault
    own(work) {
      const from = performance.now();
      work();
      this.busy = [...this.busy, [from, performance.now()]].slice(-20);
    }
    inspect() { this.own(() => this.look()); }
    look() {
      this.read();
      this.stash();
      this.unlocked();
      if (every('img[src="bugoblin-xss"]').length) {
        this.notice({ kind: "injection", message: this.detour ? `Text from the address of ${location.pathname} was inserted into the page as HTML` : "Typed text was inserted into the page as HTML", detail: `Payload: ${XSS}` });
      }
      const wide = overflowing();
      if (wide) this.notice({ kind: "layout", message: `${wide} is wider than the screen`, key: `wide ${wide}` });
    }
    async loop() {
      for (const img of document.images) {
        if (img.complete && !img.naturalWidth && img.currentSrc) this.bug({ kind: "resource", message: `img failed to load: ${img.currentSrc}` });
      }
      const visit = performance.getEntriesByType("navigation")[0];
      if (visit?.responseStatus >= 400 && !/^(400|409|413|422|429)$/.test(visit.responseStatus)) this.bug({ kind: "http", message: `Opening ${location.pathname} returned ${visit.responseStatus}`, key: `open ${location.pathname}` });
      if (this.safe) await this.giveBack();
      this.arrive();
      if (this.coupon) await globalThis.BugoblinShop.coupon.arrive(this);
      await globalThis.BugoblinJobs.resume(this, visit?.responseStatus);
      if (this.claim) await this.judged(visit?.responseStatus);
      if (this.kept) await globalThis.BugoblinForms.saved.arrive(this, visit?.responseStatus);
      if (this.sought) { await sleep(300); search.arrive(this); }
      if (this.turning) {
        const { page, name } = this.turning;
        this.turning = null;
        await this.sorted(() => turned(page, name));
      }
      if (this.detour) await this.endure();
      if (this.expected) {
        const { items, name } = this.expected;
        this.expected = null;
        await this.compare(items, name);
      }
      this.pending.add(this.checkLinks());
      this.inspect();
      this.survey();
      await sleep(this.repeat?.kind === "heavy" ? 900 : 60);
      if (this.jumps > 0.25) this.notice({ kind: "heavy", bare: true, message: "The page jumps around while it loads", detail: `Layout shift score: ${this.jumps.toFixed(2)}. Under 0.1 is good.\nGive images and late content a fixed size.` });
      if (this.repeat) return this.replay();
      while (!this.stopped && performance.now() < this.end) {
        this.arrive();
        if (!await this.nextTrick()) {
          const el = this.next();
          const age = performance.now() - this.arrivedAt;
          // a slow page has nothing to press until it is done loading
          if (!el && (age < 2000 || (age < 6000 && (this.flying || performance.now() - this.changedAt < 700)))) { await sleep(200); continue; }
          this.idle = el ? 0 : this.idle + 1;
          const enough = !this.lead && !this.insist && (this.bored || (this.overdue && this.elsewhere()));
          this.overdue = false;
          if ((enough || this.idle > 3) && await this.wander()) continue;
          if (el) await this.act(el); else await sleep(200);
        }
        if (this.safe) await this.giveBack();
        if (this.detour) await this.endure();
        await this.blank();
        this.inspect();
      }
      if (this.stopped) return;
      this.survey();
      await this.tryPhone();
      if (this.stopped) return;
      await this.tryLooks();
      if (this.stopped) return;
      await this.step("Shrink the window to 500 px wide");
      await send({ type: "squeeze" });
      this.phase = "narrow";
      this.inspect();
      await Promise.all(this.pending);
      this.stop("finished");
    }
    stop(reason) {
      if (this.stopped) return;
      this.stopped = true;
      clearInterval(this.clock);
      this.observer.disconnect();
      this.shifts.disconnect();
      this.watcher.disconnect();
      this.abort.abort();
      this.sprite.remove();
      if (this.hidden) this.hidden.style.display = "";
      document.dispatchEvent(new CustomEvent("bugoblin:stop"));
      active = null;
      if (reason) send({ type: "end", reason, missing: this.missing });
    }
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "go" && !active) { active = new Run(msg);
      // whatever goes wrong with him, the bugs he found still get their report
      active.loop().catch((e) => { console.warn("Bugoblin tripped over", e); active?.stop("finished"); });
    }
    if (msg.type === "stop") active?.stop();
  });
})();
