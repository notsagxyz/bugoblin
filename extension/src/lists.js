// what a page lists, and whether searching, filtering and turning the page show the right things
globalThis.BugoblinLists ??= (() => {
  const { SKIP, sleep, short, label, isTypable, visible, selector, all: every, lines, shown, texts, card } = globalThis.BugoblinDom;
  const { hintOf, isNumeric } = globalThis.BugoblinProbes;
  const ITEMS = "li,tr,article,[role=listitem],[role=row],[class*=item i],[class*=card i],[class*=product i],[class*=row i],[class*=result i],[class*=tile i]";
  const FRAME = "nav,header,footer,select,[role=tablist],[role=menu],[role=listbox],[role=navigation],[class*=pag i],[class*=breadcrumb i],[data-bugoblin-ignore]";
  const PAGER = "nav,[role=navigation],[class*=pag i],[aria-label*=pag i]";
  const NOTHING = /\bno (results?|match(es)?|items?|products?)|nothing (found|matches|here)|not found|\b0 (results?|items?|found)|sin resultados|no (se encontr|hay)/i;
  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  // the biggest group of things that look alike, or the group he saw before
  function rows(known) {
    const groups = new Map();
    for (const node of every(ITEMS).slice(0, 1500)) {
      const parent = node.parentElement;
      if (!parent || node.closest(FRAME) || node.querySelector("th") || !visible(node)) continue;
      const key = `${node.localName}.${node.classList[0] ?? ""}`, sig = `${selector(parent)} > ${key}`;
      if (known && sig !== known) continue;
      if (!groups.has(parent)) groups.set(parent, new Map());
      const kinds = groups.get(parent);
      kinds.set(sig, [...(kinds.get(sig) ?? []), node]);
    }
    let best = null, size = 0;
    for (const kinds of groups.values()) {
      for (const [sig, nodes] of kinds) {
        const area = nodes.reduce((sum, n) => { const r = n.getBoundingClientRect(); return sum + r.width * r.height; }, 0);
        if (area > size && (known || nodes.length >= 3)) { best = { sig, nodes }; size = area; }
      }
    }
    if (!best) return null;
    const items = best.nodes.map((node) => {
      const said = texts(node);
      return { lines: said.slice(0, 12), title: said.find((t) => /\p{L}{3}/u.test(t) && t.length <= 60) ?? "", href: node.querySelector("a[href]")?.getAttribute("href") ?? "" };
    }).filter((i) => i.title);
    return items.length ? { sig: best.sig, items } : null;
  }
  const inList = (el, list) => !!el.closest(ITEMS) && !!card(el) && selector(card(el).node.parentElement) === list.sig.split(" > ")[0];

  // a filter only means something when every item says which group it is in
  function filterOf(el, list) {
    if (!list || inList(el, list)) return null;
    let options, choice = el;
    if (el.matches("select")) options = [...el.options].map((o) => o.text);
    else {
      const parent = el.closest("li,label")?.parentElement ?? el.parentElement;
      if (!parent) return null;
      options = [...parent.querySelectorAll(el.matches("input") ? `input[type=${el.type}]` : el.localName)].map((e) => label(e));
      choice = label(el);
    }
    options = [...new Set(options.map((o) => o.replace(/\s*\(\d+\)$/, "").trim()).filter(Boolean))];
    if (options.length < 2 || options.length > 40) return null;
    const tag = (item) => { const found = options.filter((o) => item.lines.some((l) => same(l, o))); return found.length === 1 ? found[0] : null; };
    const tags = list.items.map(tag);
    return tags.every(Boolean) && new Set(tags).size > 1 ? { list, tag, tags, choice, many: el.matches("input[type=checkbox]") } : null;
  }
  function filtered({ list, tag, tags, choice, many }, el) {
    const wanted = (el.matches("select") ? el.selectedOptions[0]?.text ?? "" : choice).replace(/\s*\(\d+\)$/, "").trim();
    if (many && (!el.checked || [...(el.closest("fieldset,ul,form,div")?.querySelectorAll("input[type=checkbox]:checked") ?? [])].length !== 1)) return null;
    const after = rows(list.sig);
    if (!tags.some((t) => same(t, wanted)) || !after || JSON.stringify(after.items) === JSON.stringify(list.items)) return null;
    const stray = after.items.find((i) => tag(i) && !same(tag(i), wanted));
    if (stray) return { message: `Filtering by "${short(wanted)}" still shows "${short(stray.title)}", which is "${short(tag(stray))}"`, key: "filter" };
    const lost = list.items.find((i, n) => same(tags[n], wanted) && !after.items.some((a) => a.title === i.title));
    return lost && !every(PAGER).some(visible) ? { message: `Filtering by "${short(wanted)}" hides "${short(lost.title)}", which is one of them`, key: "filter" } : null;
  }

  const TURN = /^(next( page)?|siguiente|older|newer|›|»|>|→|\d{1,3})$/i;
  function turner(el) {
    const now = "[aria-current],[class*=active i],[class*=current i],[class*=selected i],[class*=disabled i]";
    return el.matches("a,button,[role=button]") && TURN.test(label(el)) && el.closest(PAGER) && !el.matches(now) && !el.parentElement.matches(`li:is(${now})`) ? rows() : null;
  }
  function turned(before, name) {
    const after = rows(before.sig);
    if (!after || after.items.length < 2) return null;
    const id = (i) => JSON.stringify([i.lines, i.href]), old = new Set(before.items.map(id)), again = after.items.filter((i) => old.has(id(i)));
    if (again.length === after.items.length && after.items.length === before.items.length) return { message: `${name} shows the same things as the page before`, key: "page" };
    // a longer list is one that keeps growing, not another page
    if (again.length && again.length < after.items.length && after.items.length <= before.items.length && again.every((i) => i.href)) return { message: `"${short(again[0].title)}" is on two pages in a row`, key: "page" };
    return null;
  }

  function counted() {
    const list = rows();
    if (!list) return null;
    for (const { owner, line } of lines()) {
      const n = line.match(/^(?:found |showing )?(\d{1,4}) (?:results?|matches|resultados|(?:products?|items?|mugs?|productos?) found)\b(?! per)/i)?.[1];
      if (!n || !visible(owner)) continue;
      const got = list.items.length, more = every(`${PAGER},button,a`).some((e) => visible(e) && (e.matches(PAGER) ? /\b[2-9]\b|next/i.test(e.innerText) : /\b(more|next|all)\b|m[aá]s/i.test(label(e))));
      if (got > Number(n) || (got < Number(n) && Number(n) <= 60 && !more)) return { message: `The page says "${short(line)}" and lists ${got}`, key: "count" };
    }
    return null;
  }

  const left = (run) => run.end - performance.now();
  // he looks for something he can already see
  const search = {
    name: "search",
    recall(run, { key }) { return this.all(run).find((s) => s.key === key); },
    all(run) {
      const list = rows();
      if (!list) return [];
      const names = list.items.map((i) => i.title), item = names.slice(1).find((t) => t.length <= 40 && names.filter((n) => n === t).length === 1 && t.toUpperCase() !== t);
      return !item ? [] : every("input").filter((el) => isTypable(el) && !el.matches(SKIP) && visible(el) && !isNumeric(el) && (/^search$/.test(el.type) || el.getAttribute("role") === "searchbox" || /search|filter|buscar|find\b/.test(hintOf(el))))
        .map((el) => ({ el, list, item, key: `search ${location.pathname} ${run.id(el)}` }));
    },
    pick(run) { return left(run) < 5000 || run.detour ? null : this.all(run).find((s) => !run.played.has(s.key)) ?? null; },
    async play(run, { el, list, item, key }) {
      run.played.add(key);
      const name = label(el);
      const has = () => shown().some((l) => l.includes(item)), titles = () => (rows(list.sig)?.items ?? []).map((i) => i.title).join("\n"), before = titles();
      const empty = () => shown().some((l) => NOTHING.test(l));
      const look = async (text) => {
        el.focus({ preventScroll: true });
        run.write(el, text);
        await sleep(350);
        if (titles() === before && !empty()) {
          run.sought = { item, text, name, sig: list.sig };
          if (run.key(el, "Enter", 13) && el.form && el.isConnected) el.form.requestSubmit();
        }
        const from = performance.now();
        await sleep(450);
        while (!run.stopped && !has() && (run.flying || performance.now() - from < 1500)) { await sleep(100); if (performance.now() - from > 4000) break; }
        run.sought = null;
        return has();
      };
      // a list that changes by itself may have lost it without any search
      const report = async (message) => {
        run.write(el, "");
        for (let i = 0; i < 15 && !run.stopped && titles() !== before; i++) await sleep(100);
        if (!run.stopped && titles() === before) run.notice({ kind: "wrong", message, detail: `"${item}" was in the list before he searched.`, key: `search ${name}` });
      };
      await run.walk(el);
      await run.step(`Type "${item}" into "${name}"`);
      if (!await look(item)) { if (!run.stopped && (empty() || titles() !== before)) await report(`Searching for "${item}" does not find it`); }
      else if (titles() !== before) {
        for (const [text, how] of [[item.toUpperCase(), "in capitals"], [`${item} `, "with a space at the end"]]) {
          await run.step(`Type "${text}" into "${name}"`);
          if (await look(text) || run.stopped) continue;
          await report(`"${name}" finds "${item}", but not when it is written ${how}`);
          break;
        }
      }
      if (el.isConnected && !run.stopped) { run.write(el, ""); await sleep(300); }
    },
    // the answer came on another page
    arrive(run) {
      const { item, text, name, sig } = run.sought;
      run.sought = null;
      if (shown().some((l) => l.includes(item)) || !(rows(sig) || shown().some((l) => NOTHING.test(l)))) return;
      run.notice({ kind: "wrong", message: text === item ? `Searching for "${item}" does not find it` : `"${name}" finds "${item}", but not when it is written as "${text}"`, detail: `"${item}" was in the list before he searched.`, key: `search ${name}` });
    }
  };

  return { rows, filterOf, filtered, turner, turned, counted, search };
})();
