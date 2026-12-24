globalThis.BugoblinProbes ??= (() => {
  const XSS = '<img src="bugoblin-xss">';
  const MARKUP = `${XSS}goblin{{7*7}}'`;
  const LONG = "W".repeat(180);
  const JUNK = {
    text: [MARKUP, LONG, "   ", "👺🔥 goblin was here", `">${XSS}`, "goblin's \"mug\"", "constructor", "null", "\u202Egoblin", "Zoë O'Brien-Smythe"],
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

  const BIRTH = /birth|nacimiento|\bdob\b/;
  const isNumeric = (f) => f.type === "number" || /^(numeric|decimal)$/.test(f.inputMode ?? "");
  // f is an input, or anything with the same properties
  function strange(f) {
    if (isNumeric(f)) return numbers(f);
    if (f.type === "date") return unique([BIRTH.test(hintOf(f)) && "9999-12-31", f.min && nextDay(f.min, -1), f.max && nextDay(f.max, 1), ...JUNK.date].filter(Boolean));
    const list = JUNK[f.type] ?? JUNK.text;
    if (!f.required) return list;
    return list === JUNK.text ? [MARKUP, "   ", ...list.filter((v) => v !== MARKUP && v !== "   ")] : [...list, ""];
  }
  // plenty of fields are type="text" and only the name says what goes in them
  const HINTS = [
    [/e-?mail|\bcorreo\b/, "goblin@example.com"], [/pass(word|phrase|wd)?\b|\bpwd/, SANE.password], [/card.?(number|no\b)|cc-?num/, "4242424242424242"], [/\bcv[cv]\b|cvc|security.?code/, "123"],
    [/expir|\bexp\b|mm ?\/ ?yy/, "12/34"], [/phone|mobile|\btel\b|\bfax\b|whatsapp|contact.?n(o\b|um)|telefon|celular|\bmovil/, "5550100199"], [/zip|postal|post.?code|\bplz\b|\bcep\b/, "90210"], [/\burl\b|website|link/, SANE.url], [/quantity|\bqty\b|\bage\b|amount|price|cantidad|\bedad\b|precio|importe|\bmonto\b/, "1"],
    [/country|\bpais\b/, "Argentina"], [/\bcity|town|ciudad|localidad/, "Goblinville"], [/address|street|direccion|domicilio|\bcalle\b/, "12 Cave Street"], [/last.?name|surname|family|apellido/, "Goblinson"], [/first.?name|given|\bnombre\b/, "Gob"], [/user.?name|login|nick/, "goblin"], [/\byear/, "2030"], [BIRTH, "1990-06-15"], [/\bdate|fecha/, "2030-06-15"]
  ];
  const named = (f) => f.labels?.[0]?.textContent ?? globalThis.BugoblinDom?.caption(f)?.text;
  const hintOf = (f) => [f.name, f.id, f.autocomplete, f.placeholder?.replace(/^(type|enter|write|select|choose)\b/i, ""), f.getAttribute?.("aria-label"), named(f)].filter(Boolean).join(" ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/_/g, " ").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function worded(f) {
    const hint = hintOf(f);
    const guess = HINTS.find(([re]) => re.test(hint))?.[1];
    let shape = null;
    try { shape = f.pattern && new RegExp(`^(?:${f.pattern})$`, "u"); } catch {}
    const least = f.minLength > 0 ? f.minLength : 0, most = f.maxLength > 0 ? f.maxLength : Infinity;
    const fine = (v) => v && v.length >= least && v.length <= most && (!shape || shape.test(v));
    const plainText = "Gob Goblinson";
    return [guess, plainText, "goblin", "Goblin", "GOB", "123", "1234", "12345", "123456", "5550100199", "555-0100", "AB123"].find(fine) ?? (guess ?? plainText).padEnd(least, " goblin").slice(0, most);
  }
  // two fields that only make sense in one order
  const FIRST = /\b(start|begin|since|check.?in|depart|pick.?up|open|issue|hire|valid.?from)|inicio|desde|entrada|emision|apertura/;
  const LAST = /\b(end|finish|until|till|through|check.?out|return|drop.?off|clos|expir|due|terminat|valid.?to)|\bfin\b|finaliz|hasta|salida|vencimiento|devolucion|cierre/;
  const LEAST = /\bmin(imum)?\b|\blow(est)?\b|minimo/, MOST = /\bmax(imum)?\b|\bhigh(est)?\b|maximo/;
  const AGAIN = /\b(confirm|repeat|again|verify|re.?type|re.?enter)|repet|repita/;
  const SHAPE = /\b(d{1,2}|m{1,2}|y{2,4}|a{4})([/.-])(d{1,2}|m{1,2})\2(d{1,2}|m{1,2}|y{2,4}|a{4})\b/i;
  const shapeOf = (f) => [f.placeholder, named(f)].map((t) => t?.match(SHAPE)?.[0]).find(Boolean);
  function dated(f) {
    if (/^(date|datetime-local|month|week)$/.test(f.type)) return f.type;
    return f.type === "text" && !isNumeric(f) && shapeOf(f) ? "text" : null;
  }
  function side(f) {
    const hint = hintOf(f), [first, last] = isNumeric(f) ? [LEAST, MOST] : [FIRST, LAST];
    if (first.test(hint) !== last.test(hint)) return first.test(hint) ? "first" : "last";
    if (first.test(hint) || isNumeric(f)) return null;
    const from = /\bfrom\b/.test(hint), to = /\bto\b/.test(hint);
    return from === to ? null : from ? "first" : "last";
  }
  function asDate(f, day) {
    const [y, m, d] = day.split("-");
    if (f.type === "datetime-local") return `${day}T12:00`;
    if (f.type === "month") return `${y}-${m}`;
    if (f.type === "week") return `${y}-W24`;
    if (f.type !== "text") return day;
    return shapeOf(f).replace(/[dmya]+/gi, (part) => /d/i.test(part) ? d : /m/i.test(part) ? m : y.slice(-Math.max(part.length, 2)));
  }
  const nameless = (f, words) => (f.name || f.id || "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[_-]/g, " ").replace(new RegExp(words.source, "g"), "").replace(/\b(from|to)\b|\W/g, "");
  // pairs of fields in one form that can contradict each other, with values that do
  function clashes(fields, past = () => false) {
    const found = [];
    const family = (f) => isNumeric(f) ? "number" : dated(f);
    for (const last of fields.filter((f) => family(f) && side(f) === "last")) {
      const firsts = fields.filter((f) => family(f) === family(last) && side(f) === "first");
      const number = isNumeric(last), stem = nameless(last, number ? MOST : LAST);
      const first = firsts.find((f) => nameless(f, number ? LEAST : FIRST) === stem) ?? (firsts.length === 1 ? firsts[0] : null);
      if (!first) continue;
      if (first.calendar || last.calendar) {
        if (first.calendar && last.calendar) found.push({ first, last, values: [first.high, last.low], says: "can be earlier than" });
        continue;
      }
      if (first.list && !first.high || last.list && !last.low) continue;
      // the same day and month, so it reads the same in every country
      const [later, sooner] = !number && (past(first) || past(last)) ? [2021, 2011] : [2031, 2021];
      const high = first.high || first.max || (number ? "90" : asDate(first, `${later}-07-07`)), low = last.low || last.min || (number ? "10" : asDate(last, `${sooner}-07-07`));
      if (number ? Number(high) <= Number(low) : family(last) !== "text" && high <= low) continue;
      found.push({ first, last, values: [high, low], says: number ? "can be lower than" : "can be earlier than" });
    }
    const secret = (f) => f.type === "password" || /pass(word|wd)?\b|contrasena/.test(hintOf(f)) ? "password" : f.type === "email" || /e-?mail|correo/.test(hintOf(f)) ? "email" : null;
    for (const [i, last] of fields.entries()) {
      if (!secret(last) || !AGAIN.test(hintOf(last))) continue;
      const first = fields.slice(0, i).findLast((f) => secret(f) === secret(last) && !AGAIN.test(hintOf(f)));
      if (first) found.push({ first, last, values: secret(last) === "email" ? [SANE.email, "someone.else@example.com"] : [SANE.password, "Goblin-4321!"], says: "can be different from", twin: true });
    }
    return found;
  }
  const NAMES = "jan|ene|january|enero,feb|february|febrero,mar|march|marzo,apr|abr|april|abril,may|mayo,jun|june|junio,jul|july|julio,aug|ago|august|agosto,sep|sept|september|septiembre|setiembre,oct|october|octubre,nov|november|noviembre,dec|dic|december|diciembre".split(",");
  function showsDay(text, iso) {
    const [y, m, d] = iso.split("-"), year = `(?:${y}|${y.slice(2)})`, [mm, dd] = [`0?${+m}`, `0?${+d}`], name = `(?:${NAMES[m - 1]})\\.?`;
    return new RegExp(`(?<!\\d)(?:${y}[-/.]${mm}[-/.]${dd}|${mm}[-/.]${dd}[-/.]${year}|${dd}[-/.]${mm}[-/.]${year}|${dd}(?:st|nd|rd|th)?(?: of| de)? ${name})(?!\\d)|\\b${name} ${dd}(?!\\d)`, "i").test(text);
  }
  // the line that shows the day before or after, when none shows the right one
  function drift(text, iso) {
    if (text.some((l) => showsDay(l, iso))) return null;
    return text.find((l) => showsDay(l, nextDay(iso, -1)) || showsDay(l, nextDay(iso, 1))) ?? null;
  }
  // what goes in a field that is just type="text", going by its name
  function meaning(f) {
    if (/^(email|tel|url)$/.test(f.type)) return f.type;
    if (dated(f)) return "date";
    if (f.type !== "text" || isNumeric(f)) return null;
    const text = hintOf(f);
    if (/\b(or|and|o|y|subject|asunto|template|body|message|username|usuario|title|format|signature|server|host|domain|list|model|type|brand|plan|case|search|find|filter|buscar)\b|\?/.test(text)) return null;
    if (/\b(e-?mail|correo)\b/.test(text)) return "email";
    return /\b(phone|telephone|mobile|cell|tel|fax|whatsapp|telefono|celular|movil|telefone|telefon|contact (no|num|number))\b/.test(text) ? "tel" : null;
  }
  // "up to 250 characters", "0/250"
  function stated(text) {
    text = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const LETTERS = "(?:characters|chars|letters|caracteres|letras|zeichen)";
    const found = text.match(new RegExp(`(?:max(?:imum|imo)?|up to|at most|no more than|limit(?:ed to)?|hasta|maximo)\\D{0,12}(\\d{1,4}) ?${LETTERS}`, "i")) ?? text.match(new RegExp(`(\\d{1,4}) ?${LETTERS} ?(?:max|or less|or fewer|limit|left|remaining|como max)`, "i")) ?? text.match(/(?:^|\s)\d{1,4} ?\/ ?(\d{2,4})(?:\s|$)/);
    return found ? Number(found[1]) : null;
  }
  // "at least 8 characters", "8+ characters"
  function shortest(text) {
    text = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const found = text.match(/(?:min(?:imum|imo)?|at least|al menos|no less than)\D{0,12}(\d{1,2}) ?(?:characters|chars|letters|caracteres|zeichen)/i) ?? text.match(/(\d{1,2}) ?(?:\+ ?(?:characters|chars|caracteres)|(?:characters|chars|caracteres) ?(?:or more|min|o mas|minimo))/i);
    return found ? Number(found[1]) : null;
  }
  const range = ({ min, max }) => min && max ? `accepts ${min} to ${max}` : min ? `starts at ${min}` : `stops at ${max}`;
  const IS = { email: "asks for an email", tel: "asks for a phone number", url: "asks for a web address", date: "asks for a date" };
  // one value the field should turn down: of the wrong kind, missing or far too long
  function misfit(f, how, { must = f.required, note = "" } = {}) {
    const kind = meaning(f), name = { email: "an email", tel: "a phone number" }[kind];
    if (how === "missing") return must ? { value: "", rule: "is required", took: "nothing" } : null;
    if (how === "wrong") {
      const few = f.type === "password" && !(f.minLength > 0) ? shortest(note) : null;
      if (few > 3 && few < 20) return { value: "Go1!in9xR#k2Lw8$vQz".slice(0, few - 1), rule: `asks for at least ${few} characters`, took: `${few - 1}` };
      const lo = isNumeric(f) ? limit(f.min) : null, hi = isNumeric(f) ? limit(f.max) : null, by = limit(f.step) || 1;
      if (lo !== null || hi !== null) return { value: plain(hi !== null ? hi + by : lo - by), rule: range(f), numeric: true };
      if (kind === "date") return f.type === "text" ? { value: asDate(f, "2030-02-31"), rule: IS.date, took: "31 February" } : null;
      return kind === "email" ? { value: "not-an-email", rule: IS.email } : kind === "tel" ? { value: "call me", rule: IS.tel } : null;
    }
    const most = stated(note), long = (n) => "goblin ".repeat(Math.ceil(n / 7)).slice(0, n - 1) + "!";
    if (f.maxLength > 0 || kind === "date" || kind === "url" || isNumeric(f) || f.type === "password") return null;
    if (most) return { value: long(most + 1), rule: `stops at ${most} characters`, took: `${most + 1}` };
    if (name) return kind === "tel" ? { value: "5".repeat(40), rule: `is ${name}`, took: "40 digits" } : { value: `${"g".repeat(300)}@example.com`, rule: `is ${name}`, took: "312 characters" };
    return f.type === "textarea" ? { value: long(20000), rule: null, took: "20000 characters" } : f.type === "text" && !/^\d+$/.test(worded(f)) ? { value: long(5000), rule: "has no limit", took: "5000 characters", endless: true } : null;
  }
  // taking the wrong kind of thing, too much of it or nothing at all are different bugs
  const limitKey = (name, rule) => `limit ${name}${/^(asks for|is an? |stops at .* characters)/.test(rule) ? ` ${rule}` : ""}`;
  // values that no field with this name should take, even when the page sets no limits
  function nonsense(f) {
    const hint = hintOf(f), n = Number(f.value);
    if (isNumeric(f) && f.value !== "" && !(Number(f.min) < 0)) {
      if (/\bage\b|\bedad\b/.test(hint) && (n < 0 || n > 150)) return "is an age";
      if (n > 100 && /percent|porcentaje|%/.test(hint) && /discount|descuento|\boff\b/.test(hint)) return "can't go over 100%";
      if (n < 0 && /\b(quantity|qty|seats|guests|people|price|salary|duration|weight|height|percent)|cantidad|precio|sueldo|porcentaje/.test(hint)) return "can't be negative";
    }
    if (f.type === "date" && f.value > new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10) && BIRTH.test(hint)) return "can't be in the future";
    if (f.type === "text" && f.value?.trim()) {
      const kind = meaning(f);
      if (kind === "email" && !/^\S+@\S+$/.test(f.value.trim())) return IS.email;
      if (/^(tel|date)$/.test(kind) && (!/\d/.test(f.value) || /[<>{}]/.test(f.value))) return IS[kind];
    }
    return null;
  }
  function sane(f, past = false) {
    if (isNumeric(f)) {
      const lo = limit(f.min), hi = limit(f.max);
      return plain(lo !== null ? lo + (hi === lo ? 0 : limit(f.step) || 1) : hi !== null ? Math.min(1, hi) : 1);
    }
    if (f.type === "date" && (f.min || f.max)) return side(f) === "last" ? f.max || nextDay(f.min, 30) : f.min || f.max;
    const kind = dated(f);
    if (kind) return asDate(f, BIRTH.test(hintOf(f)) ? "1990-06-15" : `${past ? 2020 : 2030}-${side(f) === "last" ? 12 : "06"}-15`);
    return SANE[f.type] ?? worded(f);
  }

  const PIXEL = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
  const TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".pdf": "application/pdf", ".csv": "text/csv", ".txt": "text/plain" };
  const wanted = (accept) => String(accept ?? "").split(",").map((a) => a.trim().toLowerCase()).filter(Boolean);
  const fits = (accept, { name, type }) => wanted(accept).some((a) => a === "*/*" || (a.startsWith(".") ? name.toLowerCase().endsWith(a) : a.endsWith("/*") ? type.startsWith(a.slice(0, -1)) : a === type));
  function goodFile(accept) {
    const list = wanted(accept);
    const ext = list.find((a) => a.startsWith(".")) ?? Object.keys(TYPES).find((e) => list.some((a) => a === TYPES[e])) ?? ".png";
    return new File([PIXEL], `goblin${ext}`, { type: TYPES[ext] ?? "" });
  }
  // the .exe is a line of text, nothing that could run
  function files(accept) {
    const good = goodFile(accept), ext = good.name.slice(good.name.lastIndexOf("."));
    const wrong = new File(["not really a program"], "goblin.exe", { type: "application/x-msdownload" });
    return [...(accept ? [wrong] : []), new File([], `empty${ext}`, { type: good.type }), new File([PIXEL], `👺 goblin's file (1) ${"o".repeat(80)}${ext}`, { type: good.type })];
  }

  // minlength and maxlength are left out: the browser only enforces them on real typing
  function brokenRule(el) {
    const v = el.validity;
    if (!v || v.customError) return null;
    if (v.valueMissing) return "is required";
    if (el.required && !el.value.trim()) return "is required";
    if (v.rangeUnderflow || v.rangeOverflow) {
      return range(el);
    }
    if (v.stepMismatch && el.step) return `goes in steps of ${el.step}`;
    if (v.typeMismatch) return el.type === "email" ? "asks for an email" : `asks for a ${el.type}`;
    if (v.patternMismatch) return "asks for a set format";
    return nonsense(el);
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
  const complains = (text) => /\b(between|must|invalid|error|least|most|max(imum)?|min(imum)?|too|only|cannot|can't|not|limit|valid|sorry|please|exceeds?|allowed|out of|debe|no puede|inv.lid[oa]|m.ximo|m.nimo)\b/i.test(text);
  const objects = (text) => text.length < 200 && /\b(invalid|errors?|must|cannot|can.?t|should|before|after|later|earlier|match|differ(ent)?|wrong|again|required|not valid|debe|inv.lid[oa]|posterior|anterior|mayor|menor|coinciden?|no puede)\b/i.test(text);
  const praises = (text) => text.length < 120 && /\b(thanks|thank you|saved|sent|success(ful(ly)?)?|done|added|posted|subscribed|ordered|confirmed|booked|placed|created|updated|welcome|all set|gracias|guardad[oa]|cread[oa]|enviad[oa]|agregad[oa]|registrad[oa]|xito)\b/i.test(text) &&
    !/\b(fail(ed|s)?|error|again|wrong|problem|offline|later|sorry|unable|not|no|could|couldn.?t|can.?t|cannot|wasn.?t|isn.?t|nothing|to be)\b/i.test(text);
  const regrets = (text) => text.length < 200 && /\b(fail(ed|s)?|error|could ?n.t|could not|can.?t|cannot|try again|wrong|offline|unable|sorry|problem)\b/i.test(text);
  const waits = (text) => text.length < 40 && /^\W*(loading|saving|sending|submitting|processing|please wait|working|uploading|searching)\b/i.test(text);
  const SQL = /SQL syntax|SQLITE_ERROR|SQLSTATE\[|unterminated quoted (string|identifier)|syntax error at or near|ORA-\d{5}|unrecognized token: |near ".{0,40}": syntax error/i;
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

  // what a page can be asked for through its address
  function strangeAddresses(href) {
    const url = new URL(href), found = [];
    const hash = url.hash.match(/^(#!?\/[^?]*)(\?.*)?$/);
    const query = new URLSearchParams(hash ? hash[2] ?? "" : url.search);
    const build = (path, params) => {
      const next = new URL(url), tail = params.size ? `?${params}` : "";
      if (hash) next.hash = path + tail; else { next.pathname = path; next.search = tail; }
      return next.href;
    };
    const path = hash ? hash[1] : url.pathname;
    for (const [key, value] of query) {
      for (const odd of /^\d+$/.test(value) ? ["999999999", "goblin"] : [XSS]) {
        const params = new URLSearchParams(query);
        params.set(key, odd);
        found.push({ what: `${key}=${odd}`, href: build(path, params) });
      }
    }
    const parts = path.split("/"), i = parts.findLastIndex((p) => /^\d+$/.test(p));
    if (i > 0) for (const odd of ["999999999", "goblin"]) found.push({ what: `${parts.with(i, odd).join("/")}`, href: build(parts.with(i, odd).join("/"), query) });
    return found.slice(0, 4);
  }

  return { strangeAddresses, XSS, PASSWORD: SANE.password, SQL, addsUp, files, fits, goodFile, praises, regrets, objects, clashes, meaning, misfit, stated, shortest, limitKey, hintOf, dated, side, asDate, drift, waits, isNumeric, strange, sane, brokenRule, garbage, negativeMoney, complains, mentions };
})();
