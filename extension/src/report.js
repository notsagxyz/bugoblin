import { KINDS, bugToMarkdown, runToMarkdown } from "./bugs.js";

const $ = (id) => document.getElementById(id);
$("art").innerHTML = BUGOBLIN_SVG;
const { lastRun: run } = await chrome.storage.local.get("lastRun");

// textContent only, bug text comes from the tested page
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}
function copyButton(button, text) {
  const idle = button.textContent;
  button.onclick = async () => {
    await navigator.clipboard.writeText(text());
    button.textContent = "Copied";
    setTimeout(() => { button.textContent = idle; }, 1500);
  };
  return button;
}

if (!run) {
  $("title").textContent = "No runs yet";
  $("meta").textContent = "Open your site on localhost and release the goblin from the toolbar.";
  document.querySelector(".row").hidden = true;
} else {
  const n = run.bugs.length;
  const secs = Math.round(run.elapsed);
  $("title").textContent = n ? `${n} ${n === 1 ? "bug" : "bugs"} in ${secs} seconds` : "The goblin found nothing";
  document.title = `${n} bugs | Bugoblin`;
  const early = { "left localhost": "The page left localhost, so the run ended early. ", "tab closed": "The tab was closed, so the run ended early. ", stopped: "You stopped this run early. " }[run.reason] ?? "";
  $("meta").textContent = `${early}${run.stepCount} actions${run.visited?.length > 1 ? ` on ${run.visited.length} pages, starting at` : " on"} ${run.url}. Seed ${run.seed}.${n ? "" : " That is a good sign, not a guarantee. Try a longer run."}`;
  copyButton($("copy"), () => runToMarkdown(run));
  $("save").onclick = () => {
    const url = URL.createObjectURL(new Blob([runToMarkdown(run)], { type: "text/markdown" }));
    el("a", { href: url, download: "bugoblin-report.md" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const rank = { high: 0, medium: 1, low: 2 };
  run.bugs.sort((a, b) => rank[KINDS[a.kind].severity] - rank[KINDS[b.kind].severity]);
  const repeats = new Map();
  const show = (bug, note, button) => {
    const { result, missing } = bug.again ?? {};
    note.className = `again ${result ?? ""}`;
    note.textContent = { still: "Still there. He did the same and it happened again.", gone: "It did not happen this time. If you changed the code, it looks fixed.",
      lost: missing ? `He could not get that far: "${missing}" is not on the page.` : "He could not get that far.", stopped: "You stopped it before the end." }[result] ?? "";
    button.textContent = result ? "Repeat it again" : "Repeat this bug";
  };
  const repeatButton = (bug) => {
    if (!bug.id) return [];
    const button = el("button", { className: "main" }), note = el("p");
    note.setAttribute("role", "status");
    show(bug, note, button);
    repeats.set(bug.id, { button, note });
    button.onclick = async () => {
      for (const { button: b } of repeats.values()) b.disabled = true;
      const res = await chrome.runtime.sendMessage({ type: "repeat", id: bug.id });
      if (!res?.error) return;
      for (const { button: b } of repeats.values()) b.disabled = false;
      note.className = "again lost";
      note.textContent = res.error;
    };
    return [button, note];
  };
  chrome.storage.local.onChanged.addListener(({ lastRun }) => {
    for (const bug of lastRun?.newValue?.bugs ?? []) {
      const known = repeats.get(bug.id), old = lastRun.oldValue?.bugs?.find((b) => b.id === bug.id);
      if (!known || bug.again?.at === old?.again?.at) continue;
      show(bug, known.note, known.button);
      for (const { button } of repeats.values()) button.disabled = false;
    }
  });
  for (const bug of run.bugs) {
    const kind = KINDS[bug.kind];
    const again = repeatButton(bug);
    const steps = bug.steps.length ? bug.steps : ["Open the page"];
    const shot = bug.shot && el("button", { className: "shot", title: "See it full size" },
      el("img", { src: bug.shot, alt: `The page when he found it: ${kind.label}` }));
    if (shot) shot.onclick = () => { $("zoom").firstElementChild.src = bug.shot; $("zoom").showModal(); };
    $("bugs").append(el("article", { className: `cut ${kind.severity} ${bug.shot ? "" : "bare"}` },
      el("div", {},
        el("div", { className: "level" }, el("i"), el("i"), el("i"),
          el("span", { textContent: `${kind.severity} severity${bug.count > 1 ? `, seen ${bug.count} times` : ""}` })),
        el("h2", { textContent: kind.label }),
        el("p", { className: "message", textContent: bug.message }),
        el("p", { textContent: kind.why }),
        el("h3", { textContent: "What he did right before" }),
        el("ol", {}, ...steps.map((s) => el("li", { textContent: s }))),
        bug.detail && el("details", {}, el("summary", { textContent: "Technical details" }), el("pre", { textContent: bug.detail })),
        again[0], copyButton(el("button", { textContent: "Copy as GitHub issue" }), () => bugToMarkdown(bug, run)), again[1]),
      shot));
  }
}
$("zoom").onclick = () => $("zoom").close();
