import test from "node:test";
import assert from "node:assert/strict";
import { isLocalUrl } from "../extension/src/guard.js";
import { fingerprint, bugToMarkdown } from "../extension/src/bugs.js";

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
