globalThis.BugoblinDom ??= (() => {
  const SKIP = "[data-bugoblin-ignore],[data-bugoblin-ignore] *,[disabled],[aria-disabled=true],[inert] *,input[type=hidden],input[type=file],input[readonly],textarea[readonly]";
  const TARGETS = "button,a[href],input,textarea,select,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=option],[role=radio],[role=checkbox],[role=switch],[role=combobox],[onclick],[contenteditable=true]";
  const FOCUSABLE = "button,a[href],area[href],input,textarea,select,summary,label,[contenteditable=true],[tabindex],[role=menuitem],[role=option],[role=radio],[role=tab]";
  const LEAVE = /log[\s_-]?(out|off)|sign[\s_-]?(out|off)|(delete|close|deactivate)[\s_-]?(my[\s_-]?)?account|unsubscribe/i;

  // on a site that is out in the world, a click can cost money or wipe something for good
  const MONEY = /\b(pay|buy|purchase|donate|withdraw|bid|pagar|paga|comprar|compra|donar|transferir|acheter|payer|kaufen|bezahlen|kaufe)\b|\b(place|confirm|complete|submit|send|finish)\b.{0,12}\b(order|booking|payment|transfer)\b|\border now\b|\b(transfer|send|wire) (money|funds)\b|\b(realizar|hacer|confirmar|finalizar)\b.{0,8}\b(pedido|pago|reserva)\b/i;
  const WIPE = /\b(delete|remove|destroy|erase|wipe|eliminar|borrar|quitar|supprimer|l[oö]schen|excluir)\b/i;
  const CARD = "[autocomplete*=cc-],[name*=cardnumber i],[name*=card-number i],[name*=card_number i],[id*=cardnumber i],[id*=card-number i],[id*=card_number i]";
  let guest = false;
  const visit = (on) => { guest = on; };
  const risky = (el) => guest && !!el && (MONEY.test(words(el)) || WIPE.test(words(el)) || !!el.form?.querySelector(CARD));
  const words = (el) => `${label(el)} ${(el.innerText ?? "").slice(0, 120)} ${el.title ?? ""}`.replace(/\s+/g, " ");

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const short = (s, n = 40) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n)}…` : s; };
  // a select inside its label brings all its options along
  const labelled = (el) => el.labels?.[0]?.innerText.replace(el.matches("select") ? el.innerText : "", "").trim();
  const label = (el) => short(el.getAttribute("aria-label") || labelled(el) || el.placeholder ||
    (el.matches("input[type=checkbox],input[type=radio]") ? el.name || `${el.type}` : el.matches("input[type=submit],input[type=button],input[type=reset]") ? el.value || el.type : el.matches("input,textarea,select") ? el.name : el.innerText) || el.title || el.id || el.tagName.toLowerCase());
  const isTypable = (el) => el.isContentEditable || el.matches("textarea,input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=image],[type=color],[type=range],[type=file])");
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  // most custom checkboxes are a real one at opacity 0 with a drawing on top
  const usable = (el) => visible(el) || (el.matches("input[type=checkbox],input[type=radio]") && el.checkVisibility({ checkVisibilityCSS: true }) && !!el.parentElement && visible(el.parentElement));
  const selector = (el) => {
    const cls = [...el.classList][0];
    return el.tagName.toLowerCase() + (el.id ? `#${el.id}` : cls ? `.${cls}` : "");
  };

  // pages embedded from the same site count as part of the page, the others can't be read
  const FRAMES = "iframe,frame";
  const framed = (el) => { try { const inner = el.contentDocument; return inner?.body && el.getBoundingClientRect().width > 40 && visible(el) ? inner : null; } catch { return null; } };
  const frameOf = (doc) => { try { return doc?.defaultView?.frameElement ?? null; } catch { return null; } };
  const shadow = (el) => { try { return el.localName === "bugoblin-overlay" ? null : el.shadowRoot ?? globalThis.chrome?.dom?.openOrClosedShadowRoot(el) ?? null; } catch { return null; } };
  function hosted(root, found = []) {
    for (const el of root.querySelectorAll("*")) {
      const inner = el.matches(FRAMES) ? framed(el) : shadow(el);
      if (inner) { found.push(inner); hosted(inner, found); }
    }
    return found;
  }
  let inside = [], insideAt = -Infinity;
  function roots(doc = document) {
    if (doc !== document) return [doc, ...hosted(doc)];
    if (performance.now() - insideAt > 400) { inside = hosted(doc); insideAt = performance.now(); }
    return [doc, ...inside.filter((r) => r.host ? r.host.isConnected : frameOf(r)?.isConnected)];
  }
  const all = (query, doc) => roots(doc).flatMap((r) => [...r.querySelectorAll(query)]);
  const up = (el) => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? (el.ownerDocument === document ? null : frameOf(el.ownerDocument));
  // where it is on the screen, also when it lives inside a frame
  function box(el) {
    const r = el.getBoundingClientRect();
    let x = 0, y = 0;
    for (let doc = el.ownerDocument; doc !== document;) {
      const frame = frameOf(doc);
      if (!frame) break;
      const f = frame.getBoundingClientRect();
      x += f.left + frame.clientLeft; y += f.top + frame.clientTop;
      doc = frame.ownerDocument;
    }
    return x || y ? new DOMRect(r.x + x, r.y + y, r.width, r.height) : r;
  }
  const within = (outer, el) => { for (; el; el = up(el)) if (el === outer) return true; return false; };
  function at(x, y) {
    let el = document.elementFromPoint(x, y);
    for (let inner; el; el = inner) {
      const frame = el.matches(FRAMES) && framed(el), r = frame && el.getBoundingClientRect();
      if (frame) { x -= r.left + el.clientLeft; y -= r.top + el.clientTop; }
      inner = frame ? frame.elementFromPoint(x, y) : shadow(el)?.elementFromPoint(x, y);
      if (!inner || inner === el) break;
    }
    return el;
  }

  // a div with a click handler gives itself away with the hand cursor
  function handmade(doc) {
    const view = doc.defaultView, found = [];
    for (const el of roots(doc).flatMap((r) => [...(r.body ?? r).querySelectorAll("*")]).slice(0, 4000)) {
      const parent = up(el);
      if (!el.click || !parent || view.getComputedStyle(el).cursor !== "pointer" || view.getComputedStyle(parent).cursor === "pointer") continue;
      if (!el.closest(`${TARGETS},label`) && !el.querySelector(`${TARGETS},label`)) found.push(el);
    }
    return found;
  }
  let known = [], knownAt = -Infinity;
  function candidates(doc = document) {
    let extra = [];
    if (doc === document) {
      if (performance.now() - knownAt > 800) { known = handmade(doc); knownAt = performance.now(); }
      extra = known.filter((el) => el.isConnected);
    }
    return [...all(TARGETS, doc), ...extra].filter((el) => !el.matches(SKIP) && usable(el) && el.getBoundingClientRect().width > 2 && !LEAVE.test(`${label(el)} ${el.getAttribute("href") ?? ""}`) && !risky(el));
  }
  const mouseOnly = (el) => !el.matches(FOCUSABLE) && !el.closest(FOCUSABLE) && !el.querySelector(FOCUSABLE);

  // text split by frameworks into several nodes still reads as one line
  function lines(doc = document) {
    const texts = new Map();
    for (const root of roots(doc)) {
      const walker = doc.createTreeWalker(root.body ?? root, NodeFilter.SHOW_TEXT);
      for (let i = 0; i < 20000 && walker.nextNode(); i++) {
        const owner = walker.currentNode.parentElement ?? root.host;
        if (owner) texts.set(owner, (texts.get(owner) ?? "") + walker.currentNode.data);
      }
    }
    return [...texts].map(([owner, text]) => ({ owner, line: text.replace(/\s+/g, " ").trim() }))
      .filter(({ owner, line }) => line && line.length <= 300 && !owner.closest("script,style,noscript,template,code,pre,textarea,[contenteditable=true]"));
  }
  const shown = () => lines().filter((l) => visible(l.owner)).map((l) => l.line);
  // clocks and counters keep moving on their own, so numbers don't count as a change
  const still = (line) => line.replace(/\d+/g, "#");
  const snapshot = () => still(shown().join("\n"));

  // the product, row or item a control belongs to, together with the others like it
  function card(el) {
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const parent = node.parentElement;
      if (!parent || node === el) continue;
      const alike = [...parent.children].filter((n) => n.localName === node.localName && n.classList[0] === node.classList[0]);
      if (alike.length > 1 && alike.filter((n) => n.querySelector(el.localName)).length > 1) return { node, alike };
    }
    return null;
  }
  const texts = (el) => el.innerText.split("\n").map((t) => t.trim()).filter(Boolean);
  // a form is known by its title or its first field: the rest of its words change with every answer
  function titled({ node, alike }) {
    if (!node.matches("form")) return null;
    const first = (form) => { const field = [...form.elements].find((e) => isTypable(e) && visible(e)); return field && label(field); };
    const mine = first(node), title = node.querySelector("h1,h2,h3,h4,h5,h6,legend")?.innerText.trim();
    return title || (mine && alike.filter((form) => form.matches("form") && first(form) === mine).length < 2 ? mine : null);
  }
  let named = new WeakMap(), namedAt = -Infinity;
  function context(el) {
    if (performance.now() - namedAt > 500) { named = new WeakMap(); namedAt = performance.now(); }
    if (!named.has(el)) {
      const own = label(el), kept = isTypable(el) ? null : card(el), home = kept?.node, title = kept && titled(kept);
      const said = `${el.getAttribute("aria-label") ?? ""} ${el.innerText}`, all = title ? [title] : home ? texts(home).filter((t) => /\p{L}{2}/u.test(t) && !(short(t) !== own && t.startsWith(`${own} `))) : [];
      // "View details for Blue mug" already says which one
      const clear = all.some((t) => t.length > 3 && said.includes(t) && short(t) !== own);
      named.set(el, clear ? "" : short(all.find((t) => short(t) !== own) ?? ""));
    }
    return named.get(el);
  }
  const kin = (el) => { const c = card(el); return c ? `${el.localName}.${el.classList[0] ?? ""} in ${c.node.localName}.${c.node.classList[0] ?? ""}` : null; };

  // /item/4 and /item/5 are the same page with other data
  function route(address = location.href) {
    const url = new URL(address, location.href);
    const keys = [...new Set(url.searchParams.keys())].sort().join("&");
    const hash = /^#!?\//.test(url.hash) ? url.hash.replace(/\?.*/, "?") : "";
    return (url.pathname + (keys && `?${keys}`) + hash).replace(/\b[0-9a-f]{8}-[0-9a-f-]{27}\b|\d+/gi, "#");
  }

  function overflowing(doc = document) {
    const view = doc.defaultView, root = doc.documentElement, width = root.clientWidth;
    const clips = (el) => view.getComputedStyle(el).overflowX !== "visible";
    if (doc.scrollingElement.scrollWidth <= width + 4 || [root, doc.body].some((el) => /hidden|clip/.test(view.getComputedStyle(el).overflowX))) return null;
    let worst = null, right = width + 4;
    for (const el of doc.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.right + view.scrollX <= right) continue;
      let above = el.parentElement;
      while (above && above !== doc.body && !clips(above)) above = above.parentElement;
      if (above && above !== doc.body) continue;
      right = r.right + view.scrollX; worst = el;
    }
    return worst && selector(worst);
  }

  return { SKIP, LEAVE, visit, risky, sleep, short, label, isTypable, visible, selector, all, roots, up, box, within, at, candidates, mouseOnly, lines, shown, still, snapshot, card, texts, context, kin, route, overflowing };
})();
