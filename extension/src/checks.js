globalThis.BugoblinChecks ??= (() => {
  const { SKIP, short, label, isTypable, visible, selector, all: every, up, within, candidates, lines, card, texts, overflowing } = globalThis.BugoblinDom;

  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const colors = new Map();
  // the canvas understands every colour format, oklch included
  function rgba(css) {
    if (!colors.has(css)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      colors.set(css, [...ctx.getImageData(0, 0, 1, 1).data]);
    }
    return colors.get(css);
  }
  const luminance = (rgb) => {
    const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

  // null when there is a picture, a gradient or see-through layers behind the text
  function backdrop(el, obstacles) {
    const box = el.getBoundingClientRect();
    for (let node = el; node; node = up(node)) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none" || /absolute|fixed|sticky/.test(style.position) || Number(style.opacity) < 1 || style.mixBlendMode !== "normal") return null;
      const [r, g, b, a] = rgba(style.backgroundColor);
      if (a > 0 && a < 255) return null;
      if (a || !up(node)) {
        const over = obstacles.some(({ other, o }) => o.left < box.right && o.right > box.left && o.top < box.bottom && o.bottom > box.top && !within(other, el));
        return over ? null : a ? [r, g, b] : [255, 255, 255];
      }
    }
  }
  function faint() {
    const found = [], looks = new Map();
    const obstacles = every("*").filter((el) => el.localName !== "bugoblin-overlay").slice(0, 4000)
      .filter((el) => el.matches("img,video,canvas,svg,iframe") || /absolute|fixed|sticky/.test(getComputedStyle(el).position))
      .map((other) => ({ other, o: other.getBoundingClientRect() })).filter(({ o }) => o.width);
    for (const { owner, line } of lines()) {
      // rows of a table look alike, a few of each kind are enough
      const look = `${owner.localName} ${owner.className} ${owner.style.cssText} ${owner.parentElement?.className} ${owner.parentElement?.parentElement?.className}`;
      looks.set(look, (looks.get(look) ?? 0) + 1);
      if (looks.get(look) > 3 || looks.size > 300) continue;
      if (!/[\p{L}\p{N}]/u.test(line) || owner.closest("[disabled],[aria-disabled=true],[aria-hidden=true],[data-bugoblin-ignore],option") || !visible(owner)) continue;
      const style = getComputedStyle(owner), [r, g, b, a] = rgba(style.color);
      const size = parseFloat(style.fontSize), large = size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700);
      const back = a > 60 && backdrop(owner, obstacles);
      if (!back) continue;
      const mix = [r, g, b].map((v, i) => v * a / 255 + back[i] * (1 - a / 255));
      const got = ratio(mix, back), need = large ? 3 : 4.5;
      if (got < need - 0.05) found.push({ line, got, need, look: `${style.color} on ${back}` });
    }
    return found.sort((a, b) => a.got / a.need - b.got / b.need);
  }

  const named = (el) => !!(el.getAttribute("aria-label")?.trim() || el.getAttribute("aria-labelledby") || el.title || el.labels?.length || el.placeholder ||
    el.matches("input[type=submit],input[type=reset],input[type=button][value]") || (el.matches("input[type=image]") && el.alt) ||
    (!el.matches("input,select,textarea") && (el.textContent.trim() || el.querySelector("img[alt]:not([alt=''])"))));
  const file = (url) => short(decodeURIComponent(String(url).split(/[?#]/)[0].split("/").pop() || "an image"), 50);
  const some = (list, one, many) => list.length === 1 ? one(list[0]) : many(list.length);
  const listed = (list, text) => list.slice(0, 8).map(text).join("\n");

  function scan(seen = new Set()) {
    // the grey text in the footer is one problem, not one per page
    const fresh = (key, list, id) => list.filter((item) => { const k = `${key} ${id(item)}`; return !seen.has(k) && seen.add(k); });
    const bugs = [], add = (key, message, detail = "") => bugs.push({ kind: "access", key, message, detail });
    const dim = fresh("contrast", faint(), (d) => d.look);
    if (dim.length) add("contrast", `"${short(dim[0].line)}" is hard to read: its contrast is ${dim[0].got.toFixed(1)} and it needs ${dim[0].need}`, listed(dim, (d) => `${d.got.toFixed(1)} of ${d.need}  ${short(d.line, 60)}`));
    const mute = fresh("alt", every("img").filter((i) => !i.hasAttribute("alt") && !i.closest("[aria-hidden=true],[role=presentation],[data-bugoblin-ignore]") && visible(i)), (i) => i.className || i.src);
    if (mute.length) add("alt", some(mute, (i) => `${file(i.currentSrc || i.src)} has no alt text`, (n) => `${n} images have no alt text`), listed(mute, (i) => i.currentSrc || i.src));
    const controls = fresh("name", every("button,a[href],input:not([type=hidden]),select,textarea,[role=button]").filter((el) => !el.matches(SKIP) && !el.closest("[aria-hidden=true]") && visible(el) && !named(el)), (el) => selector(el) + el.className);
    if (controls.length) add("name", some(controls, (el) => `${selector(el)} has no name, so a screen reader can't tell what it is`, (n) => `${n} buttons or fields have no name, so a screen reader can't tell what they are`), listed(controls, (el) => el.outerHTML.slice(0, 160)));
    const ids = new Set(), twice = new Set();
    for (const { id } of document.querySelectorAll("[id]")) if (id) (ids.has(id) ? twice : ids).add(id);
    const clash = [...document.querySelectorAll("label[for]")].find((l) => twice.has(l.htmlFor));
    if (clash && fresh("ids", [clash], (l) => l.htmlFor).length) add("ids", `The label "${short(clash.innerText)}" points to #${clash.htmlFor}, and more than one element has that id`);
    return bugs;
  }

  function heavy() {
    const big = performance.getEntriesByType("resource").filter((r) => /^(img|image|css)$/.test(r.initiatorType) && r.encodedBodySize > 1e6).sort((a, b) => b.encodedBodySize - a.encodedBodySize);
    const mb = (r) => `${(r.encodedBodySize / 1048576).toFixed(1)} MB`;
    return big.length ? [{ kind: "heavy", key: "weight", message: `${file(big[0].name)} weighs ${mb(big[0])}`, detail: listed(big, (r) => `${mb(r)}  ${r.name}`) }] : [];
  }

  function phone(doc) {
    const bugs = [], view = doc.defaultView;
    if (!doc.querySelector("meta[name=viewport]")) bugs.push({ kind: "layout", key: "viewport", message: "The page has no viewport tag, so phones show it zoomed out and tiny", detail: '<meta name="viewport" content="width=device-width">' });
    const wide = overflowing(doc);
    if (wide) bugs.push({ kind: "layout", key: `wide ${wide}`, message: `${wide} is wider than a phone screen` });
    const placed = (el) => { for (let i = 0; el && i < 4; i++, el = el.parentElement) if (/absolute|fixed|sticky/.test(view.getComputedStyle(el).position)) return true; return false; };
    const buttons = candidates(doc).filter((el) => el.matches("button,select,textarea,[role=button],input:not([type=checkbox],[type=radio],[type=range])")).slice(0, 80);
    const tiny = buttons.filter((el) => { const r = el.getBoundingClientRect(); return !isTypable(el) && Math.min(r.width, r.height) < 19; });
    if (tiny.length) bugs.push({ kind: "access", key: `tap ${label(tiny[0])}`, message: some(tiny, (el) => `"${label(el)}" is too small to tap on a phone`, (n) => `"${label(tiny[0])}" and ${n - 1} more are too small to tap on a phone`), detail: listed(tiny, (el) => { const r = el.getBoundingClientRect(); return `${Math.round(r.width)} x ${Math.round(r.height)} px  ${label(el)}`; }) });
    const boxes = buttons.filter((el) => !placed(el)).map((el) => ({ el, r: el.getBoundingClientRect() }));
    for (const [i, a] of boxes.entries()) {
      const b = boxes.slice(i + 1).find(({ el, r }) => !a.el.contains(el) && !el.contains(a.el) &&
        (Math.min(a.r.right, r.right) - Math.max(a.r.left, r.left)) > 6 && (Math.min(a.r.bottom, r.bottom) - Math.max(a.r.top, r.top)) > 6);
      if (b) { bugs.push({ kind: "layout", key: `overlap ${label(a.el)}`, message: `"${label(a.el)}" and "${label(b.el)}" overlap on a phone` }); break; }
    }
    return bugs;
  }

  const MONEY = /^(?:[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?[$€£¥¤])$/;
  const worth = (text) => {
    const n = text.replace(/[^\d.,]/g, "");
    // 1.299,00 and 1,299.00
    return Number(/,\d{1,2}$/.test(n) ? n.replace(/\./g, "").replace(",", ".") : n.replace(/,/g, ""));
  };
  // the products on the page: one price each, in the order people see them
  function shelf() {
    const groups = new Map();
    for (const { owner, line } of lines()) {
      if (!MONEY.test(line) || !visible(owner)) continue;
      const home = card(owner);
      if (!home) continue;
      const parent = home.node.parentElement;
      if (!groups.has(parent)) groups.set(parent, new Map());
      const items = groups.get(parent), item = items.get(home.node) ?? { node: home.node, prices: [] };
      item.prices.push(line);
      items.set(home.node, item);
    }
    const best = [...groups.values()].map((g) => [...g.values()]).sort((a, b) => b.length - a.length)[0] ?? [];
    return best.every((i) => i.prices.length === 1) ? best.map(({ node, prices }) => ({ node, price: worth(prices[0]), money: prices[0], name: texts(node).find((t) => /\p{L}{2}/u.test(t)) ?? "" })) : [];
  }
  function order(choice) {
    const items = shelf(), up = /low\w*\s*(to|-|–|→|>|first)\s*(high)?|cheapest|\ba\s*(to|-|–|→|>)\s*z\b/i.test(choice), down = /high\w*\s*(to|-|–|→|>|first)\s*(low)?|expensive|\bz\s*(to|-|–|→|>)\s*a\b/i.test(choice);
    if (items.length < 3 || up === down || /rating|popular|stars|review/i.test(choice)) return null;
    const byName = /\b(a|z)\s*(to|-|–|→|>)\s*(a|z)\b/i.test(choice), sign = up ? 1 : -1;
    for (const [i, b] of items.entries()) {
      const a = items[i - 1];
      if (!a) continue;
      if (!byName && (a.price - b.price) * sign > 0) return `${a.money} comes before ${b.money}`;
      // capitals and accents are sorted in more than one right way
      if (byName && a.name && b.name && a.name.localeCompare(b.name) * sign > 0 && (a.name > b.name ? 1 : -1) * sign > 0) return `"${short(a.name)}" comes before "${short(b.name)}"`;
    }
    return null;
  }
  // a subtotal has to be the sum of what is above it
  function total() {
    const all = lines().filter((l) => visible(l.owner)), at = all.findIndex((l) => /^(items? total|subtotal|sub-total|total items)\b/i.test(l.line));
    if (at < 0) return [];
    const said = [all[at].line, all[at + 1]?.line ?? ""].map((l) => l.match(/[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?[$€£¥]/)?.[0]).find(Boolean), items = shelf();
    if (!said || !items.length && !all.some((l) => MONEY.test(l.line))) return [];
    const rows = items.length ? items : all.slice(0, at).filter((l) => MONEY.test(l.line)).map((l) => ({ node: l.owner.closest("[class*=item],tr,li") ?? l.owner, price: worth(l.line), money: l.line }));
    if (!rows.length) return [];
    const amount = ({ node }) => Number(node.querySelector("input[type=number]")?.value ?? texts(node).find((t) => /^[x×]?\s?\d{1,3}$/.test(t))?.replace(/\D/g, "") ?? 1);
    const plain = rows.reduce((sum, r) => sum + r.price, 0), many = rows.reduce((sum, r) => sum + r.price * amount(r), 0), got = worth(said);
    if ([plain, many].some((s) => Math.abs(s - got) < 0.02)) return [];
    return [{ kind: "wrong", key: "total", message: `The subtotal says ${said}, but the items add up to ${many.toFixed(2)}`, detail: listed(rows, (r) => `${amount(r)} x ${r.money}`) }];
  }
  function samePicture() {
    const rows = new Map();
    for (const img of every("img")) {
      if (img.width < 60 || !img.currentSrc || !visible(img) || /placeholder|default|avatar|logo|icon|no-?image|blank|loading|spinner/i.test(img.currentSrc)) continue;
      const home = card(img);
      if (home) rows.set(home.node.parentElement, [...(rows.get(home.node.parentElement) ?? []), { img, name: img.alt || texts(home.node)[0] }]);
    }
    for (const list of rows.values()) {
      const names = new Set(list.map((l) => l.name).filter(Boolean)), src = list[0].img.currentSrc;
      if (list.length >= 3 && names.size === list.length && list.every((l) => l.img.currentSrc === src)) return [{ kind: "wrong", key: "pictures", message: `${list.length} different items show the same picture, ${file(src)}`, detail: listed(list, (l) => l.name) }];
    }
    return [];
  }

  return { ratio, scan, heavy, phone, order, total, samePicture };
})();
