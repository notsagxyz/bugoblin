import test from "node:test";
import assert from "node:assert/strict";
import { isLocalUrl, isWebUrl, pattern, stays } from "../extension/src/guard.js";
import { fingerprint, plan, compare, bugToMarkdown } from "../extension/src/bugs.js";
import { newer } from "../extension/src/update.js";
import "../extension/src/probes.js";

const probes = globalThis.BugoblinProbes;

test("only a higher version counts as new", () => {
  for (const [a, b] of [["0.6.1", "0.6.0"], ["0.10.0", "0.9.9"], ["v1.0.0", "0.99.99"]]) assert.equal(newer(a, b), true, a);
  for (const [a, b] of [["0.6.0", "0.6.0"], ["0.5.9", "0.6.0"], ["0.9.0", "0.10.0"], ["1.0.0-beta", "0.6.0"], ["<b>9.9.9</b>", "0.6.0"], [undefined, "0.6.0"]]) assert.equal(newer(a, b), false, String(a));
});

test("only local sites are allowed", () => {
  for (const url of ["http://localhost:3000/a", "https://localhost", "http://shop.localhost:8080", "http://127.0.0.1:5173"]) assert.equal(isLocalUrl(url), true, url);
  for (const url of ["https://example.com", "http://localhost.evil.com", "http://evil.com/localhost", "http://localhost@evil.com", "http://notlocalhost", "file:///C:/a.html", "chrome://settings", "", undefined]) assert.equal(isLocalUrl(url), false, String(url));
});
test("the same bug with different numbers is one bug", () => {
  assert.equal(fingerprint({ kind: "exception", message: "Bad id 12" }), fingerprint({ kind: "exception", message: "Bad id 99" }));
  assert.notEqual(fingerprint({ kind: "http", message: "x" }), fingerprint({ kind: "console", message: "x" }));
});
test("markdown includes steps and cannot break out of the code block", () => {
  const md = bugToMarkdown({ kind: "exception", message: "Boom", detail: "a\n```\nb", url: "http://localhost/", at: 1, steps: ['Click "Buy"'] }, { seed: 7 });
  assert.match(md, /1\. Click "Buy"/);
  assert.equal(md.match(/```/g).length, 2);
});
test("numbers go around the limits of the field", () => {
  const tried = probes.strange({ type: "number", min: "0", max: "100", step: "" });
  for (const v of ["-1", "101", "-100", "200", "-0", "0", "100", "0.5"]) assert.ok(tried.includes(v), `tries ${v}`);
  assert.deepEqual(probes.strange({ type: "number", min: "0", max: "1", step: "0.1" }).slice(0, 2), ["-0.1", "1.1"]);
  assert.ok(probes.strange({ type: "number", min: "", max: "" }).includes("-1"));
  assert.deepEqual(probes.strange({ type: "date", min: "2030-01-01", max: "2030-12-31" }).slice(0, 2), ["2029-12-31", "2031-01-01"]);
});
test("the rest of the form gets values that fit", () => {
  assert.equal(probes.sane({ type: "number", min: "5", max: "10", step: "" }), "6");
  assert.equal(probes.sane({ type: "number", min: "3", max: "3", step: "" }), "3");
  assert.equal(probes.sane({ type: "date", min: "2030-01-01", max: "" }), "2030-01-01");
});
test("broken text is told apart from normal writing", () => {
  for (const [text, found] of [["Total $NaN", "NaN"], ["Hello undefined", "undefined"], ["[object Object]", "[object Object]"], ["Due Invalid Date", "Invalid Date"], ["$undefined", "undefined"]]) assert.equal(probes.garbage(text), found, text);
  for (const text of ["x is undefined", "Cannot read properties of undefined", "Error: undefined", "The value can be undefined when nothing is set yet", "Nancy", "Infinity-pool", "To infinity"]) assert.equal(probes.garbage(text), null, text);
});
test("amounts and values are matched exactly", () => {
  assert.equal(probes.negativeMoney("Total $-84.00"), "$-84.00");
  assert.equal(probes.negativeMoney("$10-$20"), null);
  assert.ok(probes.mentions("Gift box × 200", "200"));
  assert.ok(probes.mentions("Seats: -1", "-1"));
  for (const text of ["$1200", "200.50", "2001", "1,200"]) assert.equal(probes.mentions(text, "200"), false, text);
});
test("a value added to what was already there is noticed", () => {
  assert.ok(probes.addsUp(["Gift box × 1"], "Gift box × 102", "101"));
  assert.ok(probes.addsUp(["Gift box"], "Gift box × 102", "101"));
  assert.equal(probes.addsUp(["Ember"], "Gift box × 102", "101"), false);
  assert.equal(probes.addsUp(["Gift box × 1"], "Gift box × 2", "101"), false);
  assert.equal(probes.addsUp(["3"], "104", "101"), false);
});
test("a wrong file is one the field does not ask for", () => {
  const [exe] = probes.files("image/*,.pdf");
  assert.equal(exe.name, "goblin.exe");
  assert.equal(probes.fits("image/*,.pdf", exe), false);
  assert.ok(probes.fits("image/*,.pdf", { name: "a.PDF", type: "" }));
  assert.ok(probes.fits(".jpg, image/png", { name: "a.png", type: "image/png" }));
  assert.ok(probes.fits("image/*", probes.goodFile("image/*")));
  assert.ok(probes.files("").every((f) => f.name !== "goblin.exe"));
});
test("good news is told apart from bad news", () => {
  for (const text of ["Message sent", "Thanks!", "Your order was placed", "Saved"]) assert.ok(probes.praises(text), text);
  for (const text of ["Your message was not sent", "Could not save, try again", "Nothing was saved", "Something went wrong"]) assert.equal(probes.praises(text), false, text);
  assert.ok(probes.waits("Saving…"));
  assert.equal(probes.waits("Saved"), false);
});
test("fields get what their name asks for", () => {
  const field = (f) => probes.sane({ type: "text", ...f });
  assert.equal(field({ name: "userEmail" }), "goblin@example.com");
  assert.equal(field({ name: "zip_code" }), "90210");
  assert.equal(field({ placeholder: "First name" }), "Gob");
  assert.equal(field({ name: "code", pattern: "\\d{4}" }), "1234");
  assert.ok(field({ name: "bio", minLength: 40 }).length >= 40);
  assert.ok(field({ name: "bio", maxLength: 5 }).length <= 5);
});
test("fields that depend on each other are found by name", () => {
  const field = (name, type = "date", more = {}) => ({ name, type, value: "", ...more });
  const pairs = (...fields) => probes.clashes(fields).map((c) => [c.first.name, c.last.name, ...c.values]);
  assert.deepEqual(pairs(field("start_date"), field("end_date")), [["start_date", "end_date", "2031-07-07", "2021-07-07"]]);
  assert.deepEqual(pairs(field("signed"), field("contractEnd"), field("contractStart"), field("trialStart")).map((p) => p.slice(0, 2)), [["contractStart", "contractEnd"]]);
  assert.deepEqual(pairs(field("desde", "text", { placeholder: "dd/mm/aaaa" }), field("hasta", "text", { placeholder: "dd/mm/aaaa" }))[0].slice(2), ["07/07/2031", "07/07/2021"]);
  assert.deepEqual(pairs(field("minPrice", "number"), field("maxPrice", "number"))[0].slice(2), ["90", "10"]);
  assert.deepEqual(pairs(field("current", "password"), field("password", "password"), field("confirmPassword", "password"))[0].slice(0, 2), ["password", "confirmPassword"]);
  assert.deepEqual(pairs(field("opens", "time"), field("closes", "time")), []);
  assert.deepEqual(pairs(field("birthday"), field("end_date")), []);
  assert.deepEqual(pairs(field("from", "email"), field("to", "email")), []);
});
test("some values are wrong for any page", () => {
  const rule = (name, type, value) => probes.brokenRule({ name, type, value, min: "", max: "", validity: {} });
  assert.equal(rule("age", "number", "-1"), "is an age");
  assert.equal(rule("age", "number", "30"), null);
  assert.equal(rule("discount_percent", "number", "101"), "can't go over 100%");
  assert.equal(rule("birthDate", "date", "9999-12-31"), "can't be in the future");
  assert.equal(rule("temperature", "number", "-1"), null);
  assert.equal(rule("page", "number", "-1"), null);
});
test("a date that moved to another day is noticed", () => {
  const iso = "2031-08-19";
  for (const line of ["8/18/2031", "18/08/2031", "Party on Aug 18, 2031", "18 de agosto", "2031-08-18T21:00", "August 20"]) assert.equal(probes.drift(["Party", line], iso), line, line);
  for (const line of ["8/19/2031", "19/08/31", "August 19th", "19 ago 2031", "$18.20", "Room 818", "18 guests"]) assert.equal(probes.drift(["Party", line], iso), null, line);
});
test("the way back to a bug starts where a form starts", () => {
  const act = (id, more) => ({ do: "act", id, href: `/${id}`, ...more });
  const moves = [act("a"), act("b"), act("name"), act("mail", { helping: true }), act("save", { sends: true }), act("c"), act("d")];
  const [short, full] = plan({ url: "/end", moves });
  assert.deepEqual([short.url, short.moves.length, full.url, full.moves.length], ["/name", 5, "/a", 7]);
  assert.deepEqual(plan({ url: "/end", phase: "phone", moves }), [{ url: "/end", moves: [] }]);
  assert.deepEqual(plan({ url: "/end" }), [{ url: "/end", moves: [] }]);
});
test("addresses are changed one part at a time", () => {
  const odd = (href) => probes.strangeAddresses(href).map((a) => a.href);
  assert.deepEqual(odd("http://localhost/item?id=5&tab=2").slice(0, 2), ["http://localhost/item?id=999999999&tab=2", "http://localhost/item?id=goblin&tab=2"]);
  assert.deepEqual(odd("http://localhost/users/7/edit"), ["http://localhost/users/999999999/edit", "http://localhost/users/goblin/edit"]);
  assert.match(odd("http://localhost/#/search?q=mug")[0], /#\/search\?q=.*bugoblin-xss/);
  assert.deepEqual(odd("http://localhost/about"), []);
});
test("nothing he types can change a database", () => {
  for (const type of ["text", "email", "url", "tel"]) assert.doesNotMatch(probes.strange({ type }).join("\n"), /\b(drop|delete|insert|update|alter|truncate)\b/i);
});
test("a run is compared with the ones before", () => {
  const run = (ids, reason = "finished", ignored = []) => ({ bugs: ids.map((id) => ({ id, message: id })), ignored: ignored.map((id) => ({ id })), startedAt: 5, reason });
  const first = run(["a", "b"]), one = compare(undefined, first);
  assert.equal(first.bugs[0].fresh, undefined, "nothing is new the first time");
  const second = run(["b", "c"]), two = compare(one, second);
  assert.deepEqual(second.bugs.map((b) => b.fresh), [false, true]);
  assert.deepEqual(two.unseen.map((b) => b.id), ["a"]);
  assert.deepEqual(compare(two, run(["b"], "stopped")).unseen, [], "a run that was cut short proves nothing");
  assert.deepEqual(compare(two, run(["b"], "finished", ["a"])).unseen.map((b) => b.id), ["c"], "ignored is not missing");
  let past = one;
  for (let i = 0; i < 4; i++) past = compare(past, run([]));
  assert.deepEqual(past.unseen, [], "it stops asking after a while");
});
test("he stays where he was let in", () => {
  assert.ok(stays("http://localhost:3000/a", "http://127.0.0.1:4000/b"));
  assert.ok(stays("https://shop.example/a", "https://shop.example/b"));
  for (const to of ["https://pay.shop.example/", "http://shop.example/", "https://shop.example.evil.com/", "http://localhost:3000/", "about:blank", undefined]) assert.ok(!stays("https://shop.example/a", to), String(to));
  assert.ok(!stays("http://localhost:3000/", "https://shop.example/"));
  assert.equal(pattern("http://shop.example:8080/a?b=1"), "http://shop.example:8080/*");
  for (const url of ["chrome://settings", "file:///C:/a.html", "about:blank", "", undefined]) assert.equal(isWebUrl(url), false, String(url));
});
test("he knows what goes in a field and what does not", () => {
  const field = (name, more = {}) => ({ type: "text", name: "", placeholder: "Type here", labels: [{ textContent: name }], ...more });
  for (const [name, kind] of [["Email", "email"], ["E-mail address *", "email"], ["Correo electrónico", "email"], ["Contact Number", "tel"], ["Teléfono", "tel"], ["Mobile phone", "tel"]]) assert.equal(probes.meaning(field(name)), kind, name);
  for (const name of ["Email or username", "Email subject", "Phone model", "Full name", "Notes", "Hotel"]) assert.equal(probes.meaning(field(name)), null, name);
  for (const format of ["yyyy-dd-mm", "yyyy-mm-dd", "dd/mm/aaaa"]) assert.equal(probes.meaning(field("Day", { placeholder: format })), "date", format);
  assert.equal(probes.misfit(field("Day", { placeholder: "dd/mm/yyyy" }), "wrong").value, "31/02/2030");
  assert.equal(probes.misfit(field("Full name"), "wrong"), null);
  assert.equal(probes.misfit({ type: "number", min: "0", max: "100", step: "" }, "wrong").value, "101");
  assert.equal(probes.misfit({ type: "number", min: "1", max: "", step: "" }, "wrong").value, "0");
  assert.equal(probes.misfit(field("Full name"), "missing"), null);
  assert.equal(probes.misfit(field("Full name"), "missing", { must: true }).value, "");
  assert.equal(probes.misfit(field("Notes", { type: "textarea" }), "long", { note: "Up to 250 characters" }).value.length, 251);
  assert.equal(probes.misfit(field("Full name", { maxLength: 40 }), "long"), null);
});
test("a limit written next to the field is read", () => {
  for (const [text, n] of [["Max 250 characters", 250], ["Up to 1000 characters", 1000], ["0/250", 250], ["Máximo 80 caracteres", 80], ["100 characters left", 100]]) assert.equal(probes.stated(text), n, text);
  assert.equal(probes.misfit({ type: "password", labels: [{ textContent: "Password" }] }, "wrong", { note: "At least 8 characters" }).value.length, 7);
  assert.equal(probes.misfit({ type: "password", labels: [{ textContent: "Password" }], minLength: 8 }, "wrong", { note: "At least 8 characters" }), null);
  for (const [text, n] of [["At least 8 characters", 8], ["8+ characters", 8], ["Minimum 10 characters", 10], ["Mínimo 6 caracteres", 6]]) assert.equal(probes.shortest(text), n, text);
  for (const text of ["Up to 80 characters", "At least one number", "Password"]) assert.equal(probes.shortest(text), null, text);
  for (const text of ["Page 1 of 20", "At least 8 characters", "Up to 1MB", "Notes", "12/05/2030"]) assert.equal(probes.stated(text), null, text);
});
