const BEAT = 60 / 104, BAR = BEAT * 4;
const ROOTS = [0, 0, 5, 0, -4, -2, 0, -5];
const RIFF = [[0, 0], [0.75, 0], [1.5, 3], [2, 5], [2.5, 6], [3, 7], [3.5, 10]];
const PHRASES = [
  [[0, 0], [0.5, 3], [0.75, 5], [1.25, 6], [1.5, 7], [2.5, 3], [3, 0], [3.5, -2]],
  [[0, 0], [0.5, 3], [0.75, 5], [1.25, 6], [1.5, 7], [2.25, 10], [2.75, 7], [3.25, 12]],
  [[0.5, 7], [0.75, 6], [1, 5], [1.5, 3], [2.5, 0]],
  [[0, 12], [0.75, 10], [1.5, 7], [2, 5], [2.5, 3], [3, 0]],
  [[1, 0], [1.25, 3], [1.5, 0], [3, 7], [3.25, 6], [3.5, 5]]
];
const INTRO = 1, TUNE = 24, REST = 4;
const pitch = (semitones) => 65.41 * 2 ** (semitones / 12);

export function createMusic(ctx) {
  const level = new GainNode(ctx, { gain: 0 }), dip = new GainNode(ctx, { gain: 1 });
  const echo = new DelayNode(ctx, { delayTime: BEAT * 0.75 }), again = new GainNode(ctx, { gain: 0.28 });
  dip.connect(level).connect(ctx.destination);
  echo.connect(again).connect(echo);
  again.connect(dip);
  const reed = ctx.createPeriodicWave(new Float32Array(16), Float32Array.from({ length: 16 }, (_, n) => n && Math.sin(n * Math.PI * 0.25) / n));
  const hiss = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
  hiss.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });

  function note(source, at, gain, length, filter, wet) {
    const shape = new GainNode(ctx, { gain: 0 });
    shape.gain.setValueAtTime(0.0001, at);
    shape.gain.exponentialRampToValueAtTime(gain, at + 0.006);
    shape.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(shape).connect(dip);
    if (wet) shape.connect(echo);
    source.start(at);
    source.stop(at + length);
  }
  const low = (frequency) => new BiquadFilterNode(ctx, { type: "lowpass", frequency });
  const bass = (at, n) => note(new OscillatorNode(ctx, { type: "triangle", frequency: pitch(n + 12) }), at, 0.34, 0.3, low(700));
  const lead = (at, n, gain) => note(new OscillatorNode(ctx, { periodicWave: reed, frequency: pitch(n + 24) }), at, gain, 0.26, low(1900), true);
  const bell = (at, n) => note(new OscillatorNode(ctx, { frequency: pitch(n + 36) }), at, 0.17, 0.7, low(4000), true);
  const brush = (at, gain) => note(new AudioBufferSourceNode(ctx, { buffer: hiss }), at, gain, 0.045, new BiquadFilterNode(ctx, { type: "highpass", frequency: 6500 }));
  function thump(at) {
    const drum = new OscillatorNode(ctx, { frequency: 105 });
    drum.frequency.setValueAtTime(105, at);
    drum.frequency.exponentialRampToValueAtTime(48, at + 0.07);
    note(drum, at, 0.26, 0.13, low(400));
  }

  let last = -1;
  function pick(from) {
    const fresh = from.filter((i) => i !== last);
    return PHRASES[last = fresh[Math.floor(Math.random() * fresh.length)]];
  }
  // one bar of bass, then 24 bars of tune and a 4 bar breather, over and over
  function bar(n, start) {
    const at = n < INTRO ? n : (n - INTRO) % (TUNE + REST), singing = n >= INTRO && at < TUNE;
    const root = ROOTS[at % 8], spot = (beat) => start + beat * BEAT;
    for (const [beat, step] of RIFF) if (beat < 2 || at % 2 || beat === 3) bass(spot(beat), root + step);
    thump(spot(0));
    if (singing) thump(spot(2.5));
    for (let b = 0; b < 4; b++) {
      brush(spot(b + 0.5), 0.06);
      if (b % 2) brush(spot(b), 0.11);
    }
    if (singing) {
      const phrase = pick([[0], [1], [0, 2], [2, 3, 4]][at % 4]);
      phrase.forEach(([beat, step], i) => {
        lead(spot(beat), root + step, 0.24);
        if (at >= 8 && at < 16 && i % 2 === 0) bell(spot(beat), root + step);
      });
    } else if (n >= INTRO) {
      [0, 7, 12, 3].forEach((step, i) => bell(spot(i + (at % 2 ? 0.5 : 0)), root + step));
    }
  }

  let timer, count = 0, next = 0;
  const fade = (to, seconds) => level.gain.setTargetAtTime(to, ctx.currentTime, seconds / 3);
  function plan() {
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.7) { bar(count++, next); next += BAR; }
  }
  return {
    play() {
      if (timer) return;
      timer = setInterval(plan, 150);
      plan();
      fade(0.5, 1.5);
    },
    hush() {
      clearInterval(timer);
      timer = undefined;
      fade(0, 0.6);
    },
    duck() {
      dip.gain.setTargetAtTime(0.35, ctx.currentTime, 0.01);
      dip.gain.setTargetAtTime(1, ctx.currentTime + 0.2, 0.18);
    }
  };
}
