// 23x16, keep widths a multiple of 23 or it blurs
(() => {
  const COLORS = { g: "#6fbf44", d: "#3f7f2c", k: "#17261b", w: "#fff7d6", o: "#ff6b35", b: "#8a5630", s: "#c3ced3", h: "#8d9ba2" };
  const BODY = [
    "...oo........oo...",
    "....d........d....",
    ".....d......d.....",
    "....gggggggggg....",
    "....gggggggggg....",
    "g...gggggggggg...g",
    "gg..ggkggggkgg..gg",
    "dgggggkggggkgggggd",
    ".dggggggggggggggd.",
    "....ggkkkkkkgg....",
    "....gggwggwggg....",
    "....gggggggggggggggg",
    "....bbbbbbbbbb....",
    "....bbbbbbbbbb....",
    ".....gg....gg.....",
    ".....dd....dd....."
  ];
  const HAMMER = ["sssss", "sssss", "hhhhh", "..b..", "..b..", "..b..", "..b..", "..b.."];
  globalThis.BUGOBLIN_PIXELS = { COLORS, BODY, HAMMER };
  const draw = (rows, dx = 0, dy = 0) => rows.map((row, y) =>
    [...row.matchAll(/([a-z])\1*/g)].map((m) =>
      `<rect x="${m.index + dx}" y="${y + dy}" width="${m[0].length}" height="1" fill="${COLORS[m[1]]}"/>`).join("")).join("");
  globalThis.BUGOBLIN_SVG = `<svg viewBox="0 0 23 16" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<g class="bg-body">${draw(BODY)}</g><g class="bg-hammer">${draw(HAMMER, 18, 6)}</g></svg>`;
})();
