import test from "node:test";
import assert from "node:assert/strict";
import { isLocalUrl } from "../extension/src/guard.js";
import { fingerprint, bugToMarkdown } from "../extension/src/bugs.js";
import "../extension/src/probes.js";

const probes = globalThis.BugoblinProbes;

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
