export const KINDS = {
  sql: { label: "Database error", severity: "high", why: "A quote in the text broke a database query. Whatever people type is being pasted into the SQL, so someone could read or delete your data (SQL injection)." },
  secret: { label: "Exposed password", severity: "high", why: "The password ended up somewhere other people or scripts can read it: an address stays in the history and the server logs, and any script on the page can read the browser storage." },
  wrong: { label: "Wrong result", severity: "high", why: "The page showed something different from what was asked for." },
  door: { label: "Anyone can log in", severity: "high", why: "An account that does not exist got in with a made-up password. Check the password on the server and turn it down when it is wrong." },
  item: { label: "Wrong item", severity: "high", why: "He pressed the button of one item and the page used another. This happens when the code goes by the position in the list, and searching or sorting changes the positions. Use the id." },
  mangled: { label: "Changes what you save", severity: "high", why: "What people save is not what they get back. Look for numbers that lose their decimals or zeros, and for text that is escaped twice." },
  cancel: { label: "Cancel doesn't cancel", severity: "medium", why: "People cancel to leave things as they were." },
  stale: { label: "Old data left behind", severity: "medium", why: "The form still has what was typed for something else, so it is easy to save it in the wrong place. Clear it every time it opens." },
  field: { label: "Field doesn't work", severity: "high", why: "What people type or choose here is lost or ends up somewhere else." },
  blank: { label: "Blank page", severity: "high", why: "Everything on the page disappeared. In most frameworks one error while drawing takes the whole page down." },
  lie: { label: "False success", severity: "high", why: "The request failed and the page told the user it worked. Check the status of the response before saying so." },
  fragile: { label: "Breaks when something fails", severity: "high", why: "He made one thing fail on purpose, as a bad connection would, and the page could not cope with it." },
  stuck: { label: "Stuck", severity: "high", why: "The page never came back to a usable state, so the only way out is to reload it." },
  race: { label: "Old results win", severity: "high", why: "Two answers arrived in the wrong order and the page kept the old one. Cancel the previous request or ignore its answer." },
  injection: { label: "Unescaped HTML", severity: "high", why: "Text typed by a user was rendered as HTML. An attacker could use this to run scripts in someone else's browser (XSS)." },
  exception: { label: "Uncaught error", severity: "high", why: "The code crashed. Whatever should have happened next did not." },
  rejection: { label: "Unhandled promise rejection", severity: "high", why: "An async operation failed and nothing handled it, so the user gets no feedback." },
  http: { label: "Failed request", severity: "high", why: "The server refused or crashed on this request." },
  duplicate: { label: "Double submit", severity: "high", why: "A double click sent the same request twice. That can mean two orders or two charges." },
  loop: { label: "Request loop", severity: "high", why: "The page keeps asking for the same thing. Usually an effect or a listener that triggers itself." },
  limit: { label: "Ignored limit", severity: "medium", why: "The page took a value it should turn down, like a number over the maximum or a negative amount. Check it in your code and on the server, not only in the HTML." },
  unsaved: { label: "Not really saved", severity: "high", why: "The page took it and a reload brings back the old state, so people lose their work without knowing." },
  open: { label: "Open to anyone", severity: "high", why: "The server gives this out without asking who wants it. Hiding the page is not enough, the address answers to anybody." },
  clash: { label: "Impossible combination", severity: "high", why: "Each value is fine on its own, but together they make no sense. Compare one with the other in your code and on the server." },
  overwrite: { label: "Tabs overwrite each other", severity: "high", why: "Whoever saves last wipes what was saved in between, and nobody notices. Read the current data again before writing it, or send only what changed." },
  slow: { label: "No sign of life", severity: "medium", why: "On a slow connection nothing moves for seconds, so people think it did not work and press again. Show that something is on its way." },
  fit: { label: "Doesn't fit", severity: "medium", why: "Real names, translations and bigger letters take more room than the examples you designed with." },
  dead: { label: "Does nothing", severity: "medium", why: "People press it, nothing happens and they think the page is broken." },
  silent: { label: "No error shown", severity: "medium", why: "The server turned the request down and the page did not tell the user." },
  lost: { label: "Lost form", severity: "medium", why: "The request failed and the page threw away what the user had typed, so they have to start over." },
  endless: { label: "No length limit", severity: "low", why: "Nobody has a name with 5000 letters, but someone will paste a whole page. Set a maximum in the field and on the server." },
  upload: { label: "Wrong file accepted", severity: "medium", why: "The accept attribute only filters the file picker. The server has to check the file too." },
  history: { label: "Broken Back button", severity: "medium", why: "The address changed and the page did not follow it." },
  leak: { label: "Timers pile up", severity: "medium", why: "Every click starts another timer and none of them stop, so the page gets slower and repeats itself." },
  keyboard: { label: "No keyboard access", severity: "medium", why: "It answers to a click, but the Tab key skips it. People who move around with the keyboard or a screen reader can't use it." },
  access: { label: "Hard to use", severity: "medium", why: "Some people will not be able to read or use this, for example with a screen reader, low vision or a small screen." },
  text: { label: "Broken text", severity: "medium", why: "A failed calculation or a missing value ended up on the screen." },
  freeze: { label: "Page froze", severity: "medium", why: "The main thread was blocked, so the page ignored all input." },
  layout: { label: "Sideways scroll", severity: "medium", why: "Content is wider than the screen, so the page scrolls horizontally." },
  link: { label: "Broken link", severity: "medium", why: "The link leads nowhere." },
  resource: { label: "Broken file", severity: "medium", why: "An image, script or stylesheet failed to load." },
  heavy: { label: "Slow to load", severity: "low", why: "It feels fine on your computer and slow on a phone with a bad connection." },
  console: { label: "Console error", severity: "low", why: "The page logged an error. Often the first hint of a bigger problem." }
};

// so "id 12" and "id 99" count as the same bug
export function fingerprint(bug) {
  return `${bug.kind}|${String(bug.key || bug.message).replace(/\d+/g, "#")}`;
}

// where to start and what to do to get to a bug again: first the last few moves, then all of them
export function plan({ kind, url, phase, moves = [] }) {
  if (phase || !moves.length) return [{ url, moves: [] }];
  if (kind === "leak") return [{ url: moves.at(-1).href, moves: Array(4).fill(moves.at(-1)) }];
  let from = Math.max(0, moves.length - 3);
  // the button of a form is no use without what he typed before
  while (from && (moves[from].helping || moves[from].sends || moves[from].do === "back")) from--;
  const all = { url: moves[0].href, moves };
  return from ? [{ url: moves[from].href, moves: moves.slice(from) }, all] : [all];
}

// what is new since the last run on this site, and what he did not see this time
export function compare(past, { bugs, ignored = [], startedAt, reason }) {
  const known = past?.known ?? {}, now = new Set([...bugs, ...ignored].map((b) => b.id)), next = {};
  for (const bug of bugs) {
    if (past) bug.fresh = !known[bug.id];
    next[bug.id] = { ...bug, shot: null, fresh: undefined, again: undefined, missed: 0 };
  }
  // he picks at random, so once without seeing it is no proof that it is gone
  const unseen = reason !== "finished" ? [] : Object.values(known).filter((b) => !now.has(b.id) && b.missed < 3);
  for (const bug of reason === "finished" ? unseen : Object.values(known)) if (!now.has(bug.id)) next[bug.id] = { ...bug, missed: bug.missed + (reason === "finished" ? 1 : 0) };
  return { known: next, unseen, seenAt: startedAt };
}

const inline = (s) => String(s).replace(/\s+/g, " ").trim();

export function bugToMarkdown(bug, run) {
  const kind = KINDS[bug.kind];
  const lines = [
    `### ${kind.label}: ${inline(bug.message)}`, "",
    `**Severity:** ${kind.severity}  `,
    `**Page:** ${bug.url}  `,
    `**Found:** ${bug.at.toFixed(1)}s into the run${bug.fresh ? ", new since the last run" : ""}`, "",
    kind.why, "",
    "**What the goblin did right before**", "",
    ...(bug.steps.length ? bug.steps.map((s, i) => `${i + 1}. ${inline(s)}`) : ["1. Open the page"])
  ];
  if (bug.detail) lines.push("", "```", bug.detail.replace(/```/g, "'''"), "```");
  lines.push("", `<sub>Found by Bugoblin, seed ${run.seed}</sub>`);
  return lines.join("\n");
}

export function runToMarkdown(run) {
  return [`# Bugoblin report`, "",
    `${run.bugs.length} bugs in ${run.elapsed.toFixed(0)} seconds and ${run.stepCount} actions${run.visited?.length > 1 ? ` on ${run.visited.length} pages` : ""}, starting at ${run.url}`, "",
    run.bugs.map((b) => bugToMarkdown(b, run)).join("\n\n---\n\n")].join("\n");
}
