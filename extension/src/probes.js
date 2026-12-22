globalThis.BugoblinProbes ??= (() => {
  const XSS = '<img src="bugoblin-xss">';
  const MARKUP = `${XSS}goblin{{7*7}}`;
  const LONG = "W".repeat(180);
  const JUNK = {
    text: [MARKUP, LONG, "   ", "👺🔥 goblin was here", `">${XSS}`, "'; DROP TABLE users; --", "null", "Zoë O'Brien-Smythe"],
    email: ["goblin@example.com", "not-an-email", "GOBLIN+bugs@example.com", `${"g".repeat(60)}@example.com`],
    tel: ["+1 (555) 010-0199", "000", "call me"],
    url: ["https://example.com/?q=%F0%9F%91%BA", "goblin", "javascript:void(0)"],
    date: ["0001-01-01", "9999-12-31", "2024-02-29"], time: ["00:00", "23:59"],
    "datetime-local": ["0001-01-01T00:00", "9999-12-31T23:59"], month: ["0001-01", "9999-12"], week: ["2020-W53", "0001-W01"]
  };
  const SANE = {
    email: "goblin@example.com", tel: "+15550100199", url: "https://example.com/", password: "Goblin-1234!",
    date: "2030-06-15", time: "12:00", "datetime-local": "2030-06-15T12:00", month: "2030-06", week: "2030-W24"
  };
  const unique = (list) => [...new Set(list)];
  const limit = (raw) => raw === null || raw === undefined || raw === "" || Number.isNaN(Number(raw)) ? null : Number(raw);
  const plain = (n) => String(Number(n.toFixed(6)));

  function numbers({ min, max, step }) {
    const lo = limit(min), hi = limit(max), by = limit(step) || 1;
    if (lo === null && hi === null) return ["-1", "0", "99999999999", "-100", "0.5", "-0", "1e21"];
    const far = Math.max(Math.abs(hi ?? 0), Math.abs(lo ?? 0), 50);
    const edges = [];
    if (lo !== null) edges.push(lo - by);
    if (hi !== null) edges.push(hi + by);
    if (lo !== null) edges.push(lo - far);
    if (hi !== null) edges.push(hi + far);
    const inside = [...(lo === null || lo <= 0 ? ["-0"] : []), ...[lo, hi].filter((n) => n !== null).map(plain)];
    return unique([...edges.map(plain), ...inside, plain((lo ?? hi) + by / 2)]);
  }
  function nextDay(date, days) {
    const d = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return null;
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  const isNumeric = (f) => f.type === "number" || /^(numeric|decimal)$/.test(f.inputMode ?? "");
  // f is an input, or anything with the same properties
  function strange(f) {
    if (isNumeric(f)) return numbers(f);
    if (f.type === "date") return unique([f.min && nextDay(f.min, -1), f.max && nextDay(f.max, 1), ...JUNK.date].filter(Boolean));
    const list = JUNK[f.type] ?? JUNK.text;
    if (!f.required) return list;
    return list === JUNK.text ? [MARKUP, "   ", ...list.filter((v) => v !== MARKUP && v !== "   ")] : [...list, ""];
  }
  function sane(f) {
    if (isNumeric(f)) {
      const lo = limit(f.min), hi = limit(f.max);
      return plain(lo !== null ? lo + (hi === lo ? 0 : limit(f.step) || 1) : hi !== null ? Math.min(1, hi) : 1);
    }
    if (f.type === "date" && (f.min || f.max)) return f.min || f.max;
    return SANE[f.type] ?? "Gob Goblinson";
  }

  // minlength and maxlength are left out: the browser only enforces them on real typing
  function brokenRule(el) {
    const v = el.validity;
    if (!v || v.customError) return null;
    if (v.valueMissing) return "is required";
    if (el.required && !el.value.trim()) return "is required";
    if (v.rangeUnderflow || v.rangeOverflow) {
      return el.min && el.max ? `accepts ${el.min} to ${el.max}` : el.min ? `starts at ${el.min}` : `stops at ${el.max}`;
    }
    if (v.stepMismatch && el.step) return `goes in steps of ${el.step}`;
    if (v.typeMismatch) return el.type === "email" ? "asks for an email" : `asks for a ${el.type}`;
    if (v.patternMismatch) return "asks for a set format";
    return null;
  }

  // the word "undefined" is fine in an article, so it only counts in short bits of text
  function garbage(text) {
    const found = text.match(/\[object [A-Z]\w*\]|\bInvalid Date\b/)?.[0] ??
      (text.length <= 80 ? text.match(/(?<![\w-])NaN(?![\w-])|(?<!\w)-?Infinity(?![\w-])/)?.[0] : null);
    if (found) return found;
    if (/^\W*undefined\W*$/.test(text) || /[$€£¥]\s?undefined\b/.test(text)) return "undefined";
    return text.length <= 40 && /\bundefined\b/.test(text) && !/\b(of|is|was|not|reading|or|and) undefined|undefined (is|was|or|and|variable|behaviou?r)|:.*undefined/i.test(text) ? "undefined" : null;
  }
  const negativeMoney = (text) => text.match(/(?:[$€£¥]\s?[-−]|(?<![\w.,])[-−]\s?[$€£¥]\s?)\d[\d.,]*/)?.[0] ?? null;
  const complains = (text) => /\b(between|must|invalid|error|least|most|max(imum)?|min(imum)?|too|only|cannot|can't|not|limit|valid|sorry|please|exceeds?|allowed|out of)\b/i.test(text);
  function mentions(text, value) {
    const n = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![\\d.,−-])${n}(?:\\.0+)?(?![\\d]|[.,]\\d)`).test(text);
  }

  const words = (text) => (text.match(/\p{L}+/gu) ?? []).join(" ").toLowerCase();
  const amounts = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  // "Gift box × 1" that turns into "Gift box × 102" took 101 too
  function addsUp(before, text, value) {
    const name = words(text), now = amounts(text);
    if (!name || now.length !== 1) return false;
    return before.some((old) => words(old) === name && (amounts(old)[0] ?? 1) + Number(value) === now[0]);
  }

  return { XSS, addsUp, isNumeric, strange, sane, brokenRule, garbage, negativeMoney, complains, mentions };
})();
