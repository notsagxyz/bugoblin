// each trick says what it can be played on right now, and plays it once per target
globalThis.BugoblinTricks ??= (() => {
  const { SKIP, sleep, short, label, visible, box, all: every, candidates, lines, shown, still, snapshot, route } = globalThis.BugoblinDom;
  const { complains, praises, regrets, waits, files, fits, strangeAddresses } = globalThis.BugoblinProbes;
  const { clash, saved, odd, single, tabs } = globalThis.BugoblinForms;
  const { cart, coupon, comma } = globalThis.BugoblinShop;
  const { search } = globalThis.BugoblinLists;
  const { edit, save, whole, drop, door, minus } = globalThis.BugoblinJobs;

  const arm = (detail) => document.dispatchEvent(new CustomEvent("bugoblin:arm", { detail: JSON.stringify(detail) }));
  // the same button may say something else by now
  const left = (run) => run.end - performance.now();
  const first = (run, targets, name) => {
    const all = targets.size ? candidates() : [];
    for (const [id, { el: known }] of targets) {
      if (run.played.has(`${name} ${id}`)) continue;
      const el = all.includes(known) ? known : all.find((e) => run.id(e) === id);
      if (el) return { el, id };
    }
    return null;
  };

  const back = {
    name: "back",
    recall: (run) => run.route,
    pick(run) {
      const way = run.route && `back ${route(run.route.from)} ${route()}`;
      if (!way || run.played.has(way) || (run.plays.get("back") ?? 0) > 5) return run.route = null;
      return run.route;
    },
    async play(run, { from, text }) {
      run.route = null;
      run.played.add(`back ${route(from)} ${route()}`);
      // a double click leaves the same address twice
      const entries = window.navigation?.entries() ?? [];
      let steps = 1;
      const current = window.navigation?.currentEntry.index;
      while (entries[current - steps]?.url === location.href) steps++;
      const entry = entries[current - steps];
      run.pending.add(run.reachable(location.pathname));
      if (!entry?.sameDocument || entry.url !== from) return;
      await sleep(450);
      // only what the new page took away can tell if the old one is back
      const here = snapshot(), left = new Set(here.split("\n")), gone = text.split("\n").filter((l) => l && !left.has(l));
      if (!gone.length) return;
      await run.step(steps > 1 ? `Press Back ${steps} times` : "Press Back");
      history.go(-steps);
      await sleep(850);
      const now = new Set(snapshot().split("\n"));
      if (location.href === from && !gone.some((l) => now.has(l))) {
        // what is missing may never have belonged to that address, so he looks at how it starts out
        const doc = await run.sprite.tab(from);
        if (doc) await sleep(400);
        const fresh = doc && new Set(lines(doc).filter((l) => visible(l.owner)).map((l) => still(l.line)));
        run.sprite.putPhoneAway();
        if (run.stopped || (fresh && !gone.some((l) => fresh.has(l)))) return;
        run.notice({ kind: "history", message: `Back returns to ${from.replace(location.origin, "")}, but the page does not change`, key: `back ${route(from)}` });
      }
    }
  };

  const failing = (mode) => ({
    name: mode,
    async recall(run, { id, method, url }) {
      const el = await run.seek({ id });
      if (!el) return null;
      if (!run.askers.has(run.id(el))) run.askers.set(run.id(el), { method, url, el });
      return { el, id: run.id(el) };
    },
    // twenty links that load the same list only need to fail once
    pick(run) {
      // without a login there is no session to lose
      if (mode === "expired" && (!run.member || left(run) > run.total * 0.5 || left(run) < 5000 || (run.plays.get(mode) ?? 0) > 1)) return null;
      const able = [...run.askers].filter(([, a]) => !run.failing.has(`${a.method} ${a.url}`) && (a.method !== "GET" || (mode === "error" && !run.played.has(`${mode} GET ${a.url}`))));
      return first(run, new Map(able.sort(([, a], [, b]) => (a.method === "GET") - (b.method === "GET"))), mode);
    },
    async play(run, { el, id }) {
      run.played.add(`${mode} ${id}`);
      const asker = run.askers.get(id);
      if (asker.method === "GET") run.played.add(`${mode} GET ${asker.url}`);
      const { lead } = run.askers.get(id);
      run.fillAround(el, lead);
      await run.walk(el);
      await run.rest();
      if (run.stopped || !el.isConnected || el.disabled) return;
      const before = new Set(shown().map(still)), marks = new Map(lines().map((l) => [l.owner, l.owner.firstChild])), spoken = run.spoken, flags = document.querySelectorAll("[aria-invalid=true]").length;
      const button = label(el), answered = `${mode === "expired" ? "expired " : ""}`;
      run.calmly = before;
      run.sabotage = null;
      run.retried = false;
      run.crashed = false;
      if (mode === "expired" && !run.guard()) return;
      await run.step(`${{ offline: "Cut the connection", error: "Make the server fail", expired: "End the session" }[mode]} and click "${label(el)}"`);
      arm({ mode, ms: 500 });
      await run.click(el, true);
      // the same words written again count as an answer too
      const fresh = new Set(), look = () => {
        for (const { owner, line } of lines()) if (visible(owner) && (!before.has(still(line)) || (marks.has(owner) && marks.get(owner) !== owner.firstChild))) fresh.add(line);
      };
      // some messages are gone in a blink
      for (let i = 0; i < 10; i++) { await sleep(100); look(); }
      const hit = run.sabotage, press = run.press;
      // some buttons sleep for a moment after each press, so nothing sent deserves one more try
      if (!hit && !run.played.has(`${mode} again ${id}`)) { run.played.add(`${mode} again ${id}`); run.played.delete(`${mode} ${id}`); }
      if (!hit || run.retried || run.stopped) return;
      const name = `${hit.method} ${hit.url}`, when = mode === "expired" ? `When the session runs out and ${name} answers 401` : `When ${name} fails`;
      // failing in the same way for another reason is one bug, not two
      const notice = (bug) => {
        const known = `${bug.kind} ${name}`;
        if (mode === "expired" && run.faults.has(known)) return;
        run.faults.add(known);
        run.notice(mode === "expired" ? { ...bug, key: `expired ${bug.key}` } : bug);
      };
      const busy = () => el.isConnected && (el.disabled || el.getAttribute("aria-busy") === "true") ? `"${button}" stays disabled` :
        (shown().find((l) => !before.has(still(l)) && waits(l)) ?? "").replace(/^(.+)$/, 'the page stays on "$1"');
      if (busy()) {
        await sleep(2000);
        const forever = busy();
        if (run.retried || run.stopped) return;
        if (forever) return notice({ kind: "stuck", message: `${when}, ${forever}`, key: `stuck ${name} ${label(el)}` });
        look();
      }
      const news = [...fresh], cheer = news.find((l) => praises(l));
      const told = news.length > 0 || run.spoken !== spoken || document.querySelectorAll("[aria-invalid=true]").length !== flags;
      if (cheer && !news.some((l) => l !== cheer && complains(l))) {
        notice({ kind: "lie", message: `${when}, the page still says "${short(cheer, 60)}"`, key: `lie ${name} ${id}` });
      } else if (told) run.vocal.add(`${answered}${name} ${id}`);
      else if (!run.crashed && !run.vocal.has(`${answered}${name} ${id}`) && hit.method !== "GET" && !shown().some(regrets)) {
        notice({ kind: "silent", message: `${when}, the page says nothing`, detail: `After pressing "${label(el)}"`, key: `${name} ${id}` });
      }
      run.lost(press, `${name} failed`);
    }
  });

  // the answer takes two seconds, like on a train
  const slow = {
    name: "slow",
    async recall(run, move) {
      const el = await run.seek(move);
      if (el && !run.askers.has(run.id(el))) run.askers.set(run.id(el), { method: move.method, url: move.url, el });
      return el && { el, id: run.id(el) };
    },
    pick(run) {
      if (left(run) < 7000 || (run.plays.get("slow") ?? 0) >= run.total / 24000) return null;
      return first(run, new Map([...run.askers].filter(([, a]) => !run.failing.has(`${a.method} ${a.url}`)).sort(([, a], [, b]) => (a.method === "GET") - (b.method === "GET"))), "slow");
    },
    async play(run, { el, id }, sure = false) {
      run.played.add(`slow ${id}`);
      const { method, url, lead } = run.askers.get(id), name = label(el), seen = run.replies = new Set();
      if (!sure) run.fillAround(el, lead);
      await run.walk(el);
      await sleep(250);
      await run.rest();
      if (run.stopped || !el.isConnected || el.disabled) return;
      await run.step(`Slow down the connection and click "${name}"`);
      const { signs, spoken } = run, here = location.href;
      arm({ mode: "slow", ms: 1800, wait: 2200, method, url });
      await run.click(el, true);
      for (let i = 0; i < 15 && !seen.has("held"); i++) await sleep(40);
      if (!seen.has("held") || run.stopped) return;
      await sleep(900);
      if (run.stopped) return;
      const still = run.signs === signs && run.spoken === spoken && location.href === here;
      if (method !== "GET" && el.isConnected && !el.disabled && !el.matches("[aria-disabled=true],[aria-busy=true]") && visible(el)) {
        await run.click(el, true);
        await sleep(250);
        if (seen.has("more")) run.notice({ kind: "duplicate", message: `Pressing "${name}" again while it is still sending sends ${method} ${url} twice`, detail: "The first answer was two seconds away.", key: `${method} ${url}` });
      }
      // a field that looks things up asks the same address, so what was slow may not be the button
      if (still && method === "GET" && !sure) {
        for (let i = 0; i < 25 && run.flying && !run.stopped; i++) await sleep(100);
        await sleep(300);
        return run.stopped || !el.isConnected ? undefined : this.play(run, { el, id }, true);
      }
      if (still) run.notice({ kind: "slow", message: `On a slow connection "${name}" gives no sign that anything is happening`, detail: `${method} ${url} took two seconds, and the page did not change in the first one.`, key: "slow" });
      for (let i = 0; i < 20 && run.flying && !run.stopped; i++) await sleep(100);
      await sleep(1400);
    }
  };

  const full = {
    name: "full",
    async recall(run, move) { const el = await run.seek(move); return el && { el, id: run.id(el) }; },
    pick: (run) => first(run, run.savers, "full"),
    async play(run, { el, id }) {
      run.played.add(`full ${id}`);
      await run.walk(el);
      await run.step(`Fill up the browser storage and click "${label(el)}"`);
      arm({ mode: "full", ms: 500 });
      await run.click(el, true);
      await sleep(400);
    }
  };

  // the answer to the first search is held back until the second one is on the screen
  const race = {
    name: "race",
    async recall(run, move) {
      const el = await run.seek(move);
      if (el) run.searchers.set(run.id(el), { url: move.url, el });
      return el && { el, id: run.id(el) };
    },
    pick: (run) => first(run, run.searchers, "race"),
    async play(run, { el, id }) {
      run.played.add(`race ${id}`);
      const seen = run.replies = new Set();
      const wait = async (what, ms) => { for (let t = 0; t < ms && !seen.has(what); t += 40) await sleep(40); return seen.has(what); };
      await run.walk(el);
      await run.step(`Type "a" and right after it "goblin" into "${label(el)}", with the first answer arriving last`);
      arm({ mode: "race", ms: 4000, url: run.searchers.get(id).url });
      try {
        run.write(el, "a");
        if (!await wait("held", 1000)) return;
        run.write(el, "goblin");
        if (!await wait("passed", 1500)) return;
        await sleep(350);
        const settled = snapshot();
        await sleep(250);
        if (snapshot() !== settled) return;
        arm({ mode: "release" });
        await wait("late", 1000);
        await sleep(300);
        const late = snapshot();
        if (run.stopped || el.value !== "goblin" || late === settled) return;
        // is that really what the page shows for the first search?
        run.write(el, "a");
        await sleep(700);
        if (!run.stopped && snapshot() === late) {
          run.notice({ kind: "race", message: `"${label(el)}" shows the results of an older search when that answer arrives last`, key: `race ${label(el)}` });
        }
      } finally { arm({ mode: "release" }); }
    }
  };

  const upload = {
    name: "upload",
    recall(run, { id, turn }) { const el = every("input[type=file]").find((e) => run.id(e) === id); return el && { el, turn }; },
    pick(run) {
      for (const el of every("input[type=file]")) {
        if (el.disabled || el.closest("[data-bugoblin-ignore],[inert]") || !(visible(el) || [...(el.labels ?? [])].some(visible) || (el.form && visible(el.form)))) continue;
        const turn = run.turns.get(run.id(el)) ?? 0;
        if (turn < files(el.accept).length) return { el, turn };
      }
      return null;
    },
    async play(run, { el, turn }) {
      run.turns.set(run.id(el), turn + 1);
      const file = files(el.accept)[turn], name = label(el);
      const spot = visible(el) ? el : [...(el.labels ?? [])].find(visible) ?? el.form;
      if (spot) await run.walk(spot);
      await run.step(`Pick ${file.size ? "" : "the empty file "}"${short(file.name, 50)}" in "${name}"`);
      run.attach(el, file);
      run.lead = el;
      run.helped = 0;
      run.typed(el.files[0]?.name !== file.name ? null : {
        kind: "upload", value: file.name, name, names: [el.name, el.id, name],
        rule: el.accept && !fits(el.accept, file) ? `accepts ${el.accept}` : null
      });
    }
  };

  const drag = {
    name: "drag",
    recall(run) { return this.pick(run); },
    pick(run) {
      const all = every("[draggable=true]").filter((el) => !el.matches(SKIP) && visible(el));
      const el = all.find((e) => !run.played.has(`drag ${run.id(e)}`));
      return el && all.length > 1 ? { el, onto: all[(all.indexOf(el) + 1) % all.length] } : null;
    },
    async play(run, { el, onto }) {
      run.played.add(`drag ${run.id(el)}`);
      await run.walk(el);
      await run.step(`Drag "${label(el)}" onto "${label(onto)}"`);
      const dataTransfer = new DataTransfer();
      const fire = (node, type) => {
        const r = node.getBoundingClientRect();
        if (node.isConnected) node.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, composed: true, dataTransfer, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
      };
      fire(el, "dragstart");
      await sleep(40);
      for (const type of ["dragenter", "dragover"]) fire(onto, type);
      await run.sprite.goTo(box(onto));
      fire(onto, "drop");
      fire(el, "dragend");
      await sleep(150);
    }
  };

  const address = {
    name: "address",
    recall: (run, { what, to, key }) => ({ what, href: to, key }),
    pick(run) {
      if (left(run) < 6000 || (run.plays.get("address") ?? 0) > 6) return null;
      const all = strangeAddresses(location.href), i = all.findIndex((s, n) => !run.played.has(`address ${route()} ${n}`));
      return i < 0 ? null : { ...all[i], key: `address ${route()} ${i}` };
    },
    async play(run, { what, href, key }) {
      run.played.add(key);
      run.detour = { what, back: location.href };
      await run.step(`Open ${short(href.replace(location.origin, ""), 80)}`);
      await run.visit(href);
    }
  };

  // half of what breaks does it while the page loads, and by now he was already in
  const reload = {
    name: "reload",
    recall: () => ({}),
    pick: (run) => run.loads === 1 && left(run) < run.total * 0.75 && left(run) > 5000 ? {} : null,
    async play(run) {
      await run.step("Reload the page");
      await sleep(50);
      location.reload();
      await sleep(6000);
    }
  };

  return [whole, clash, odd, saved, door, edit, drop, save, back, minus, search, cart, coupon, comma, single, failing("error"), slow, tabs, upload, race, failing("offline"), failing("expired"), address, full, reload, drag];
})();
