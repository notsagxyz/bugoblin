import "@fontsource/jersey-10/400.css";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "lenis/dist/lenis.css";
import "./style.css";
import Lenis from "lenis";
import { floatScrollbar } from "./scrollbar.js";
import { createSound } from "./sound.js";
import "../extension/src/goblin-art.js";

const $ = (s) => document.querySelector(s);
const stage = $("#stage"), play = $("#play"), tally = $("#tally"), latest = $("#latest");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const steps = [...document.querySelectorAll(".step")];
let done = false;

// a reload starts the show again; going back keeps the place
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  history.scrollRestoration = "manual";
  // Chrome puts the old position back on the first layout, so that has to happen before the reset
  const top = () => { if (scrollY) scrollTo(0, 0); };
  top();
  addEventListener("load", top, { once: true });
  addEventListener("pagehide", () => { history.scrollRestoration = "auto"; });
}

let lenis;
if (!calm) {
  lenis = new Lenis({ autoRaf: true, lerp: 0.11 });

  const receipt = $(".receipt"), roller = $(".roller");
  let last = -1, rest;
  const unroll = () => {
    const box = receipt.getBoundingClientRect();
    const p = Math.min(1, Math.max(0.04, (innerHeight * 0.78 - box.top) / box.height));
    if (Math.abs(p - last) < 0.0005) return;
    last = p;
    receipt.style.setProperty("--p", p.toFixed(4));
    roller.classList.add("walking");
    clearTimeout(rest);
    rest = setTimeout(() => roller.classList.remove("walking"), 140);
  };
  addEventListener("scroll", unroll, { passive: true });
  addEventListener("resize", unroll);
  unroll();
}
floatScrollbar((top, instant) => lenis ? lenis.scrollTo(top, { immediate: instant }) : scrollTo(0, top));
$(".roller").innerHTML = globalThis.BUGOBLIN_SVG;

try {
  const { createScene } = await import("./scene.js");
  let sound = () => {};
  const scene = await createScene(stage, {
    order: steps.map((s) => s.dataset.breaks),
    spot() {
      const gap = $(".spot").getBoundingClientRect(), hero = $(".hero").getBoundingClientRect();
      return { height: Math.max(160, gap.height), middle: gap.top - hero.top + gap.height / 2 };
    },
    onSound: (name, detail) => sound(name, detail),
    onBug(bug, count, total) {
      tally.textContent = `${count} ${count === 1 ? "bug" : "bugs"} found`;
      latest.textContent = `${bug.kind}: ${bug.message}`;
      done = count === total;
    },
    onRebuilt() {
      done = false;
      tally.textContent = "Good as new";
      latest.textContent = "Pick any part of the little shop and he will break it.";
    },
    onBusy(busy) {
      play.disabled = busy;
      play.textContent = done ? "Rebuild the shop" : "Release the goblin";
    }
  });
  play.addEventListener("click", () => (done ? scene.rebuild() : scene.releaseAll()));
  play.hidden = false;
  sound = createSound($("#sound"));
  stage.scene = scene;

  document.documentElement.classList.add("has-scene");
  const follow = () => {
    const line = innerHeight * (innerWidth > 860 ? 0.2 : 0.55);
    const current = steps.filter((s) => s.getBoundingClientRect().top < line).length - 1;
    steps.forEach((s, i) => s.classList.toggle("current", i === current));
    scene.setStep(current);
  };
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  follow();
  scene.settle();
} catch (error) {
  console.warn("3D scene unavailable:", error);
  stage.innerHTML = globalThis.BUGOBLIN_SVG;
  stage.classList.add("flat");
  $("#status").hidden = true;
}
