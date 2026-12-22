export const KINDS = {
  injection: { label: "Unescaped HTML", severity: "high", why: "Text typed by a user was rendered as HTML. An attacker could use this to run scripts in someone else's browser (XSS)." },
  exception: { label: "Uncaught error", severity: "high", why: "The code crashed. Whatever should have happened next did not." },
  rejection: { label: "Unhandled promise rejection", severity: "high", why: "An async operation failed and nothing handled it, so the user gets no feedback." },
  http: { label: "Failed request", severity: "high", why: "The server refused or crashed on this request." },
  duplicate: { label: "Double submit", severity: "high", why: "A double click sent the same request twice. That can mean two orders or two charges." },
  loop: { label: "Request loop", severity: "high", why: "The page keeps asking for the same thing. Usually an effect or a listener that triggers itself." },
  limit: { label: "Ignored limit", severity: "medium", why: "The page took a value it should turn down, like a number over the maximum or a negative amount. Check it in your code and on the server, not only in the HTML." },
  silent: { label: "No error shown", severity: "medium", why: "The server turned the request down and the page did not tell the user." },
  text: { label: "Broken text", severity: "medium", why: "A failed calculation or a missing value ended up on the screen." },
  freeze: { label: "Page froze", severity: "medium", why: "The main thread was blocked, so the page ignored all input." },
  layout: { label: "Sideways scroll", severity: "medium", why: "Content is wider than the screen, so the page scrolls horizontally." },
  link: { label: "Broken link", severity: "medium", why: "The link leads nowhere." },
  resource: { label: "Broken file", severity: "medium", why: "An image, script or stylesheet failed to load." },
  console: { label: "Console error", severity: "low", why: "The page logged an error. Often the first hint of a bigger problem." }
};

// so "id 12" and "id 99" count as the same bug
export function fingerprint(bug) {
  return `${bug.kind}|${String(bug.key || bug.message).replace(/\d+/g, "#")}`;
}

const inline = (s) => String(s).replace(/\s+/g, " ").trim();

export function bugToMarkdown(bug, run) {
  const kind = KINDS[bug.kind];
  const lines = [
    `### ${kind.label}: ${inline(bug.message)}`, "",
    `**Severity:** ${kind.severity}  `,
    `**Page:** ${bug.url}  `,
    `**Found:** ${bug.at.toFixed(1)}s into the run`, "",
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
    `${run.bugs.length} bugs in ${run.elapsed.toFixed(0)} seconds and ${run.stepCount} actions on ${run.url}`, "",
    run.bugs.map((b) => bugToMarkdown(b, run)).join("\n\n---\n\n")].join("\n");
}
