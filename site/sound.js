import { createMusic } from "./music.js";

const KEY = "bugoblin-sound";
const recall = () => { try { return localStorage.getItem(KEY) === "on"; } catch { return false; } };
const remember = (on) => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {} };
const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount;

export function createKit(ctx) {
  const master = new GainNode(ctx, { gain: 0.55 });
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 8, attack: 0.002, release: 0.12, knee: 6 });
  master.connect(limiter).connect(new GainNode(ctx, { gain: 0.5 })).connect(ctx.destination);
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = hiss.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function voice(source, { gain, length, attack = 0.002, wait = 0, pan = 0 }, filter) {
    const start = ctx.currentTime + wait;
    const level = new GainNode(ctx, { gain: 0 });
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(gain, start + attack);
    level.gain.exponentialRampToValueAtTime(0.0001, start + length);
    (filter ? source.connect(filter) : source).connect(level).connect(new StereoPannerNode(ctx, { pan })).connect(master);
    return start;
  }
  function tone(from, to, o) {
    const osc = new OscillatorNode(ctx, { type: o.type ?? "sine", frequency: from });
    const start = voice(osc, o);
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + (o.glide ?? o.length));
    osc.start(start);
    osc.stop(start + o.length);
  }
  function noise(type, from, to, o) {
    const source = new AudioBufferSourceNode(ctx, { buffer: hiss, loop: true });
    const filter = new BiquadFilterNode(ctx, { type, frequency: from, Q: o.q ?? 0.8 });
    const start = voice(source, o, filter);
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + o.length);
    source.start(start, Math.random() * 0.9);
    source.stop(start + o.length);
  }

  let lastCube = -1;
  return {
    step({ pan }) {
      tone(250 * vary(0.1), 150, { gain: 0.16, length: 0.07, pan });
      noise("lowpass", 900, 300, { gain: 0.08, length: 0.05, pan });
    },
    land({ pan, force = 1 }) {
      tone(170 * vary(0.06), 62, { gain: 0.34 * force, length: 0.17, glide: 0.08, pan });
      noise("lowpass", 1100, 250, { gain: 0.2 * force, length: 0.09, pan });
    },
    swing({ pan }) {
      noise("bandpass", 450, 2600 * vary(0.12), { gain: 0.3, length: 0.17, attack: 0.13, q: 1.2, pan });
    },
    smash({ pan, clay }) {
      const k = vary(0.08);
      tone(190 * k, 52, { gain: 0.8, length: 0.32, glide: 0.09, pan });
      tone(420 * k, 170, { type: "triangle", gain: 0.34, length: 0.09, pan });
      noise("lowpass", 3200, 380, { gain: 0.6, length: 0.2, pan });
      noise("highpass", 2600, 4200, { gain: clay ? 0.2 : 0.12, length: clay ? 0.22 : 0.07, pan });
      if (clay) for (const f of [1870, 2790, 4130]) tone(f * k, f * k * 0.99, { gain: 0.07, length: 0.2 + Math.random() * 0.2, wait: Math.random() * 0.03, pan });
    },
    cube({ pan, speed, clay }) {
      if (ctx.currentTime - lastCube < 0.024) return;
      lastCube = ctx.currentTime;
      const f = clay ? 2100 + Math.random() * 1900 : 620 + Math.random() * 900;
      const gain = Math.min(0.13, speed * 0.009);
      tone(f, f * (clay ? 0.99 : 0.8), { type: clay ? "sine" : "triangle", gain, length: clay ? 0.13 : 0.045, attack: 0.001, pan });
    },
    rebuild() {
      [262, 294, 330, 392, 440, 523, 587, 659, 784].forEach((f, i) =>
        tone(f * 1.02, f, { type: "triangle", gain: 0.13, length: 0.09, wait: 0.12 + i * 0.075, pan: (i % 3 - 1) * 0.3 }));
      tone(1047, 1047, { type: "triangle", gain: 0.2, length: 0.32, wait: 0.86 });
      tone(210, 90, { gain: 0.3, length: 0.14, wait: 0.86 });
    },
    hello() {
      tone(392, 392, { type: "triangle", gain: 0.2, length: 0.09 });
      tone(587, 587, { type: "triangle", gain: 0.2, length: 0.2, wait: 0.09 });
    }
  };
}

export function createSound(button) {
  let ctx, kit, music, wanted = recall();
  const audible = () => wanted && ctx?.state === "running";
  const show = () => {
    if (audible()) music.play(); else music?.hush();
    button.classList.toggle("on", audible());
    button.querySelector("span").textContent = audible() ? "Sound on" : "Sound off";
  };
  async function wake() {
    if (!ctx) {
      ctx = new AudioContext();
      kit = createKit(ctx);
      music = createMusic(ctx);
      ctx.onstatechange = show;
    }
    await ctx.resume();
  }
  button.addEventListener("click", async () => {
    if (audible()) {
      remember(wanted = false);
      ctx.onstatechange = null;
      music.hush();
      ctx.close();
      ctx = kit = music = undefined;
    } else {
      remember(wanted = true);
      await wake();
      kit?.hello();
    }
    show();
  });
  // browsers keep audio locked until the visitor clicks or types something
  for (const type of ["pointerup", "keydown"]) {
    addEventListener(type, (e) => { if (wanted && !audible() && !button.contains(e.target)) wake(); });
  }
  document.addEventListener("visibilitychange", () => { if (wanted && ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  // past the shop the button only tags along if there is something to mute
  new IntersectionObserver(([entry]) => {
    button.classList.toggle("small", entry.isIntersecting);
    button.classList.toggle("away", entry.isIntersecting && !audible());
  }, { rootMargin: "0px 0px -92% 0px" }).observe(document.querySelector("main"));
  show();
  button.hidden = false;
  return (name, detail = {}) => {
    if (!audible()) return;
    kit[name](detail);
    if (name === "smash") music.duck();
  };
}
