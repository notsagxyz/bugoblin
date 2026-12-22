import { KINDS, bugToMarkdown, runToMarkdown } from "./bugs.js";

const $ = (id) => document.getElementById(id);
$("art").innerHTML = BUGOBLIN_SVG;
let { lastRun: run } = await chrome.storage.local.get("lastRun");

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

const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const send = (msg) => chrome.runtime.sendMessage(msg);
const rank = { high: 0, medium: 1, low: 2 };
const repeats = new Map();
let busy = false;

const RESULTS = {
  still: () => "Still there. He did the same and it happened again.",
  gone: () => "It did not happen this time. If you changed the code, it looks fixed.",
  lost: (missing) => missing ? `He could not get that far: "${missing}" is not on the page.` : "He could not get that far.",
  stopped: () => "You stopped it before the end."
};
function repeatButton(bug, idle = "Repeat this bug") {
  if (!bug.id) return [];
  const { result, missing } = bug.again ?? {};
  const button = el("button", { className: "main", textContent: result ? "Repeat it again" : idle, disabled: busy }), note = el("p", { className: `again ${result ?? ""}`, textContent: RESULTS[result]?.(missing) ?? "" });
  note.setAttribute("role", "status");
  repeats.set(bug.id, button);
  button.onclick = async () => {
    busy = true;
    for (const b of repeats.values()) b.disabled = true;
    const res = await send({ type: "repeat", id: bug.id });
    if (!res?.error) return;
    busy = false;
    for (const b of repeats.values()) b.disabled = false;
    note.className = "again lost";
    note.textContent = res.error;
  };
  return [button, note];
}

function article(bug) {
  const kind = KINDS[bug.kind], [again, note] = repeatButton(bug);
  const steps = bug.steps.length ? bug.steps : ["Open the page"];
  const shot = bug.shot && el("button", { className: "shot", title: "See it full size" },
    el("img", { src: bug.shot, alt: `The page when he found it: ${kind.label}` }));
  if (shot) shot.onclick = () => { $("zoom").firstElementChild.src = bug.shot; $("zoom").showModal(); };
  const ignore = bug.id && el("button", { className: "ignore", textContent: "Ignore", title: "Leave it out of the reports of this site" });
  if (ignore) ignore.onclick = () => send({ type: "ignore", id: bug.id, on: true });
  return el("article", { className: `cut ${kind.severity} ${bug.shot ? "" : "bare"}` },
    el("div", {},
      el("div", { className: "level" }, el("i"), el("i"), el("i"),
        el("span", { textContent: `${kind.severity} severity${bug.count > 1 ? `, seen ${bug.count} times` : ""}` }),
        bug.fresh && el("b", { textContent: "New" })),
      el("h2", { textContent: kind.label }),
      el("p", { className: "message", textContent: bug.message }),
      el("p", { textContent: kind.why }),
      el("h3", { textContent: "What he did right before" }),
      el("ol", {}, ...steps.map((s) => el("li", { textContent: s }))),
      bug.detail && el("details", {}, el("summary", { textContent: "Technical details" }), el("pre", { textContent: bug.detail })),
      again, copyButton(el("button", { textContent: "Copy as GitHub issue" }), () => bugToMarkdown(bug, run)), ignore, note),
    shot);
}
function row(bug, ...actions) {
  return el("li", {}, el("div", {}, el("b", { textContent: KINDS[bug.kind].label }), el("p", { textContent: bug.message })), ...actions);
}

function render() {
  const { bugs, ignored = [], unseen = [] } = run, n = bugs.length, fresh = bugs.filter((b) => b.fresh).length;
  repeats.clear();
  $("title").textContent = n ? `${count(n, "bug")} in ${Math.round(run.elapsed)} seconds` : "The goblin found nothing";
  document.title = `${count(n, "bug")} | Bugoblin`;
  const early = { "left localhost": "The page left localhost, so the run ended early. ", "tab closed": "The tab was closed, so the run ended early. ", stopped: "You stopped this run early. " }[run.reason] ?? "";
  $("meta").textContent = `${early}${run.stepCount} actions${run.visited?.length > 1 ? ` on ${run.visited.length} pages, starting at` : " on"} ${run.url}. Seed ${run.seed}.${n || ignored.length ? "" : " That is a good sign, not a guarantee. Try a longer run."}`;
  $("since").hidden = !run.before;
  if (run.before) {
    const day = new Date(run.before).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" });
    $("since").textContent = `Compared with the run of ${day}: ${[fresh ? `${fresh} new` : "nothing new", n - fresh && `${n - fresh} from before`, unseen.length && `${unseen.length} not seen this time`].filter(Boolean).join(", ")}.`;
  }
  $("bugs").replaceChildren(...[...bugs].sort((a, b) => !!b.fresh - !!a.fresh || rank[KINDS[a.kind].severity] - rank[KINDS[b.kind].severity]).map(article));
  $("unseen").hidden = !unseen.length;
  $("unseen").querySelector("ul").replaceChildren(...unseen.map((bug) => {
    const [again, note] = repeatButton(bug, "Check it");
    const item = row(bug, again);
    item.firstChild.append(note);
    return item;
  }));
  $("ignored").hidden = !ignored.length;
  $("ignored").querySelector("summary").textContent = `${count(ignored.length, "ignored bug")}`;
  $("ignored").querySelector("ul").replaceChildren(...ignored.map((bug) => {
    const back = el("button", { textContent: "Report it again" });
    back.onclick = () => send({ type: "ignore", id: bug.id, on: false });
    return row(bug, back);
  }));
}

if (!run) {
  $("title").textContent = "No runs yet";
  $("meta").textContent = "Open your site on localhost and release the goblin from the toolbar.";
  document.querySelector(".row").hidden = true;
} else {
  render();
  copyButton($("copy"), () => runToMarkdown(run));
  $("save").onclick = () => {
    const url = URL.createObjectURL(new Blob([runToMarkdown(run)], { type: "text/markdown" }));
    el("a", { href: url, download: "bugoblin-report.md" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const results = (r) => [...r.bugs, ...(r.unseen ?? [])].map((b) => b.again?.at ?? 0).join();
  chrome.storage.local.onChanged.addListener(({ lastRun }) => {
    // another run has a report of its own
    if (lastRun?.newValue?.startedAt !== run.startedAt) return;
    if (results(run) !== results(lastRun.newValue)) busy = false;
    run = lastRun.newValue;
    render();
  });
}
$("zoom").onclick = () => $("zoom").close();
