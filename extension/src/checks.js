globalThis.BugoblinChecks ??= (() => {
  const { SKIP, short, label, isTypable, visible, selector, all: every, up, box, within, candidates, lines, card, texts, overflowing } = globalThis.BugoblinDom;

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
  // an empty page is black when it asks for a dark scheme
  const canvas = (doc) => {
    const dark = doc.defaultView.matchMedia("(prefers-color-scheme: dark)").matches, scheme = getComputedStyle(doc.documentElement).colorScheme;
    return /dark/.test(scheme) && (dark || !/light/.test(scheme)) ? [18, 18, 18] : [255, 255, 255];
  };
  function backdrop(el, obstacles) {
    const r = box(el);
    for (let node = el; node; node = up(node)) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none" || /absolute|fixed|sticky/.test(style.position) || Number(style.opacity) < 1 || style.mixBlendMode !== "normal") return null;
      const [red, green, blue, a] = rgba(style.backgroundColor);
      if (a > 0 && a < 255) return null;
      if (a || !up(node)) {
        const over = obstacles.some(({ other, o }) => o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top && !within(other, el));
        return over ? null : a ? [red, green, blue] : canvas(node.ownerDocument);
      }
    }
  }
  const isDark = (doc = document) => {
    const paint = [doc.body, doc.documentElement].map((el) => el && rgba(getComputedStyle(el).backgroundColor)).find((c) => c?.[3] === 255);
    return luminance(paint ?? canvas(doc)) < 0.18;
  };
  function faint(doc = document) {
    const found = [], looks = new Map();
    const obstacles = every("*", doc).filter((el) => el.localName !== "bugoblin-overlay").slice(0, 4000)
      .filter((el) => el.matches("img,video,canvas,svg,iframe") || /absolute|fixed|sticky/.test(getComputedStyle(el).position))
      .map((other) => ({ other, o: box(other) })).filter(({ o }) => o.width);
    for (const { owner, line } of lines(doc)) {
      // rows of a table look alike, a few of each kind are enough
      const look = `${owner.localName} ${owner.className} ${owner.style.cssText} ${owner.parentElement?.className} ${owner.parentElement?.parentElement?.className}`;
      looks.set(look, (looks.get(look) ?? 0) + 1);
      if (looks.get(look) > 3 || looks.size > 300) continue;
      if (!/[\p{L}\p{N}]/u.test(line) || owner.closest("[disabled],[aria-disabled=true],.disabled,.is-disabled,[class*=--disabled],[aria-hidden=true],[data-bugoblin-ignore],option") || !visible(owner)) continue;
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
    const dark = isDark();
    if (dim.length) add(dark ? "contrast dark" : "contrast", `${dark ? "On a dark background, " : ""}"${short(dim[0].line)}" is hard to read: its contrast is ${dim[0].got.toFixed(1)} and it needs ${dim[0].need}`, listed(dim, (d) => `${d.got.toFixed(1)} of ${d.need}  ${short(d.line, 60)}`));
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

  const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.data));
  // text that does not fit in the box it is in
  function clipped(doc) {
    const view = doc.defaultView;
    return new Set(every("*", doc).slice(0, 4000).filter((el) => {
      if (!own(el) || el.closest("[aria-hidden=true],[data-bugoblin-ignore],[class*=sr-only],[class*=visually-hidden]") || !visible(el) || el.clientWidth < 20 || el.clientHeight < 10) return false;
      const style = view.getComputedStyle(el), hides = /hidden|clip/.test(style.overflowY + style.overflowX);
      if (style.textOverflow === "ellipsis" || style.webkitLineClamp !== "none" || !(hides || el.matches("button,[role=button],[class*=btn i],[class*=button i],[class*=badge i]"))) return false;
      return el.scrollHeight > el.clientHeight + 6 || el.scrollWidth > el.clientWidth + 6;
    }));
  }
  // what stays on the screen while the page scrolls
  function cover(doc) {
    const view = doc.defaultView, { clientWidth: w, clientHeight: h } = doc.documentElement;
    const bars = every("*", doc).slice(0, 4000).filter((el) => {
      if (!/fixed|sticky/.test(view.getComputedStyle(el).position) || !visible(el) || el.closest("dialog,[role=dialog]")) return false;
      const r = el.getBoundingClientRect();
      return r.width > w * 0.8 && r.height < h * 0.95 && r.height > 0 && (Math.abs(r.top) < 3 || Math.abs(r.bottom - h) < 3);
    });
    const height = bars.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
    return height > h * 0.5 ? { el: bars[0], share: Math.round(height / h * 100) } : null;
  }
  const HOMES = "li,article,[role=listitem],[class*=card i],[class*=item i],[class*=product i],[class*=tile i]";
  const LONG_NAME = "Maximiliana Wolfeschlegelsteinhausen";
  function stretched(doc) {
    const owners = [], count = new Map();
    for (const { owner, line } of lines(doc)) {
      const home = owner.closest(HOMES), parent = home?.parentElement;
      if (!parent || owner.closest("nav,header,footer,button,[role=button],[role=tablist]") || !/^\p{L}[\p{L}\p{M}' -]{2,60}$/u.test(line) || !visible(owner) || owners.some((o) => o.home === home) || parent.children.length < 3 || (count.get(parent) ?? 0) > 1) continue;
      count.set(parent, (count.get(parent) ?? 0) + 1);
      owners.push({ owner, home, line });
    }
    const wide = !!overflowing(doc);
    for (const { owner } of owners) {
      const text = [...owner.childNodes].find((n) => n.nodeType === 3 && n.data.trim());
      if (text) text.data = LONG_NAME;
    }
    const out = owners.find(({ owner, home }) => {
      const range = doc.createRange();
      range.selectNodeContents(owner);
      for (let el = owner; el && el !== home.parentElement; el = el.parentElement) if (/hidden|clip|auto|scroll/.test(doc.defaultView.getComputedStyle(el).overflowX)) return false;
      return range.getBoundingClientRect().right > home.getBoundingClientRect().right + 6;
    });
    return !owners.length ? null : !wide && overflowing(doc) ? { ...owners[0], wide: true } : out ?? null;
  }
  // a copy of the page in other conditions: dark mode, zoom, bigger letters and names nobody tried
  async function views(doc, frame) {
    const bugs = [], pause = (ms) => new Promise((r) => setTimeout(r, ms)), root = doc.documentElement;
    const now = new Set(faint(doc).map((d) => d.line)), wasDark = isDark(doc);
    // the one he has not seen yet, whichever this computer uses
    const other = matchMedia("(prefers-color-scheme: dark)").matches ? "light" : "dark";
    frame.style.colorScheme = other;
    await pause(450);
    const dim = isDark(doc) !== wasDark ? faint(doc).filter((d) => !now.has(d.line)) : [];
    if (dim.length) bugs.push({ kind: "access", key: `dark ${dim[0].look}`, message: `In ${other} mode, "${short(dim[0].line)}" is hard to read: its contrast is ${dim[0].got.toFixed(1)} and it needs ${dim[0].need}`, detail: listed(dim, (d) => `${d.got.toFixed(1)} of ${d.need}  ${short(d.line, 60)}`) });
    frame.style.colorScheme = "";
    const { width, height } = frame.style;
    frame.style.width = "640px"; frame.style.height = "360px";
    await pause(250);
    doc.scrollingElement.scrollTop = 300;
    await pause(120);
    const bar = cover(doc);
    if (bar) bugs.push({ kind: "fit", key: `cover ${selector(bar.el)}`, message: `At 200% zoom, ${selector(bar.el)} covers ${bar.share}% of the screen`, detail: "It stays in place while the page scrolls, so there is little room left to read." });
    doc.scrollingElement.scrollTop = 0;
    frame.style.width = width; frame.style.height = height;
    await pause(150);
    const before = clipped(doc), size = parseFloat(getComputedStyle(root).fontSize);
    root.style.setProperty("font-size", `${size * 2}px`, "important");
    await pause(150);
    const cut = [...clipped(doc)].filter((el) => !before.has(el));
    if (cut.length) bugs.push({ kind: "fit", key: `cut ${selector(cut[0])}`, message: `With letters twice as big, "${short(cut[0].innerText)}" does not fit in its box`, detail: listed(cut, (el) => `${selector(el)}  ${short(el.innerText, 60)}`) });
    root.style.removeProperty("font-size");
    await pause(80);
    const long = stretched(doc);
    if (long) bugs.push({ kind: "fit", key: `long ${selector(long.owner)}`, message: long.wide ? `A long name in "${short(long.line)}" makes the page scroll sideways` : `A long name does not fit where "${short(long.line)}" is`, detail: `He tried it with "${LONG_NAME}".` });
    return bugs;
  }

  const MONEY = /^(?:[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?[$€£¥¤])$/;
  const worth = (text) => {
    const n = text.replace(/[^\d.,]/g, "");
    // 1.299,00 and 1,299.00
    return Number(/,\d{1,2}$/.test(n) ? n.replace(/\./g, "").replace(",", ".") : n.replace(/,/g, ""));
  };
  const SUMMARY = /^(sub|sub-|items? |grand |order |cart |estimated )?total\b|^(shipping|delivery|tax|vat|iva|discount|coupon|fees?|tip|env[ií]o|descuento)\b/i;
  // the products on the page: one price each, in the order people see them
  function shelf() {
    const groups = new Map();
    for (const { owner, line } of lines()) {
      if (!MONEY.test(line) || !visible(owner)) continue;
      const home = card(owner);
      // the lines under the products are not products
      if (!home || SUMMARY.test(home.node.innerText.trim())) continue;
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
    const amount = ({ node }) => Number(node.querySelector("input[type=number]")?.value ?? [...texts(node), ...[...node.querySelectorAll("*")].map((e) => e.textContent.trim())].find((t) => /^[x×]?\s?\d{1,3}$/.test(t))?.replace(/\D/g, "") ?? 1);
    const plain = rows.reduce((sum, r) => sum + r.price, 0), many = rows.reduce((sum, r) => sum + r.price * amount(r), 0), got = worth(said);
    if ([plain, many].some((s) => Math.abs(s - got) < 0.02)) return [];
    return [{ kind: "wrong", key: "total", message: `The subtotal says ${said}, but the items add up to ${many.toFixed(2)}`, detail: listed(rows, (r) => `${amount(r)} x ${r.money}`) }];
  }
  const SOME = /[-−]?\s?[$€£¥]\s?[-−]?\d[\d.,]*|[-−]?\d[\d.,]*\s?[$€£¥]/, FREE = /\bfree\b|gratis/i;
  const signed = (text) => (/[-−]/.test(text) ? -1 : 1) * worth(text);
  const EXTRAS = [[/ship|deliver|post|envio|tax|\bvat\b|\biva\b|fee|tip/i, 1], [/discount|coupon|promo|saving|descuento|cupon/i, -1]];
  // what there is to pay
  function bill() {
    const all = lines().filter((l) => visible(l.owner) && !l.owner.closest("option"));
    const at = all.findLastIndex((l) => /^(grand |order |cart |bag |estimated )?total\b(?! items)/i.test(l.line));
    const line = at < 0 ? null : [all[at].line, all[at + 1]?.line, all[at + 2]?.line].find((l) => l && SOME.test(l));
    if (!line) return null;
    const text = line.match(SOME)[0];
    return { text: text.trim(), value: signed(text), at, all };
  }
  // subtotal, shipping, tax and discount have to end up in the total
  function sums() {
    const pay = bill();
    if (!pay) return [];
    const from = pay.all.findLastIndex((l, i) => i < pay.at && /^(items? total|subtotal|sub-total)\b/i.test(l.line));
    if (from < 0 || pay.at - from > 14) return [];
    const parts = [];
    for (let i = from; i < pay.at; i++) {
      const { line } = pay.all[i];
      const money = line.match(SOME)?.[0] ?? (FREE.test(line) ? "0" : null);
      const name = line.replace(SOME, "").trim();
      if (/\p{L}{2}/u.test(name) && !(FREE.test(name) && !SOME.test(line) && parts.at(-1)?.money === null)) parts.push({ name, money }); else if (money !== null && parts.at(-1)?.money === null) parts.at(-1).money = money;
    }
    let sum = 0;
    for (const [i, { name, money }] of parts.entries()) {
      const sign = i ? EXTRAS.find(([re]) => re.test(name.normalize("NFD")))?.[1] : 1;
      if (!sign || money === null || /includ|incl\./i.test(name)) return [];
      sum += sign * Math.abs(signed(money));
    }
    if (parts.length < 2 || Math.abs(sum - pay.value) < 0.02) return [];
    return [{ kind: "wrong", key: "sums", message: `The total says ${pay.text}, but its parts add up to ${sum.toFixed(2)}`, detail: listed(parts, (p) => `${p.name}  ${p.money}`) }];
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

  const AMOUNT = /[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?[$€£¥]/g;
  const prices = (text) => (/\b(from|desde|excl|net|before tax|per|sin iva|save|off|over|up to)\b|\//i.test(text) ? [] : text.match(AMOUNT) ?? []);
  // what the page of one thing says it costs, next to its name
  function priced(name) {
    const all = lines().filter((l) => visible(l.owner)), title = all.find((l) => l.line.toLowerCase() === name.toLowerCase() && l.owner.closest("h1,h2,[itemprop=name]") && !card(l.owner))?.owner;
    for (let node = title?.parentElement, i = 0; node && node !== document.body && i < 4; node = node.parentElement, i++) {
      const found = all.filter((l) => node.contains(l.owner) && MONEY.test(l.line)).map((l) => l.line);
      if (found.length) return found;
    }
    return [];
  }

  return { MONEY, worth, prices, priced, ratio, isDark, views, bill, sums, scan, heavy, phone, order, total, samePicture };
})();
