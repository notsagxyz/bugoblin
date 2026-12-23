// whatever has to do with money: quantities, coupons and amounts with a comma
globalThis.BugoblinShop ??= (() => {
  const { SKIP, risky, sleep, short, label, isTypable, visible, all: every, lines: written, shown, texts } = globalThis.BugoblinDom;
  const { hintOf, isNumeric, objects, regrets, complains, brokenRule } = globalThis.BugoblinProbes;
  const { bill, sums, total } = globalThis.BugoblinChecks;
  const { forms, prepare, put, submit } = globalThis.BugoblinForms;
  const left = (run) => run.end - performance.now();
  const buttons = (root = null) => (root ? [...root.querySelectorAll("button,[role=button],input[type=submit],input[type=button]")] : every("button,[role=button],input[type=submit],input[type=button]")).filter((b) => !b.matches(SKIP) && visible(b) && !risky(b));
  const money = (n) => n.toFixed(2);

  const ROW = "li,tr,article,[role=listitem],[role=row],[class*=item i],[class*=row i],[class*=line i],[class*=product i]";
  const QUANTITY = /\bqty\b|quantity|cantidad|units|unidades/, PRICE = /[$€£¥]\s?\d|\d\s?[$€£¥]/;
  const MORE = /^\+$|\b(increase|increment|one more|aumentar|sumar)\b/i, LESS = /^[-−–]$|\b(decrease|decrement|one less|reduce|disminuir|restar)\b/i, ADD = /\b(add|buy|agregar|añadir|comprar)\b/i;

  // the lines of a cart where the amount can change
  function lines() {
    const found = [], homes = new Set();
    for (const el of [...every("input,select").filter((e) => QUANTITY.test(hintOf(e))), ...buttons().filter((b) => MORE.test(label(b)))]) {
      const home = el.closest(ROW);
      if (!home || homes.has(home) || el.matches(SKIP) || !visible(el) || el.closest("nav,header")) continue;
      const inside = buttons(home), worth = texts(home).some((t) => PRICE.test(t) && /[1-9]/.test(t));
      if (!worth || inside.some((b) => ADD.test(label(b)) && !MORE.test(label(b)))) continue;
      const typed = el.matches("input,select"), less = inside.find((b) => LESS.test(label(b)));
      if (!typed && !less) continue;
      homes.add(home);
      const name = written().find(({ owner, line }) => home.contains(owner) && !owner.closest("button,label,select") && /\p{L}{3}/u.test(line) && !PRICE.test(line))?.line ?? label(el);
      found.push({ home, name: short(name), el: typed ? el : null, more: typed ? null : el, less });
    }
    return found;
  }
  const cart = {
    name: "cart",
    all: () => bill()?.value > 0 ? lines().map((l) => ({ ...l, key: `cart ${location.pathname} ${l.name}` })) : [],
    recall(run, { key }) { return this.all().find((l) => l.key === key); },
    pick(run) {
      if (left(run) < 7000 || run.detour || run.played.has(`cart ${location.pathname}`)) return null;
      return this.all().find((l) => !run.played.has(l.key)) ?? null;
    },
    async play(run, { key, name, home }) {
      run.played.add(key);
      const find = () => this.all().find((l) => l.key === key), start = bill(), before = new Set(shown());
      const change = async (by) => {
        const line = find();
        if (!line) return null;
        const was = bill().value, said = line.home.innerText;
        const control = line.el ?? (by > 0 ? line.more : line.less);
        if (control.disabled) return null;
        const now = line.el && Number(line.el.value), next = String(now + by);
        if (line.el && (!Number.isInteger(now) || (line.el.max && now + by > Number(line.el.max)) || (line.el.matches("select") && ![...line.el.options].some((o) => o.value === next)))) return null;
        await run.walk(control);
        await run.step(line.el ? `Change "${label(line.el)}" of "${name}" to ${next}` : `Click ${run.called(control)}`);
        if (line.el?.matches("select")) { line.el.value = next; for (const type of ["input", "change"]) line.el.dispatchEvent(new Event(type, { bubbles: true })); }
        else if (line.el) { run.write(line.el, next); run.blur(line.el); }
        else await run.click(control, true);
        await sleep(200);
        const update = line.el && bill()?.value === was && buttons().find((b) => /^(update|recalculate|refresh|actualizar|recalcular)\b/i.test(label(b)));
        if (update) await run.click(update, true);
        for (let i = 0; i < 14 && !run.stopped && (run.flying || !bill() || bill().value === was); i++) await sleep(100);
        await sleep(200);
        const after = find();
        return after && bill() && { pay: bill(), took: after.el ? after.el.value === next : after.home.innerText !== said };
      };
      const up = await change(1);
      if (!up || run.stopped) return;
      const news = shown().filter((l) => !before.has(l));
      if (!up.took || news.some((l) => objects(l) || regrets(l) || complains(l))) return;
      const stays = Math.abs(up.pay.value - start.value) < 0.005;
      if (stays) return run.notice({ kind: "wrong", message: `The total stays at ${start.text} after adding one more "${name}"`, key: "cart stays" });
      if (up.pay.value < start.value) return run.notice({ kind: "wrong", message: `The total goes down from ${start.text} to ${up.pay.text} after adding one more "${name}"`, key: "cart down" });
      for (const bug of [...total(), ...sums()]) run.notice({ ...bug, detail: `${bug.detail}\nAfter adding one more "${name}".` });
      const down = await change(-1);
      if (down?.took && !run.stopped && Math.abs(down.pay.value - start.value) >= 0.005) run.notice({ kind: "wrong", message: `The total was ${start.text}, and after adding one more "${name}" and taking it away it is ${down.pay.text}`, key: "cart back" });
      if (home) run.played.add(`cart ${location.pathname}`);
    }
  };

  const COUPON = /coupon|promo|voucher|discount.?code|gift.?code|cupon|codigo.{0,4}descuento/, APPLY = /^(apply|redeem|use|add|ok|go|aplicar|canjear|usar)\b/i;
  const FAKE = "GOBLIN-FAKE-99", COMMON = ["SAVE10", "WELCOME10", "DISCOUNT10"];
  // the codes the shop itself is showing around
  const advertised = () => [...new Set(shown().flatMap((l) => [...l.matchAll(/\b(?:code|coupon|promo|use|with|cup[oó]n|c[oó]digo)\b\W{0,4}([A-Z][A-Z0-9-]{3,15})\b/gi)].map((m) => m[1]).filter((c) => c === c.toUpperCase())))];
  const couponBox = () => {
    for (const el of every("input").filter((e) => isTypable(e) && !e.matches(SKIP) && visible(e) && COUPON.test(hintOf(e)))) {
      for (let node = el.parentElement, i = 0; node && i < 4; node = node.parentElement, i++) {
        const button = buttons(node).find((b) => APPLY.test(label(b)));
        if (button) return { el, button };
      }
    }
    return null;
  };
  const coupon = {
    name: "coupon",
    recall: () => couponBox(),
    pick(run) {
      const box = left(run) > 7000 && !run.detour && !run.played.has(`coupon ${location.pathname}`) && couponBox();
      return box && bill() ? { ...box, key: `coupon ${location.pathname}` } : null;
    },
    async play(run) {
      run.played.add(`coupon ${location.pathname}`);
      const adds = bill()?.value === 0 && buttons().find((b) => ADD.test(label(b)) && !MORE.test(label(b)) && !b.closest("form")?.contains(couponBox()?.el));
      if (adds) { await run.walk(adds); await run.step(`Click ${run.called(adds)}`); await run.click(adds, true); await sleep(500); }
      if (!(bill()?.value > 0)) return;
      await this.go(run, { codes: [...new Set([FAKE, ...advertised(), ...COMMON])].slice(0, 5), i: 0 });
    },
    async go(run, state) {
      while (!run.stopped && left(run) > 1500) {
        const box = couponBox(), pay = bill(), code = state.good ?? state.codes[state.i];
        if (!box || box.button.disabled || !pay || !code) return;
        Object.assign(state, { before: pay.value, text: pay.text });
        run.write(box.el, code);
        await run.walk(box.button);
        run.coupon = state;
        await run.step(state.good ? `Use the coupon "${code}" again` : `Use the coupon "${code}"`);
        await run.click(box.button, true);
        await sleep(350);
        for (let i = 0; i < 15 && run.flying && !run.stopped; i++) await sleep(100);
        await sleep(150);
        run.coupon = null;
        if (!this.judge(run, state)) return;
      }
    },
    // true when there is another code to try
    judge(run, state) {
      const pay = bill(), code = state.good ?? state.codes[state.i];
      if (!pay) return false;
      const less = pay.value < state.before - 0.005;
      if (pay.value < 0) { run.notice({ kind: "wrong", message: `The total goes below zero with the coupon "${code}": ${pay.text}`, key: "coupon negative" }); return false; }
      if (less && code === FAKE) { run.notice({ kind: "wrong", message: `The coupon "${FAKE}" does not exist and still lowers the total from ${state.text} to ${pay.text}`, key: "coupon fake" }); return false; }
      if (state.good) {
        if (less) run.notice({ kind: "wrong", message: `The coupon "${code}" works twice: the total goes from ${state.text} to ${pay.text}`, detail: `The first time it was already taken off.`, key: "coupon twice" });
        return false;
      }
      if (less) state.good = code; else state.i++;
      return true;
    },
    // shops that load the page again with every coupon
    async arrive(run) {
      const state = run.coupon;
      run.coupon = null;
      await sleep(250);
      if (this.judge(run, state)) await this.go(run, state);
    }
  };

  const AMOUNT = /price|amount|cost|total|budget|salary|fee|rate|weight|height|width|length|precio|importe|monto|costo|sueldo|peso|altura|ancho/;
  const TYPED = "37,25", READ = [3725, 37];
  // half the world writes 37,25, and a page that reads 3725 charges a hundred times more
  const comma = {
    name: "comma",
    recall(run, { key }) { return this.all(run).find((f) => f.key === key); },
    all(run) {
      return forms(run).flatMap((form) => form.fields.filter((f) => f.matches("input") && f.type === "text" && (AMOUNT.test(hintOf(f)) || f.inputMode === "decimal") && !/card|address|name|phone/.test(hintOf(f)))
        .map((el) => ({ ...form, el, key: `comma ${location.pathname} ${el.name || el.id || label(el)}` })));
    },
    pick(run) { return left(run) < 4000 || run.detour ? null : this.all(run).find((f) => !run.played.has(f.key)) ?? null; },
    async play(run, { node, send, el, key }) {
      run.played.add(key);
      const name = label(el);
      await prepare(run, node);
      await run.walk(el);
      await run.step(`Type "${TYPED}" into "${name}"`);
      await put(run, el, TYPED);
      const bug = (as) => run.notice({ kind: "wrong", message: as === "nothing" ? `"${name}" loses the amount when it is written as ${TYPED}` : `"${name}" reads ${TYPED} as ${as}`, detail: "Many countries write decimals with a comma.\nTurn it into a point before using it, or say that only a point is allowed.", key: `comma ${name}` });
      // a field that puts it in its own format is fine as long as the number is the same
      if (/^\W*3[.,]?725([.,]00?)?\W*$/.test(el.value)) return bug(el.value);
      if (el.value !== TYPED || brokenRule(el) || send.disabled) return;
      if (!node.noValidate && [...(node.elements ?? [])].some((f) => f.willValidate && !f.validity.valid)) return;
      run.typed({ value: TYPED, comma: READ, name, names: [el.name, el.id, name], rule: "takes decimals" });
      const { no, said } = await submit(run, send);
      run.typed(null);
      if (no || said.some((l) => objects(l) || regrets(l) || /37[.,]25/.test(l))) return;
      if (run.took) return bug(run.took);
      const wrong = said.map((l) => l.match(/(?<![\d.,])(?:3[.,]?725|37)(?:[.,]00?)?(?![\d]|[.,]\d)/)?.[0]).find(Boolean);
      if (wrong) bug(wrong);
    }
  };

  return { cart, coupon, comma };
})();
