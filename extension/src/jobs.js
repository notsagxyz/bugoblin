// the everyday jobs of an app: the right row gets edited, cancel cancels and everything he saves comes back
globalThis.BugoblinJobs ??= (() => {
  const { SKIP, sleep, short, label, starred, isTypable, visible, all: every, candidates, lines, shown, card, texts, still } = globalThis.BugoblinDom;
  const { hintOf, isNumeric, dated, meaning, objects, regrets, complains, praises, sane } = globalThis.BugoblinProbes;
  const { forms, prepare, put, submit, word, ENTRY } = globalThis.BugoblinForms;
  const { MONEY } = globalThis.BugoblinChecks;
  const EDIT = /\b(edit|modify|rename|editar|modificar)\b|pencil|^[✏✎]/i, DROP = /\b(delete|remove|eliminar|borrar|quitar)\b|trash|^[🗑]/iu;
  const CANCEL = /^\W*(cancel|discard|close|never ?mind|cancelar|descartar|cerrar)\b|^[×✕✖x]$/i, NEW = /^\W*(new|add|create|nuev[oa]|agregar|añadir|crear)\b/i, SURE = /^\W*(yes|ok|confirm|delete|remove|s[ií]|confirmar|eliminar|borrar)\b/i;
  const SECRET = /search|coupon|promo|captcha|card|\bcv[cv]|token|api.?key|secret/;
  const KEEPS = /\b(save|update|apply|guardar|actualizar|aplicar)\b/i;
  const TOUCHY = /delete|disable|deactivat|maintenance|suspend|terms|agree|accept|eliminar|desactivar|acepto/i;
  const OVER = "dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true],[class*=modal i],[class*=dialog i]";
  const left = (run) => run.end - performance.now();
  const same = (a, b) => String(a).replace(/\s+/g, " ").trim().toLowerCase() === String(b).replace(/\s+/g, " ").trim().toLowerCase();
  const alike = (a, b) => same(a, b) || (Math.min(a.length, b.length) > 3 && (a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase())));
  const buttons = (doc) => every("button,a,[role=button],input[type=submit],input[type=button]", doc).filter((b) => visible(b) && !b.matches(SKIP));
  const fieldsIn = (doc) => every("input,textarea,select", doc).filter((f) => visible(f) && !f.matches("[type=hidden],[type=file],[type=submit],[type=button],[type=reset],[type=radio],[data-bugoblin-ignore] *"));
  const keyOf = (f) => f.name || f.id || label(f);
  const read = (f) => f.matches("[type=checkbox]") ? f.checked : f.matches("select") ? f.selectedOptions[0]?.text.trim() ?? "" : f.value;

  // what a row says, without the words on its buttons
  function says(node) {
    const names = [...node.querySelectorAll("button,a,[role=button],select")].map((b) => b.innerText.trim()).filter((t) => t && (EDIT.test(t) || DROP.test(t) || t.length < 3));
    return texts(node).map((t) => names.reduce((s, n) => s.replace(n, ""), t).trim()).filter((t) => /[\p{L}\d]/u.test(t));
  }
  function rows(re, doc = document) {
    const groups = new Map();
    for (const el of candidates(doc)) {
      if (!el.matches("button,a,[role=button],i,svg") || !re.test(`${label(el)} ${el.title ?? ""}`) || el.closest("nav,header")) continue;
      let node = card(el)?.node, facts = node && says(node);
      // a table with one button in each cell
      while (node && !facts.length) { node = card(node)?.node; facts = node && says(node); }
      if (!facts?.length) continue;
      const group = groups.get(node.parentElement) ?? groups.set(node.parentElement, new Map()).get(node.parentElement);
      if (!group.has(node)) group.set(node, { el, node, facts });
    }
    const all = [...([...groups.values()].sort((a, b) => b.size - a.size)[0]?.values() ?? [])];
    for (const row of all) row.own = row.facts.filter((f) => f.length > 2 && !all.some((r) => r !== row && r.facts.includes(f)));
    return all;
  }
  const named = (row) => row.own.find((f) => /\p{L}{2}/u.test(f)) ?? row.own[0];
  // the only row left after a search has nothing to be compared with
  function again(re, { own, node }, doc = document) {
    const fits = (facts) => own.every((f) => facts.includes(f)), found = rows(re, doc).find((r) => fits(r.facts));
    if (found) return found;
    for (const el of candidates(doc)) {
      const home = re.test(`${label(el)} ${el.title ?? ""}`) && el.parentElement?.closest(node.localName + (node.classList[0] ? `.${CSS.escape(node.classList[0])}` : ""));
      if (home && fits(says(home))) return { el, node: home, facts: says(home), own };
    }
    return null;
  }

  // a position in the list is only wrong once the list has moved
  async function shuffle(run, row) {
    const search = every("input").find((f) => isTypable(f) && !f.matches(SKIP) && visible(f) && !f.closest(OVER) && (f.type === "search" || /search|filter|buscar/.test(hintOf(f))));
    if (search) {
      const undo = async () => { if (search.isConnected && search.value) { run.write(search, ""); await sleep(350); } };
      await run.step(`Type "${named(row)}" into "${label(search)}"`);
      run.write(search, named(row));
      await sleep(400);
      for (let i = 0; i < 15 && run.flying && !run.stopped; i++) await sleep(100);
      return undo;
    }
    const sort = every("select").find((s) => visible(s) && !s.matches(SKIP) && /sort|order|orden/.test(hintOf(s))), option = sort?.selectedIndex === 0 && [...sort.options].findLast((o) => !o.selected && !o.disabled);
    if (option) {
      await run.step(`Choose "${short(option.text)}" in "${label(sort)}"`);
      sort.value = option.value;
      for (const type of ["input", "change"]) sort.dispatchEvent(new Event(type, { bubbles: true }));
      await sleep(400);
    }
    return async () => {};
  }
  const snap = () => new Map(fieldsIn().map((f) => [f, read(f)]));
  // the form that came up, or the one that was there and got other values
  async function opened(run, before) {
    for (let i = 0; i < 20 && !run.stopped; i++) {
      await sleep(100);
      const form = forms(run).find(({ fields }) => fields.some((f) => !before.has(f) || before.get(f) !== read(f)));
      if (form && (i > 2 && form.fields.some((f) => f.value) || i > 8)) return form;
    }
    return null;
  }
  const around = ({ node }) => node.closest(OVER) ?? node;
  const canceller = (form) => buttons().find((b) => around(form).contains(b) && CANCEL.test(label(b)));
  async function shut(run, form) {
    const button = canceller(form);
    if (button) await run.click(button, true); else run.key(form.fields[0] ?? form.node, "Escape", 27);
    await sleep(500);
    return !form.fields.some((f) => f.isConnected && visible(f));
  }
  const holds = (form, facts) => facts.some((f) => form.fields.some((x) => x.value && alike(String(read(x)), f)));
  function mistaken(form, row, all) {
    if (holds(form, row.own)) return null;
    return all.find((r) => r !== row && r.own.some((f) => f.length > 3 && holds(form, [f]))) ?? null;
  }
  const WHY = "The list was searched or sorted first, so the positions had changed.";
  const others = (run, re) => rows(re).filter((r) => r.own.length && (!run.guest || r.facts.some((f) => /goblin/i.test(f))));
  const place = () => location.pathname;

  // edit one, change your mind, and start a new one
  const edit = {
    name: "edit",
    recall(run, { key }) { return this.target(run, key); },
    target(run, key = `edit ${place()}`) {
      const all = others(run, EDIT), row = all.length > 1 && all.at(-1);
      return row ? { row, all, key } : null;
    },
    pick(run) { return left(run) < 8000 || run.detour || run.played.has(`edit ${place()}`) ? null : this.target(run); },
    async play(run, { row, all, key }) {
      run.played.add(key);
      const undo = await shuffle(run, row), here = again(EDIT, row);
      if (!here || run.stopped) return undo();
      const name = label(here.el), who = named(row), before = snap();
      await run.walk(here.el);
      await run.step(`Click "${short(name)}" of "${short(who)}"`);
      await run.click(here.el, true);
      if (run.going) { run.editing = { name, who, own: row.own, all: all.filter((r) => r !== row).map(({ own }) => ({ own })) }; return run.follow(); }
      let form = await opened(run, before);
      if (!form) return undo();
      if (this.judge(run, form, { name, who, own: row.own, all: all.filter((r) => r !== row) })) {
        await shut(run, form);
        await undo();
        // in its own place the same button may still work, and there is more to try
        const back = again(EDIT, row), now = snap();
        if (!back || run.stopped) return;
        await run.walk(back.el);
        await run.step(`Click "${short(name)}" of "${short(who)}"`);
        await run.click(back.el, true);
        form = await opened(run, now);
        if (!form) return;
      }
      const cancel = canceller(form), field = form.fields.find((f) => f.matches("input[type=text],input:not([type]),textarea") && !dated(f) && !isNumeric(f) && holds({ fields: [f] }, row.own));
      if (!cancel || !field) { await shut(run, form); return undo(); }
      const old = field.value, mark = `Goblin ${word()}`, button = label(cancel);
      await run.step(`Type "${mark}" into "${label(field)}" and click "${button}"`);
      await put(run, field, mark);
      if (!await shut(run, form)) { if (field.isConnected) await put(run, field, old); return undo(); }
      await undo();
      const kept = lines().some((l) => visible(l.owner) && l.line.includes(mark));
      if (kept) run.notice({ kind: "cancel", message: `"${button}" keeps the change: "${short(old)}" is now "${mark}"`, detail: "The form was closed without saving.\nEdit a copy, and only put it in the list once it is saved.", key: `cancel ${button}` });
      const add = buttons().find((b) => NEW.test(label(b)) && !b.closest("form,nav") && !card(b)?.node.contains(b.closest("tr,li")) && !/cart|basket|carrito/i.test(label(b)));
      if (!add || run.stopped) return;
      const then = snap(), title = label(add);
      await run.walk(add);
      await run.step(`Click "${title}"`);
      await run.click(add, true);
      const blank = await opened(run, then);
      if (!blank) return;
      const keys = new Set(form.fields.map(keyOf)), stale = blank.fields.find((f) => keys.has(keyOf(f)) && isTypable(f) && f.value.length > 2 && (f.value === mark || row.own.some((o) => same(o, f.value))));
      if (stale) run.notice({ kind: "stale", el: stale, message: `"${title}" opens with the data of "${short(who)}" still in it`, detail: `"${label(stale)}" says "${short(stale.value)}".`, key: `stale ${title}` });
      await run.shot();
      await shut(run, blank);
    },
    judge(run, form, { name, who, own, all }, why = WHY) {
      const other = mistaken(form, { own }, all);
      if (other) run.notice({ kind: "item", el: form.fields[0], message: `"${short(name)}" of "${short(who)}" opens "${short(named(other))}"`, detail: why, key: `item ${name}` });
      return !!other;
    },
    // the form was on a page of its own
    async arrive(run) {
      const state = run.editing;
      run.editing = null;
      const form = await opened(run, new Map());
      if (form) this.judge(run, form, state);
    }
  };

  // another value of the same shape, so the form has no reason to say no
  function twist(f, w, plain) {
    const old = read(f), hint = hintOf(f);
    if (f.matches(SKIP) || f.type === "password" || SECRET.test(hint) || TOUCHY.test(label(f))) return null;
    if (f.matches("[type=checkbox]")) return !old;
    if (f.matches("select")) return [...f.options].find((o) => !o.selected && !o.disabled && o.value && o.text.trim())?.text.trim() ?? null;
    if (dated(f) || !isTypable(f) || !old.trim()) return null;
    if (isNumeric(f)) {
      const by = f.step === "any" ? 0.01 : Number(f.step) || 1, n = Math.floor(Number(old)), part = by < 1 ? Math.floor(0.75 / by + 1e-9) * by : 0;
      return [n + 1 + part, n - 1 + part, n + part].map((v) => Number(v.toFixed(6))).filter((v) => v !== Number(old) && v >= (f.min === "" ? 0 : Number(f.min)) && v <= (f.max === "" ? Infinity : Number(f.max))).map(String)[0] ?? null;
    }
    const kind = meaning(f), digits = old.replace(/\D/g, "").length;
    if (kind === "email") return `goblin.${w.toLowerCase()}@example.com`;
    if (kind === "url") return null;
    if (kind === "tel" || digits > old.length / 2) {
      const next = old.replace(/\d(?=\D*$)/, (d) => (Number(d) + 1) % 10);
      return /^\d{4,}$/.test(old) && /zip|post/.test(hint) ? next.replace(/^\d/, "0") : next;
    }
    const fancy = `Zoë O'${w} & Sons`;
    return !plain && !(f.maxLength > 0 && f.maxLength < fancy.length) && !f.pattern ? fancy : `Goblin ${w}`;
  }
  async function set(run, f, value) {
    if (f.matches("[type=checkbox]")) { if (f.checked !== value) f.click(); await sleep(30); return f.checked === value; }
    if (f.matches("select")) {
      const option = [...f.options].find((o) => o.text.trim() === value);
      if (!option) return false;
      f.value = option.value;
      for (const type of ["input", "change"]) f.dispatchEvent(new Event(type, { bubbles: true }));
      await sleep(30);
      return read(f) === value;
    }
    return put(run, f, value);
  }
  const say = (v) => v === true ? "on" : v === false ? "off" : `"${short(v)}"`;
  // changes everything in the form and presses save. What comes back is judged on a fresh copy of the page
  async function change(run, form, state) {
    const all = fieldsIn().filter((f) => form.node.contains(f));
    for (const plain of [false, true]) {
      const w = word(), items = [];
      for (const f of all) {
        if (!f.isConnected) return;
        const old = plain ? state.was.get(keyOf(f)) ?? read(f) : read(f);
        const value = twist(f, w, plain);
        if (value === null) continue;
        if (!await set(run, f, value)) { await set(run, f, old); continue; }
        items.push({ key: keyOf(f), name: label(f), old, value, typed: isTypable(f), number: isNumeric(f), digits: meaning(f) === "tel" });
      }
      if (!items.length || !form.send.isConnected || form.send.disabled) return;
      if (form.node.matches("form") && !form.node.noValidate && !form.node.checkValidity()) return;
      state.was = new Map(items.map((i) => [i.key, i.old]));
      await run.step(`Change ${items.length === 1 ? `"${items[0].name}"` : `${items.length} fields`}: ${short(items.map((i) => `"${i.name}" to ${say(i.value)}`).join(", "), 160)}`);
      const kept = { ...state, was: undefined, items, word: w, button: label(form.send) };
      run.checking = kept;
      run.typed({ value: w, name: items[0].name, names: [], rule: "has to stay", pair: { any: true } });
      const { no, said } = await submit(run, form.send);
      run.typed(null);
      run.checking = null;
      if (run.stopped) return;
      const cheer = said.find((l) => praises(l));
      if (!no && !said.some((l) => !praises(l) && (objects(l) || regrets(l)))) {
        const proof = cheer ? `The page said: ${short(cheer, 80)}` : run.took ? `The server accepted it in ${run.took}` : run.savedAt ? "The page kept it in the browser storage" : null;
        if (proof) await verify(run, { ...kept, proof });
        return items;
      }
      if (!all.some((f) => f.isConnected && visible(f))) return;
    }
  }
  async function verify(run, { href, items, word: w, button, proof, row }) {
    await run.step("Open the page again to see what was saved");
    const doc = await run.sprite.tab(href);
    if (!doc || run.stopped) return run.sprite.putPhoneAway();
    const find = () => { const all = fieldsIn(doc).filter((f) => !f.closest("[role=search]")); return items.map((i) => ({ ...i, now: all.filter((f) => keyOf(f) === i.key) })).filter((i) => i.now.length === 1).map((i) => ({ ...i, now: read(i.now[0]) })); };
    const fits = (i) => i.number ? Number(i.now) === Number(i.value) : i.digits ? String(i.now).replace(/\D/g, "") === i.value.replace(/\D/g, "") : typeof i.value === "boolean" ? i.now === i.value : same(i.now, i.value);
    let got = [], pressed = false;
    for (let i = 0; i < 25 && !run.stopped; i++) {
      await sleep(120);
      got = find();
      if (got.some(fits) || (!row && !got.length && i > 8 && fieldsIn(doc).length)) break;
      if (row && !pressed && i > 2) {
        const line = rows(EDIT, doc).find((r) => r.facts.some((f) => f.toLowerCase().includes(w.toLowerCase())));
        if (line) { line.el.click(); pressed = true; i = 0; }
      }
    }
    await sleep(200);
    got = find();
    run.sprite.putPhoneAway();
    // nothing filled in means the form is only for new things
    const written = got.filter((i) => i.typed && !i.number);
    if (run.stopped || !got.length || got.every((i) => i.now === "" || i.now === false) || (written.length && written.every((i) => i.now === "")) || (row && !pressed && !got.some(fits))) return;
    const wrong = got.filter((i) => !fits(i)), detail = `He pressed "${button}". ${proof}.`;
    if (wrong.length === got.length && got.length > 1 && wrong.every((i) => same(i.now, i.old))) return run.notice({ kind: "unsaved", message: `What he changes with "${button}" is gone after a reload`, detail, key: `unsaved ${button}` });
    for (const i of wrong.slice(0, 6)) {
      if (same(i.now, i.old)) run.notice({ kind: "unsaved", message: `"${i.name}" goes back to ${say(i.old)} after a reload`, detail: `He changed it to ${say(i.value)}. ${detail}\nThe rest of the form was ${wrong.length < got.length ? "saved" : "lost too"}.`, key: `unsaved ${i.name}` });
      else if (i.now !== "" && (i.number || i.digits || /^\d+$/.test(i.value) || String(i.now).toLowerCase().includes(w.toLowerCase()))) run.notice({ kind: "mangled", message: `"${i.name}" comes back as ${say(i.now)} instead of ${say(i.value)}`, detail, key: `mangled ${i.name}` });
    }
  }
  const save = {
    name: "save",
    recall(run, { key }) { return this.target(run, key); },
    target(run, key = `save ${place()}`) {
      const all = others(run, EDIT), row = all.length > 1 && (all.find((r) => r.facts.some((f) => /goblin/i.test(f))) ?? all[0]);
      return row ? { row, all, key } : null;
    },
    pick(run) { return left(run) < 9000 || run.detour || run.played.has(`save ${place()}`) ? null : this.target(run); },
    async play(run, { row, all, key }) {
      run.played.add(key);
      const before = snap(), href = location.href, name = label(row.el);
      await run.walk(row.el);
      await run.step(`Click "${short(name)}" of "${short(named(row))}"`);
      await run.click(row.el, true);
      if (run.going) return run.follow();
      const form = await opened(run, before);
      if (!form) return;
      // whatever opened can still be changed and saved
      const other = edit.judge(run, form, { name, who: named(row), own: row.own, all: all.filter((r) => r !== row) }, "");
      if (other ? run.guest : !holds(form, row.own)) return shut(run, form);
      await change(run, form, { href, row: true, was: new Map() });
      if (form.fields.some((f) => f.isConnected && visible(f))) await shut(run, form);
    }
  };

  // a page that is one big form, like settings or a profile
  const whole = {
    name: "whole",
    all: (run) => forms(run).filter(({ node, fields, send }) => !node.closest(OVER) && KEEPS.test(label(send)) && !fields.some((f) => f.type === "password")).map((form) => {
      const inside = fieldsIn().filter((f) => form.node.contains(f)), filled = inside.filter((f) => isTypable(f) && (run.first.get(f) ?? f.value).trim());
      return { ...form, size: inside.length, filled: filled.length, wordy: filled.some((f) => !isNumeric(f)), key: `whole ${place()} ${inside.map(keyOf).join()}` };
    }).filter((f) => f.size > 1 && f.wordy && f.filled >= f.fields.length / 2),
    recall(run, { key }) { return this.all(run).find((f) => f.key === key); },
    pick(run) { return run.guest || left(run) < 9000 || run.detour ? null : this.all(run).find((f) => !run.played.has(f.key)) ?? null; },
    async play(run, { key, ...form }) {
      run.played.add(key);
      const old = new Map(fieldsIn().filter((f) => form.node.contains(f)).map((f) => [f, isTypable(f) ? run.first.get(f) ?? f.value : read(f)]));
      for (const [f, value] of old) if (isTypable(f) && f.value !== value) await put(run, f, value);
      await run.walk(form.fields[0] ?? form.node);
      if (!await change(run, form, { href: location.href, was: new Map() }) || run.stopped || !form.send.isConnected) return;
      // these are somebody's settings, so they go back to what they were
      for (const [f, value] of old) if (f.isConnected && read(f) !== value) await set(run, f, value);
      await run.rest();
      await run.click(form.send, true);
      await sleep(400);
    }
  };

  const NOUN = /^(people|personas|items?|results?|total|rows?|records?|entries|elementos?|resultados?|registros?)$/i;
  // "12 customers" or "Customers (12)", when the list has twelve
  const counters = (n) => lines().filter((l) => visible(l.owner) && l.line.length < 40 && !card(l.owner)).filter((l) => {
    const found = l.line.match(/^(\d+) (\p{L}+)\b/u) ?? l.line.match(/^(\p{L}+):? \(?(\d+)\)?$/u), noun = found?.slice(1).find((x) => !/\d/.test(x));
    // any other number has to be all there is in the line
    return found && (found.slice(1).some((x) => Number(x) === n) || found[0] === l.line) && (NOUN.test(noun) || every("h1,h2,h3").some((h) => h.innerText.toLowerCase().includes(noun.toLowerCase().slice(0, -1))));
  });
  const drop = {
    name: "drop",
    recall(run, { key }) { return this.target(run, key); },
    target(run, key = `drop ${place()}`) {
      const all = rows(DROP), some = all.filter((r) => r.own.length), row = all.length > 2 && (some.slice(1).find((r) => r.facts.some((f) => /goblin/i.test(f))) ?? some.at(-1));
      return row ? { row, all, key } : null;
    },
    pick(run) { return run.guest || left(run) < 7000 || run.detour || run.played.has(`drop ${place()}`) ? null : this.target(run); },
    async play(run, { row, all, key }) {
      run.played.add(key);
      const href = location.href, who = named(row), count = counters(all.length), undo = await shuffle(run, row), here = again(DROP, row);
      if (!here || run.stopped) return undo();
      const name = label(here.el), asked = new Set(every(OVER).filter(visible)), { denied } = run, seen = new Set(shown());
      await run.walk(here.el);
      await run.step(`Click "${short(name)}" of "${short(who)}"`);
      await run.click(here.el, true);
      if (run.going) return run.follow();
      await sleep(300);
      const ask = every(OVER).find((d) => visible(d) && !asked.has(d)), yes = ask && buttons().find((b) => ask.contains(b) && SURE.test(label(b)));
      if (yes) { await run.step(`Click "${label(yes)}"`); await run.click(yes, true); }
      for (let i = 0; i < 20 && !run.stopped && (run.flying || again(DROP, row)); i++) await sleep(100);
      await undo();
      await sleep(300);
      if (run.stopped || run.denied !== denied || shown().some((l) => !seen.has(l) && regrets(l))) return;
      const now = rows(DROP), stays = now.some((r) => row.own.every((f) => r.facts.includes(f)));
      const gone = all.filter((a) => a !== row && !now.some((r) => a.facts.every((f) => r.facts.includes(f))));
      if (now.length !== all.length - 1) return;
      const late = count.find((l) => l.owner.isConnected && visible(l.owner) && l.owner.innerText.replace(/\s+/g, " ").trim() === l.line);
      if (late) run.notice({ kind: "wrong", el: late.owner, message: `The page still says "${late.line}" after removing one`, key: `count ${still(late.line)}` });
      if (stays) {
        if (gone.length === 1) run.notice({ kind: "item", message: `"${short(name)}" of "${short(who)}" removes "${short(named(gone[0]))}"`, detail: WHY, key: `item ${name}` });
        return;
      }
      const doc = await run.sprite.tab(href);
      for (let i = 0; doc && i < 15 && !run.stopped && !rows(DROP, doc).length; i++) await sleep(120);
      const back = doc && again(DROP, row, doc);
      run.sprite.putPhoneAway();
      if (back && !run.stopped) run.notice({ kind: "unsaved", message: `"${short(who)}" is back after a reload`, detail: `He removed it with "${short(name)}" and it left the list.`, key: `unsaved ${name}` });
    }
  };

  const INSIDE = /\b(log ?out|sign ?out|log ?off|cerrar sesi[oó]n|salir)\b/i, HELLO = /\b(welcome( back)?|signed in|logged in|dashboard|bienvenid[oa])\b/i;
  // nobody with this name has an account here
  const door = {
    name: "door",
    all: (run) => forms(run).filter(({ fields, send }) => ENTRY.test(label(send)) && !/sign ?up|regist|create|crear/i.test(label(send)) && fields.length < 4 && fields.filter((f) => f.type === "password").length === 1).map((f) => ({ ...f, key: `door ${place()}` })),
    recall(run, { key, what }) { const form = this.all(run)[0]; return form && { ...form, key, what }; },
    pick(run) {
      if (run.guest || left(run) < 4000 || run.detour) return null;
      const form = this.all(run)[0];
      if (!form) return null;
      const what = ["stranger", "sql"].find((w) => !run.played.has(`${form.key} ${w}`));
      return what ? { ...form, what } : null;
    },
    async play(run, { node, fields, send, key, what }) {
      run.played.add(`${key} ${what}`);
      const secret = fields.find((f) => f.type === "password"), user = fields.find((f) => f !== secret && isTypable(f)), w = word().toLowerCase(), trick = "' OR 1=1 -- ";
      await prepare(run, node);
      const who = what === "sql" ? trick : !user || meaning(user) === "email" ? `nobody.${w}@example.com` : `nobody_${w}`, pass = what === "sql" ? trick : `Wrong-${w}-99`;
      if (user) await put(run, user, who);
      await put(run, secret, pass);
      if (node.matches("form") && !node.noValidate && !node.checkValidity()) return;
      await run.walk(secret);
      await run.step(user ? `Log in as "${who}", who does not exist, with the password "${pass}"` : `Log in with the password "${pass}"`);
      const bug = what === "sql"
        ? { kind: "sql", message: `Typing ${trick.trim()} as the password logs you in`, key: "sql login" }
        : { kind: "door", message: user ? "He logged in with an account that does not exist" : "He logged in with a made-up password", key: "door" };
      run.typed(null);
      run.knocking = { ...bug, detail: `He used ${user ? `"${who}" and ` : ""}"${pass}".`, before: shown(), out: buttons().some((b) => INSIDE.test(label(b))), key: `${key} sql`, id: bug.key };
      const { no } = await submit(run, send);
      const { knocking } = run;
      run.knocking = null;
      if (no || run.stopped || !knocking) return;
      await sleep(300);
      if (!(secret.isConnected && visible(secret))) this.judge(run, knocking);
      await run.shot();
    },
    judge(run, { before, out, key, id, detail, ...bug }) {
      const now = shown();
      if (every("input[type=password]").some(visible) || now.some((l) => !before.includes(l) && !HELLO.test(l) && (objects(l) || regrets(l)))) return;
      const proof = now.find((l) => !before.includes(l) && HELLO.test(l)) ?? (!out && buttons().map(label).find((l) => INSIDE.test(l)));
      if (!proof) return;
      run.played.add(key);
      run.notice({ ...bug, key: id, detail: `${detail}\nThe page now shows: ${short(proof, 120)}` });
    },
    async arrive(run, status) {
      const { knocking } = run;
      run.knocking = null;
      await sleep(300);
      if (!(status >= 400) && !run.stopped) this.judge(run, knocking);
    }
  };

  const LESS = /^[-−–]$|\b(decrease|decrement|one less|less|minus|reduce|disminuir|restar|menos)\b/i, PEOPLE = /\b(quantity|qty|guests?|adults?|child(ren)?|people|persons?|tickets?|seats?|rooms?|nights?|cantidad|personas|adultos|entradas|noches)\b/i;
  // a minus button next to a number
  const minus = {
    name: "minus",
    all() {
      const found = [];
      for (const el of candidates()) {
        if (!el.matches("button,[role=button]") || !LESS.test(label(el))) continue;
        const home = el.parentElement, count = () => {
          const input = home.querySelector("input"), leaf = input ? null : [...home.children].find((c) => /^[-−]?\d{1,3}$/.test(c.textContent.trim()));
          return input ? Number(input.value) : leaf ? Number(leaf.textContent.replace("−", "-")) : null;
        };
        if (count() === null || Number.isNaN(count())) continue;
        const about = (home.parentElement ?? home).innerText;
        if (!PEOPLE.test(`${about} ${label(el)}`) && !every("p,span,b,strong,div,td").some((e) => !e.firstElementChild && MONEY.test(e.textContent) && visible(e))) continue;
        found.push({ el, count, name: short((says(home.parentElement ?? home).find((t) => /\p{L}{3}/u.test(t)) ?? label(el)).replace(/[$€£¥]?\s?[-−]?\d[\d.,]*/g, "").replace(/[\s×x*:+−-]+$/, "")) });
      }
      return found.map((m) => ({ ...m, key: `minus ${place()} ${m.name}` }));
    },
    recall(run, { key }) { return this.all().find((m) => m.key === key); },
    pick(run) { return left(run) < 3000 || run.detour || (run.plays.get("minus") ?? 0) > 2 ? null : this.all().find((m) => m.count() >= 0 && m.count() < 6 && !run.played.has(m.key)) ?? null; },
    async play(run, { el, key, name }) {
      run.played.add(key);
      const find = () => this.all().find((m) => m.key === key);
      let times = 0, end = null;
      await run.walk(el);
      await run.step(`Click ${run.called(el)} until there is nothing left`);
      for (; times < 8 && !((end = find())?.count() < 0); times++) {
        if (!end || end.el.disabled || run.stopped) return;
        await run.click(end.el, true);
        await sleep(220);
      }
      if (!(end?.count() < 0)) return;
      run.notice({ kind: "limit", el: end.el, message: `The amount of "${name}" goes below zero: ${end.count()}`, detail: `He pressed "${label(end.el)}" ${times} times.`, key: `below ${place()}` });
      await run.shot();
    }
  };

  // the form loaded another page, so what it says there counts
  async function arrive(run, status) {
    const { checking } = run;
    run.checking = null;
    await sleep(300);
    const said = shown(), cheer = said.find((l) => praises(l));
    if (status >= 400 || run.stopped || (!cheer && said.some((l) => objects(l) || regrets(l)))) return;
    await verify(run, { ...checking, proof: cheer ? `The page said: ${short(cheer, 80)}` : `It went on to ${location.pathname}` });
  }

  // what he was in the middle of when the page changed
  async function resume(run, status) {
    if (run.editing) await edit.arrive(run);
    if (run.checking) await arrive(run, status);
    if (run.knocking) await door.arrive(run, status);
  }

  return { edit, save, whole, drop, door, minus, resume };
})();
