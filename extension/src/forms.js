// tricks that fill in a whole form and then look at what became of it
globalThis.BugoblinForms ??= (() => {
  const { SKIP, risky, sleep, short, label, caption, starred, boxed, remarks, isTypable, visible, all: every, lines, shown, route } = globalThis.BugoblinDom;
  const { regrets, objects, praises, clashes, meaning, misfit, limitKey, mentions, addsUp, complains, sane, hintOf, isNumeric, dated, side, asDate, brokenRule, drift } = globalThis.BugoblinProbes;
  const LISTS = "[role=combobox]:not(input),[aria-haspopup=listbox]:not(input)";
  const SENDS = "button:not([type=button],[type=reset]),input[type=submit],input[type=image]";
  const LOOKS = /search|filter|find|buscar|filtrar/i, BACK = /cancel|back|close|previous|cancelar|volver/i;
  const MONTHS = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ene|abr|ago|set|dic)/i;
  const left = (run) => run.end - performance.now();
  const flags = () => every("[aria-invalid=true]").length;
  const pick = (el, value) => {
    el.value = value;
    for (const type of ["input", "change"]) el.dispatchEvent(new Event(type, { bubbles: true }));
  };

  // which part of a date a list asks for
  function partOf(el) {
    const texts = [...el.options].map((o) => o.text.trim()), numbers = texts.filter((t) => /^\d+$/.test(t)).map(Number);
    if (numbers.length >= 3 && numbers.every((n) => n > 1900 && n < 2200)) return "y";
    if (numbers.length >= 28 && Math.max(...numbers) === 31) return "d";
    if (texts.filter((t) => MONTHS.test(t)).length === 12 || (numbers.length === 12 && Math.max(...numbers) === 12)) return "m";
    return null;
  }
  // three lists that make up one date count as one field
  function dateLists(node) {
    const found = [];
    let now = null;
    for (const el of node.querySelectorAll("select")) {
      const part = visible(el) && !el.matches(SKIP) && partOf(el);
      if (!part) { now = null; continue; }
      if (!now || now[part]) found.push(now = {});
      now[part] = el;
    }
    return found.filter((p) => p.m && (p.y || p.d)).map((parts) => {
      const lead = parts.y ?? parts.m, all = Object.values(parts), legend = lead.closest("fieldset")?.querySelector("legend")?.innerText ?? "";
      const years = parts.y ? [...parts.y.options].map((o) => Number(o.text)).filter(Boolean).sort((a, b) => a - b) : [];
      const clean = (s) => String(s).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").replace(/\b(day|month|year|dia|mes|anio|ano|año|dd|mm|yyyy)\b/gi, "").trim();
      const near = lead.closest("fieldset") ? "" : clean(label(lead));
      const [low, high] = [years[0], years.at(-1)];
      return {
        type: "date", list: true, el: lead, name: clean(lead.name), id: clean(lead.id), min: "", max: "", labels: [{ textContent: `${legend} ${near}` }],
        title: short(legend || near || clean(lead.name) || label(lead)), whole: !!(parts.d && parts.m), middle: years[Math.floor(years.length / 2)] ?? 2030,
        high: years.length ? `${high}-${high === low ? "12" : "07"}-07` : null, low: years.length ? `${low}-${high === low ? "01" : "07"}-07` : null,
        async put(run, day) {
          const [y, m, d] = day.split("-").map(Number);
          for (const [part, n] of [["y", y], ["m", m], ["d", d]]) {
            const list = parts[part];
            if (!list) continue;
            const options = [...list.options].filter((o) => part === "m" ? MONTHS.test(o.text.trim()) || /^\d+$/.test(o.text.trim()) : Number(o.text) === n);
            const option = part === "m" ? options[n - 1] : options[0];
            if (!option || option.disabled) return false;
            pick(list, option.value);
            await sleep(40);
            if (list.value !== option.value) return false;
          }
          return all.every((l) => l.isConnected && l.value);
        }
      };
    });
  }

  // the month that is open on the screen
  function calendar() {
    const isDay = (el) => /^\d{1,2}$/.test(el.textContent.trim()) && !el.firstElementChild;
    for (const el of every("td,button,span,div,a,li,abbr").filter((e) => e.textContent.trim() === "15" && !e.firstElementChild && visible(e))) {
      for (let node = el.parentElement, i = 0; node && node !== document.body && i < 7; node = node.parentElement, i++) {
        const days = [...node.querySelectorAll("*")].filter((e) => isDay(e) && visible(e));
        if (new Set(days.map((d) => Number(d.textContent))).size < 28) continue;
        return node.querySelector("option") ? null : { node, days, month: node.innerText.match(/[^\n]*\b20\d\d\b[^\n]*/)?.[0] ?? "" };
      }
    }
    return null;
  }
  // a field that only takes a date from its calendar, so he has to press the day
  const tags = (el) => el.labels?.length ? el.labels : [{ textContent: caption(el)?.text ?? "" }];
  function calendars(node) {
    const fields = [...node.querySelectorAll("input[readonly],input[aria-haspopup=dialog],input[aria-haspopup=grid],button[aria-haspopup=dialog]")].filter((el) => visible(el) && !el.disabled && !el.closest("[data-bugoblin-ignore],[inert]"));
    return fields.filter((el) => side({ type: "date", name: el.name, id: el.id, placeholder: el.placeholder, labels: tags(el), getAttribute: (a) => el.getAttribute(a) })).map((el) => ({
      type: "date", calendar: true, el, name: el.name, id: el.id, placeholder: el.placeholder, labels: tags(el), min: "", max: "", title: label(el), high: "20", low: "5",
      getAttribute: (a) => el.getAttribute(a),
      read: () => el.value ?? el.innerText,
      async put(run, day) {
        const before = this.read();
        el.focus({ preventScroll: true });
        await run.click(el, true);
        await sleep(300);
        const open = calendar(), cell = open?.days.find((d) => Number(d.textContent) === Number(day));
        if (!cell || cell.closest("[disabled],[aria-disabled=true],[class*=disabled i]")) { if (open) run.key(open.node, "Escape", 27); return false; }
        this.month = open.month;
        await run.sprite.goTo(cell.getBoundingClientRect());
        await run.click(cell, true);
        await sleep(200);
        if (open.node.isConnected && visible(open.node)) run.key(el, "Escape", 27);
        return this.read() !== before && new RegExp(`(?<!\\d)0?${Number(day)}(?!\\d)`).test(this.read());
      }
    }));
  }

  function forms(run) {
    const groups = new Map();
    for (const el of every("input,textarea,select,button[aria-haspopup=dialog]")) {
      if (el.matches("input[type=hidden],[data-bugoblin-ignore] *") || !visible(el)) continue;
      const node = el.form ?? run.boxOf(el)?.node;
      if (!node || node.closest("[role=search]") || node.matches("form[method=get][action]")) continue;
      if (!groups.has(node)) groups.set(node, []);
      if (isTypable(el) && !el.matches(SKIP)) groups.get(node).push(el);
    }
    return [...groups].map(([node, fields]) => {
      const sends = node.matches("form") ? every(SENDS).filter((e) => e.form === node && visible(e) && !risky(e)) : run.boxOf(node.querySelector("input,textarea,select"))?.sends ?? [];
      return { node, fields, send: sends.find((e) => !BACK.test(label(e))) };
    }).filter((f) => f.send && !LOOKS.test(label(f.send)));
  }
  const elements = (node) => node.matches("form") ? [...node.elements] : [...node.querySelectorAll("input,textarea,select")];
  const grumbles = (f, before) => {
    const home = boxed(f);
    return f.getAttribute("aria-invalid") === "true" || (home !== f && lines().some((l) => home.contains(l.owner) && visible(l.owner) && !before.has(l.line) && /\p{L}{2}/u.test(l.line)));
  };
  // a day still to come is wrong for a birth or an order that was already made
  async function putDay(run, el, iso) {
    const before = new Set(shown()), id = run.id(el);
    for (const past of run.past.has(id) ? [true] : [false, true]) {
      const day = past ? iso.replace(/^20(\d)/, (all, n) => `20${n - 1}`) : iso, value = asDate(el, day);
      if (await put(run, el, value) && !brokenRule(el) && (!el.willValidate || el.validity.valid) && !grumbles(el, before)) { if (past) run.past.add(id); return { iso: day, value }; }
    }
    return null;
  }
  async function prepare(run, node) {
    run.lead = run.insist = run.enter = null;
    const before = new Set(shown());
    run.fillAround(null, null, elements(node));
    const days = elements(node).filter((f) => isTypable(f) && !f.matches(SKIP) && visible(f) && dated(f) && !run.past.has(run.id(f)));
    if (days.length) await sleep(80);
    for (const f of days.filter((d) => d.isConnected && grumbles(d, before))) {
      run.past.add(run.id(f));
      await put(run, f, run.usual(f));
    }
    for (const list of node.querySelectorAll(LISTS)) {
      if (!visible(list) || list.matches(SKIP) || run.filled.has(list)) continue;
      await run.click(list, true);
      await sleep(250);
      await run.unfold(list, `"${label(list)}"`, true);
    }
  }
  async function put(run, field, value) {
    if (field.put) return field.put(run, value);
    if (!field.isConnected) return false;
    field.focus({ preventScroll: true });
    run.write(field, value);
    run.blur(field);
    await sleep(60);
    return field.value === value;
  }
  const title = (field) => field.title && field.el ? field.title : label(field);
  // presses the button and waits until the page has said what it had to say
  async function submit(run, send) {
    const before = new Set(shown()), marked = flags(), { denied, spoken } = run;
    run.took = null;
    run.kept = run.keeping;
    run.savedAt = 0;
    await run.walk(send);
    await run.step(`Click "${label(send)}"`);
    const from = performance.now();
    await run.click(send, true);
    await sleep(450);
    while (run.flying && !run.stopped && performance.now() - from < 4000 && left(run) > 1000) await sleep(100);
    await sleep(250);
    run.kept = run.keeping = null;
    const news = lines().filter((l) => visible(l.owner) && !before.has(l.line));
    if (run.spoken !== spoken) news.push({ line: run.words, owner: document.body });
    const no = run.stopped || run.denied !== denied || flags() > marked;
    return { no, news, said: news.map((l) => l.line), gone: !send.isConnected || !visible(send) };
  }

  // each value is fine alone: a contract that ends before it starts, two passwords that differ
  const clash = {
    name: "clash",
    recall(run, { key, late }) { const found = this.all(run).find((p) => p.key === key); return found && { ...found, late }; },
    all(run) {
      const found = [];
      for (const form of forms(run)) {
        const dates = dateLists(form.node), pairs = clashes([...form.fields, ...dates, ...calendars(form.node)], (f) => f.localName && run.past.has(run.id(f)));
        for (const list of dates) if (list.whole) pairs.push({ first: list, last: list, values: [`${list.middle}-02-31`], never: true });
        for (const pair of pairs) {
          const key = `clash ${route()} ${title(pair.first)} ${title(pair.last)}`;
          found.push({ ...form, ...pair, key: pair.never ? `${key} never` : key });
        }
      }
      return found;
    },
    pick(run) {
      if (left(run) < 4000 || run.detour) return null;
      const all = this.all(run), next = all.find((p) => !run.played.has(p.key));
      if (next) return next;
      // plenty of pages only compare them when the second one changes
      const late = left(run) > 8000 && all.find((p) => !p.first.put && !p.last.put && !run.played.has(`${p.key} late`) && !run.played.has(`${p.key} found`));
      return late ? { ...late, late: true } : null;
    },
    async play(run, { node, send, first, last, values, says, twin, never, late, key }) {
      run.played.add(late ? `${key} late` : key);
      const [a, b] = [title(first), title(last)];
      await prepare(run, node);
      await run.walk(first.el ?? first);
      if (late && (send.disabled || (isNumeric(last) && !await put(run, last, values[1])))) return;
      const what = never ? `31 February in "${a}"` : late ? `"${twin ? values[1] : values[0]}" into "${a}", with "${b}" already filled in` : `"${values[0]}" into "${a}" and "${values[1]}" into "${b}"`;
      await run.step(first.calendar ? `Pick day ${values[0]} in "${a}" and day ${values[1]} in "${b}"` : never ? `Choose ${what}` : `Type ${what}`);
      if (late) {
        const kept = last.value;
        if (!await put(run, first, twin ? values[1] : values[0]) || last.value !== kept) return;
      } else if (!await put(run, first, values[0]) || (!never && !await put(run, last, values[1]))) return;
      // a page that corrects them, or won't let him send, is doing its job
      if (first.calendar && (first.month !== last.month || !first.read().trim() || !last.read().trim())) return;
      if (!first.put && first.value !== (late && twin ? values[1] : values[0])) return;
      if (!send.isConnected || send.disabled || send.getAttribute("aria-disabled") === "true") return;
      if (!node.noValidate && elements(node).some((f) => f.willValidate && !f.validity.valid)) return;
      const bug = {
        kind: "clash", detail: `He ${never || first.calendar ? "picked" : "typed"} ${what}.`, key: `clash ${a} ${b}${never ? " never" : ""}`,
        message: never ? `"${a}" can be 31 February` : `"${b}" ${says} "${a}"${late ? `, if "${a}" is the last one to change` : ""}`,
        values: late ? ["\n"] : first.calendar ? [first.read(), last.read()] : values
      };
      const loose = !!first.put || late;
      run.typed({ value: values[0], name: a, names: [first.name, first.id, a], rule: says ?? "exists", pair: { value: twin ? null : values[1], any: loose, names: [last.name, last.id, b] } });
      run.clash = bug;
      const { no, said, gone } = await submit(run, send);
      run.clash = null;
      run.typed(null);
      if (no) return;
      const proof = run.verdict(said, bug, gone) ?? (run.took && !said.some((l) => objects(l) || regrets(l)) ? `The server accepted it in ${run.took}` : null);
      if (!proof) return;
      run.played.add(`${key} found`);
      run.notice({ ...bug, detail: `${bug.detail}\n${proof}` });
    }
  };

  // presses the button with values the form should turn down. All of one kind go together, and the
  // fields that did not complain get a second try alone, because one bad field can hide another
  const KINDS = ["wrong", "missing", "long"], ENTRY = /log ?in|sign ?in|iniciar|ingresar|entrar|acceder/i;
  const misfits = {
    all(run) {
      const found = [];
      for (const form of forms(run)) {
        if (ENTRY.test(label(form.send))) continue;
        for (const how of KINDS) {
          const list = form.fields.filter((f) => f.type !== "search" && !LOOKS.test(hintOf(f))).map((field) => ({ field, ...misfit(field, how, { must: starred(field), note: `${remarks(field)} ${field.placeholder ?? ""}` }) })).filter((t) => t.value !== undefined);
          if (list.length) found.push({ ...form, how, list, key: `${how} ${route()} ${form.fields.map((f) => f.name || f.id || label(f)).join()}` });
        }
      }
      return found;
    },
    alone(form, one) { return { ...form, list: [one], one: true, key: `${form.key} > ${label(one.field)}` }; },
    async play(run, { node, send, how, list, key, one }) {
      run.played.add(key);
      const done = (t) => run.played.add(one ? key : `${key} > ${label(t.field)}`);
      await prepare(run, node);
      const calm = new Set(shown());
      let tried = [];
      // a page that corrects it on the spot is doing its job
      for (const t of list) if (t.field.isConnected && await put(run, t.field, t.value)) tried.push({ ...t, name: label(t.field) }); else done(t);
      // the browser stops these by itself, and they would hide the rest
      if (node.matches("form") && !node.noValidate) for (const t of tried.filter((t) => !t.field.validity.valid)) { done(t); await put(run, t.field, run.usual(t.field)); tried = tried.filter((x) => x !== t); }
      if (!tried.length || !send.isConnected || send.disabled || send.getAttribute("aria-disabled") === "true") return;
      const names = tried.map((t) => `"${t.name}"`), list3 = (all) => all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0];
      await run.walk(tried[0].field);
      await run.step(how === "missing" ? `Leave ${list3(names)} empty` : `Type ${list3(tried.map((t) => `${t.value.length >= 40 && t.took ? t.took.replace(/^\d+$/, "$& characters") : `"${t.value}"`} into "${t.name}"`))}`);
      const bugs = tried.filter((t) => t.rule).map((t) => t.endless
        ? { kind: "endless", message: `"${t.name}" has no length limit, the page took 5000 characters`, key: "endless", el: t.field }
        : { kind: "limit", message: `"${t.name}" ${t.rule}, but the page took ${t.took ?? t.value}`, key: limitKey(t.name, t.rule), el: t.field });
      const { field, value, name } = tried[0];
      run.typed({ value, name, names: [field.name, field.id, name], rule: tried[0].rule ?? "is long", pair: { value: null } });
      run.clash = bugs.length ? { kind: "limit", bugs: bugs.map(({ el, ...b }) => b), values: value.length > 1 && value.length < 100 ? [value] : ["\n"] } : null;
      const old = shown(), { no, news, said, gone } = await submit(run, send);
      const claim = run.clash;
      run.clash = null;
      run.typed(null);
      const told = tried.filter(({ field: f }) => {
        if (!f.isConnected) return false;
        // some complain as soon as he leaves the field
        if (grumbles(f, calm)) return true;
        const home = boxed(f), notes = `${f.getAttribute("aria-describedby") ?? ""} ${f.getAttribute("aria-errormessage") ?? ""}`.split(" ");
        return f.getAttribute("aria-invalid") === "true" || news.some((l) => /\p{L}{2}/u.test(l.line) && (home !== f && home.contains(l.owner) || (l.owner.id && notes.includes(l.owner.id))));
      });
      told.forEach(done);
      if (told.length && told.length < tried.length) run.played.add(`${key} partly`);
      if (no || told.length || !bugs.length) return;
      const angry = said.some((l) => objects(l) || regrets(l));
      const count = !angry && tried.length === 1 && tried[0].numeric && said.find((l) => !complains(l) && (mentions(l, value) || addsUp(old, l, value)));
      const proof = run.verdict(said, claim, gone) ?? (count ? `The page now shows: ${short(count, 200)}` : null) ?? (run.took && !angry ? `The server accepted it in ${run.took}` : null);
      if (!proof) return;
      tried.forEach(done);
      const seen = new Set();
      for (const bug of bugs) if (!seen.has(bug.key)) { seen.add(bug.key); if (bug.kind === "endless") run.faults.add("endless"); run.notice({ ...bug, detail: `He pressed "${label(send)}" and nothing stopped him.\n${proof}` }); }
      await run.shot();
    }
  };
  const strict = (t) => !!t.rule && !t.endless;
  const odd = {
    name: "odd",
    recall(run, { key }) { return misfits.all(run).find((f) => f.key === key) ?? single.recall(run, { key }); },
    pick(run) {
      if (left(run) < 4000 || run.detour || (run.plays.get("odd") ?? 0) >= run.total / 3000) return null;
      // the form complained about some of them, and nobody said a word about the others
      const quiet = single.all(run).find((f) => run.played.has(`${f.key.split(" > ")[0]} partly`) && !run.played.has(f.key));
      return quiet ?? misfits.all(run).find((f) => !run.played.has(f.key) && f.list.some(strict)) ?? null;
    },
    play: (run, target) => misfits.play(run, target)
  };
  const single = {
    name: "single",
    all: (run) => misfits.all(run).filter((f) => f.list.length > 1).flatMap((f) => f.list.map((t) => misfits.alone(f, t))),
    recall(run, { key }) { return [...this.all(run), ...misfits.all(run)].find((f) => f.key === key); },
    pick(run) {
      if (left(run) < 4000 || run.detour || (run.plays.get("single") ?? 0) >= run.total / 5000) return null;
      // a form with no other rules only gets the long texts, and one field without a limit is enough to know
      const plain = left(run) < run.total / 3 && !run.faults.has("endless") && misfits.all(run).find((f) => !run.played.has(f.key) && !f.list.some(strict));
      return this.all(run).find((f) => run.played.has(f.key.split(" > ")[0]) && !run.played.has(f.key) && strict(f.list[0])) ?? (plain || null);
    },
    play: (run, target) => misfits.play(run, target)
  };

  // never the same word twice, or he would find what he left the last time
  const any = (letters) => letters[Math.floor(Math.random() * letters.length)];
  const word = () => Array.from({ length: 3 }, () => any("bdfgklmnprstvz") + any("aeiou")).join("").replace(/^./, (c) => c.toUpperCase());
  const PRIVATE = /search|coupon|promo|code|captcha|card|\bcv[cv]|user.?name|login/;
  const listed = ({ owner, line }, mark) => line.includes(mark) && !praises(line) && !owner.closest("[role=alert],[role=status],[aria-live],[class*=toast i],[class*=snack i],[class*=notif i],[class*=alert i]") && (line === mark || !!owner.closest("li,tr,article,[role=row],[role=listitem]"));

  // the page says it is saved: he reloads to see if that is true
  const saved = {
    name: "saved",
    recall(run, { key }) { return this.all(run).find((f) => f.key === key); },
    all(run) {
      const found = [];
      for (const form of forms(run)) {
        if (form.fields.some((f) => f.type === "password")) continue;
        const text = form.fields.find((f) => f.matches("input[type=text],input:not([type]),textarea") && !isNumeric(f) && !meaning(f) && !/^\d+$/.test(sane(f)) && !PRIVATE.test(hintOf(f)));
        const days = form.fields.filter((f) => /^(date|text)$/.test(dated(f) ?? "")).slice(0, 2);
        if (text || days.length) found.push({ ...form, text, days, key: `saved ${route()} ${form.fields.map((f) => f.name || f.id || label(f)).join()}` });
      }
      return found;
    },
    pick(run) {
      if (left(run) < 9000 || run.detour || (run.plays.get("saved") ?? 0) >= run.total / 8000) return null;
      return this.all(run).find((f) => !run.played.has(f.key)) ?? null;
    },
    async play(run, { node, send, text, days, key }) {
      run.played.add(key);
      const old = run.first.get(text) ?? text?.value ?? "";
      await prepare(run, node);
      const mark = `Goblin ${word()}`, name = text && label(text), typed = [];
      if (text) {
        if (!await put(run, text, mark) || brokenRule(text)) { await put(run, text, sane(text)); text = null; } else typed.push(`"${mark}" into "${name}"`);
      }
      const dates = [];
      for (const el of days) {
        const birth = sane(el).includes("1990"), iso = birth ? "1990-08-19" : side(el) === "last" ? "2031-10-23" : "2031-08-19", day = await putDay(run, el, iso);
        if (day) { dates.push({ name: label(el), ...day }); typed.push(`"${day.value}" into "${label(el)}"`); } else await put(run, el, run.usual(el));
      }
      if (!typed.length || !send.isConnected || send.disabled) return;
      if (!node.noValidate && elements(node).some((f) => f.willValidate && !f.validity.valid)) return;
      await run.step(`Type ${typed.join(" and ")}`);
      const field = text && (text.name || text.id), button = label(send);
      const kept = { key, mark: text ? mark : null, field, name, old, button, dates, href: location.href };
      run.keeping = { ...kept, stage: "sent" };
      run.typed({ value: text ? mark : dates[0].value, name: name ?? dates[0].name, names: [field, name], rule: "has to stay", pair: { value: null } });
      const seen = new Set(shown()), { no, news, said } = await submit(run, send);
      run.typed(null);
      const picky = days.filter((el) => el.isConnected && !run.past.has(run.id(el)) && grumbles(el, seen));
      // the day was the problem, so the rest deserves another go
      if (picky.length) { for (const el of picky) run.past.add(run.id(el)); run.played.delete(key); return; }
      if (no || said.some((l) => !praises(l) && (objects(l) || regrets(l)))) return;
      this.shifted(run, dates, said);
      const cheer = said.find((l) => praises(l)), proof = cheer ? `The page said: ${short(cheer, 80)}` : run.took ? `The server accepted it in ${run.took}` : run.savedAt ? "The page kept it in the browser storage" : null;
      const edited = old.trim() && old !== mark && text?.isConnected && text.value === mark;
      if (!proof || !text || !(edited || news.some((l) => listed(l, mark)))) return;
      await this.reload(run, { ...kept, edited: !!edited, proof, href: location.href });
    },
    // a day less is what a date turned into UTC looks like in half the world
    shifted(run, dates, text) {
      for (const { name, iso, value } of dates) {
        const wrong = drift(text, iso);
        if (wrong) run.notice({ kind: "wrong", message: `"${name}" shows another day than the one he picked`, detail: `He picked ${value} and the page shows: ${short(wrong, 120)}\nA date without a time is read as UTC, and in the local time it is still the day before.`, key: `day ${name}` });
      }
    },
    async reload(run, kept) {
      const steady = shown().filter((l) => !/\d/.test(l) && !l.includes(kept.mark) && !praises(l)).slice(0, 40);
      run.kept = { ...kept, stage: "back", steady };
      // the browser puts back what was typed, and that would look like the page had saved it
      for (const el of every("form,input,textarea,select")) el.autocomplete = "off";
      await run.step("Reload the page");
      if (kept.posted) { await run.remember(); location.assign(location.href.split("#")[0]); await sleep(6000); } else await run.visit(location.href);
    },
    // runs on the page that comes after
    async arrive(run, status) {
      const kept = run.kept;
      run.kept = null;
      if (status >= 400 || kept.stage === "none") return;
      const { mark, field, old, edited, dates } = kept, input = () => field && every("input,textarea").find((f) => (f.name || f.id) === field);
      const there = () => shown().some((l) => l.includes(mark)) || input()?.value === mark;
      if (kept.stage === "sent") {
        await sleep(400);
        const news = lines().filter((l) => visible(l.owner)), cheer = news.find((l) => praises(l.line))?.line;
        if (run.stopped || (!cheer && news.some((l) => objects(l.line) || regrets(l.line)))) return;
        this.shifted(run, dates, news.filter((l) => !mark || l.line.includes(mark) || l.owner.closest("tr,li,article")?.innerText.includes(mark)).map((l) => l.line));
        const same = old.trim() && old !== mark && input()?.value === mark;
        if (mark && (same || news.some((l) => listed(l, mark)))) await this.reload(run, { ...kept, posted: true, edited: !!same, proof: cheer ? `The page said: ${short(cheer, 80)}` : "The page showed it" });
        return;
      }
      for (let i = 0; i < 18 && !run.stopped && !there(); i++) await sleep(150);
      if (run.stopped) return;
      if (there() && mark && !kept.posted) run.lasting.add(kept.key);
      if (there()) return this.shifted(run, dates, lines().filter((l) => visible(l.owner) && l.owner.closest("tr,li,article")?.innerText.includes(mark)).map((l) => l.line));
      const now = new Set(shown()), same = kept.steady.filter((l) => now.has(l)).length;
      if (kept.steady.length && same < kept.steady.length * 0.8) return;
      const detail = `He typed "${mark}" into "${kept.name}" and pressed "${kept.button}". ${kept.proof}.`;
      if (edited) {
        if (input()?.value === old) run.notice({ kind: "unsaved", message: `"${kept.name}" goes back to "${short(old)}" after a reload`, detail, key: `unsaved ${kept.name}` });
      } else run.notice({ kind: "unsaved", message: `What he added with "${kept.button}" is gone after a reload`, detail, key: `unsaved ${kept.button} ${kept.name}` });
    }
  };

  // the same page open twice: does the one that saves last wipe what the other one saved?
  const tabs = {
    name: "tabs",
    all: (run) => saved.all(run).filter((f) => f.text).map((f) => ({ ...f, key: f.key.replace("saved", "tabs") })),
    recall(run, { key }) { return this.all(run).find((f) => f.key === key); },
    pick(run) {
      if (left(run) < 10000 || run.detour || (run.plays.get("tabs") ?? 0) >= run.total / 14000) return null;
      return this.all(run).find((f) => run.lasting.has(f.key.replace("tabs", "saved")) && !run.played.has(f.key)) ?? null;
    },
    async play(run, target) {
      try { await this.both(run, target); } finally { run.sprite.putPhoneAway(); run.keeping = null; run.typed(null); }
    },
    async both(run, { node, send, text, fields, key }) {
      run.played.add(key);
      const name = label(text), button = label(send), href = location.href, field = text.name || text.id;
      let old = text.value.trim();
      const other = old && fields.find((f) => f !== text && f.value.trim() && f.matches("input[type=text],input:not([type]),textarea") && !dated(f) && !isNumeric(f));
      await run.step("Open the same page in a second tab");
      const doc = await run.sprite.tab(href);
      if (!doc) return;
      await sleep(600);
      const twin = (el, d) => every(el.localName, d)[every(el.localName).indexOf(el)];
      const there = { text: twin(text, doc), send: twin(send, doc), other: other && twin(other, doc) };
      if (!there.text || !there.send || (other && !there.other) || label(there.text) !== name || label(there.send) !== button) return;
      // empty in a fresh tab means the text was only his leftovers, not something the page keeps
      if (!there.text.value.trim()) old = "";
      if (old && !other) return;
      const [mine, theirs] = [`Goblin ${word()}`, `Goblin ${word()}`];
      await prepare(run, node);
      const was = old && there.text.value;
      if (!await put(run, text, mine) || !send.isConnected || send.disabled) return;
      await run.step(`Type "${mine}" into "${name}"`);
      run.keeping = { mark: null, dates: [], old: "", stage: "none" };
      run.typed({ value: mine, name, names: [field, name], rule: "has to stay", pair: { value: null } });
      const { no, said } = await submit(run, send);
      run.typed(null);
      if (no || !(run.took || run.savedAt || said.some((l) => praises(l)))) return;
      if (!there.text.isConnected || !there.send.isConnected) Object.assign(there, { text: every("input,textarea", doc).find((f) => (f.name || f.id) === field), send: every(send.localName, doc).find((b) => label(b) === button) });
      if (!there.text || !there.send) return;
      // a page that hears about the change and catches up is doing its job
      if (old && there.text.value !== was) return;
      const target = old ? there.other : there.text, seen = new Set(lines(doc).map((l) => l.line));
      for (const f of there.text.form ? [...there.text.form.elements] : []) if (f !== target && isTypable(f) && f.required && !f.value) run.write(f, sane(f));
      await run.step(`Type "${theirs}" into "${label(target)}" in the second tab, and click "${button}" there`);
      await run.sprite.goTo({ left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 });
      run.write(target, theirs);
      await sleep(60);
      if (there.send.disabled) return;
      there.send.click();
      await sleep(900);
      if (run.stopped || lines(doc).some((l) => visible(l.owner) && !seen.has(l.line) && (objects(l.line) || regrets(l.line)))) return;
      const after = await run.sprite.tab(href);
      if (!after) return;
      const input = (id) => every("input,textarea", after).find((f) => (f.name || f.id) === id);
      const has = (mark) => lines(after).some((l) => l.line.includes(mark)) || every("input,textarea", after).some((f) => f.value === mark);
      for (let i = 0; i < 16 && !run.stopped && !has(theirs); i++) await sleep(150);
      await sleep(250);
      if (run.stopped || !has(theirs) || has(mine)) return;
      const detail = `He opened the page twice. In the first tab he saved "${mine}", and then in the second one "${theirs}". Only the second is left.`;
      if (!old && input(field)?.value === theirs) return;
      if (!old) return run.notice({ kind: "overwrite", message: `Using "${button}" in two tabs keeps only what the last one added`, detail, key: `tabs ${button}` });
      if (input(field)?.value === was) run.notice({ kind: "overwrite", message: `Saving "${label(other)}" in a second tab undoes what was saved in "${name}"`, detail, key: `tabs ${button}` });
    }
  };

  return { clash, saved, odd, single, tabs, forms, prepare, put, submit, word, ENTRY };
})();
