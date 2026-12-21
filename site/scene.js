import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createGoblin, tinted, voxelGeometry, voxelMaterial } from "./goblin3d.js";

const INK = "#2c1338", BLUE = "#3a4fe0", FIELD = "#dcd6ea", MUG = "#ff6b35";
const CELL = 0.5, W = 28, D = 22, FLOOR = -1.1;

const TARGETS = [
  { id: "sort", x: 9.25, z: -7.2, w: 7.5, d: 2, h: 1, color: BLUE, text: "Sort by price", ink: "#fff", kind: "Page froze", message: "The page froze for 700 ms" },
  { id: "promo", x: 0.25, z: -4, w: 25.5, d: 2, h: 0.5, color: INK, text: "Free shipping on orders over $40", ink: "#fff", kind: "Sideways scroll", message: "div.promo is wider than the screen" },
  { id: "mug", x: -7.5, z: 2.4, w: 7, d: 5, h: 5, color: MUG, kind: "Broken file", message: "img failed to load: /mugs/ember.png" },
  { id: "coupon", x: 2.25, z: 0.1, w: 8.5, d: 2, h: 0.5, color: FIELD, text: "Coupon code", ink: "#5b4a68", left: true, kind: "Uncaught error", message: "Cannot read properties of undefined (reading 'percent')" },
  { id: "order", x: 10, z: 0.1, w: 6, d: 2, h: 1, color: BLUE, text: "Place order", ink: "#fff", kind: "Double submit", message: "POST /api/orders was sent twice" },
  { id: "review", x: 5.5, z: 4, w: 15, d: 3, h: 0.5, color: FIELD, text: "Write a review", ink: "#5b4a68", left: true, kind: "Unescaped HTML", message: "Typed text was inserted into the page as HTML" },
  { id: "news", x: 9.5, z: 8.5, w: 7, d: 2, h: 1, color: BLUE, text: "Subscribe", ink: "#fff", kind: "Failed request", message: "POST /api/subscribe returned 500" }
];

const clamp = THREE.MathUtils.clamp;
const ease = { out: (t) => 1 - (1 - t) ** 3, in: (t) => t ** 3, inOut: (t) => t * t * (3 - 2 * t) };

function textTexture(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  paint(canvas.getContext("2d"));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function mugCells(t) {
  const cells = [];
  for (let y = 0; y < 9; y++) for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) {
    const r = Math.hypot(x, z);
    if (r > 5.3 || (y > 0 && y !== 6 && r < 4.1)) continue;
    cells.push([t.x - 0.75 + x * CELL, y * CELL + CELL / 2, t.z + z * CELL, r < 4.1 && y === 6 ? "#5a2e1c" : MUG]);
  }
  for (const [x, y] of [[6, 6], [7, 6], [8, 5], [8, 4], [8, 3], [7, 2], [6, 2]]) for (const z of [-0.5, 0.5]) {
    cells.push([t.x - 0.75 + x * CELL, y * CELL + CELL / 2, t.z + z * CELL, MUG]);
  }
  return cells;
}
function slabCells(t) {
  const cells = [];
  const nx = t.w / CELL, nz = t.d / CELL, ny = t.h / CELL;
  for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) {
    if ((x === 0 || x === nx - 1) && (z === 0 || z === nz - 1)) continue;
    cells.push([t.x - t.w / 2 + (x + 0.5) * CELL, (y + 0.5) * CELL, t.z - t.d / 2 + (z + 0.5) * CELL, t.color]);
  }
  return cells;
}

export async function createScene(stage, { order, spot, onBug, onRebuilt, onBusy, onSound }) {
  await Promise.all([document.fonts.load('80px "Jersey 10"'), document.fonts.load('60px "Atkinson Hyperlegible"')]);
  const narrow = () => innerWidth <= 860;
  const GOBLIN = narrow() ? 0.64 : 0.54;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight("#fff4e6", 2.6);
  sun.position.set(-14, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 5;
  scene.add(sun);

  const board = new THREE.Mesh(new RoundedBoxGeometry(W, 1, D, 3, 0.3), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }));
  board.position.y = -0.5;
  board.castShadow = board.receiveShadow = true;
  const print = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, D - 0.6), new THREE.MeshStandardMaterial({
    transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1,
    map: textTexture(2192, 1712, (g) => {
      g.translate(1096, 856); g.scale(80, 80);
      g.fillStyle = "#e9e3f3"; g.fillRect(-13.7, -10.7, 27.4, 1.9);
      ["#c9bcd9", "#c9bcd9", "#c9bcd9"].forEach((c, i) => { g.fillStyle = c; g.fillRect(-13 + i * 1.1, -10.1, 0.7, 0.7); });
      g.fillStyle = "#fff"; g.fillRect(-9, -10.35, 15, 1.2);
      g.fillStyle = INK; g.textBaseline = "middle";
      g.font = '0.85px "Atkinson Hyperlegible"'; g.fillText("slowmorningsmugs.com", -8.5, -9.72);
      g.font = '2.3px "Jersey 10"'; g.fillText("Slow Mornings", -12.6, -7.1);
      g.fillStyle = "#ffe0d3"; g.fillRect(-12.6, -1.2, 10.4, 7.2);
      g.fillStyle = INK; g.font = '1.7px "Jersey 10"'; g.fillText("Ember mug, $28", -12.6, 7.1);
      g.fillText("One letter a month", -12.6, 9.1);
    })
  }));
  print.rotation.x = -Math.PI / 2;
  print.position.y = 0.012;
  print.receiveShadow = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: INK, opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  scene.add(board, print, floor);

  const cells = [];
  const hits = [];
  const targets = TARGETS.map((spec) => {
    const t = { ...spec, broken: false, restoring: false, version: 0, lift: 0, wantLift: 0, first: cells.length };
    for (const [x, y, z, color] of t.id === "mug" ? mugCells(t) : slabCells(t)) {
      cells.push({ t, color, home: new THREE.Vector3(x, y, z), pos: new THREE.Vector3(x, y, z), rot: new THREE.Euler(), vel: new THREE.Vector3(), spin: new THREE.Vector3(), delay: 0, moving: false });
    }
    t.cells = cells.slice(t.first);
    if (t.text) {
      const px = 80;
      t.label = new THREE.Mesh(new THREE.PlaneGeometry(t.w, t.d), new THREE.MeshStandardMaterial({
        transparent: true, roughness: 0.6,
        map: textTexture(t.w * px, t.d * px, (g) => {
          g.font = '78px "Atkinson Hyperlegible"'; g.fillStyle = t.ink; g.textBaseline = "middle";
          g.textAlign = t.left ? "left" : "center";
          g.fillText(t.text, t.left ? 50 : (t.w * px) / 2, (t.d * px) / 2 + 4);
        })
      }));
      t.label.rotation.x = -Math.PI / 2;
      t.label.position.set(t.x, t.h + 0.02, t.z);
      scene.add(t.label);
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h + 0.6, t.d + 0.4), new THREE.MeshBasicMaterial());
    hit.position.set(t.x, t.h / 2, t.z);
    hit.updateMatrixWorld();
    hit.userData = t;
    hits.push(hit);
    return t;
  });
  const mesh = new THREE.InstancedMesh(voxelGeometry, voxelMaterial, cells.length);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const place = (i) => {
    const c = cells[i];
    dummy.position.copy(c.pos);
    if (!c.t.broken) dummy.position.y += c.t.lift;
    dummy.rotation.copy(c.rot);
    dummy.scale.setScalar(CELL);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  };
  cells.forEach((c, i) => { place(i); mesh.setColorAt(i, tinted(c.color, 0.02)); });
  scene.add(mesh);

  const goblin = createGoblin();
  goblin.root.scale.setScalar(GOBLIN);
  scene.add(goblin.root);

  const tweens = new Set();
  const tween = (seconds, step, curve = ease.inOut) => new Promise((done) => tweens.add({ t: 0, seconds, step, curve, done }));
  const heightAt = (x, z) => targets.reduce((h, t) =>
    !t.broken && t.id !== "mug" && Math.abs(x - t.x) < t.w / 2 && Math.abs(z - t.z) < t.d / 2 ? Math.max(h, t.h) : h, 0);

  let wobble = 0, shake = 0;
  const squashTo = (y) => goblin.squash.scale.set(1 + (1 - y) * 0.5, y, 1 + (1 - y) * 0.5);
  const hear = (name, x, detail) => onSound(name, { pan: clamp(x / 20, -0.6, 0.6), ...detail });
  const land = (force = 0.7) => { wobble = 1; hear("land", goblin.root.position.x, { force }); return tween(0.16, (t) => squashTo(1 - Math.sin(t * Math.PI) * 0.22)); };

  async function hopTo(x, z) {
    const from = goblin.root.position.clone();
    const distance = Math.hypot(x - from.x, z - from.z);
    if (distance < 0.3) return;
    const hops = Math.max(1, Math.round(distance / (step < 0 ? 3.6 : 5)));
    const yaw = clamp((x - from.x) / 6, -1, 1) * 0.95;
    const yaw0 = goblin.root.rotation.y;
    for (let i = 0; i < hops; i++) {
      const a = from.clone().lerp(new THREE.Vector3(x, 0, z), i / hops), b = from.clone().lerp(new THREE.Vector3(x, 0, z), (i + 1) / hops);
      a.y = heightAt(a.x, a.z); b.y = heightAt(b.x, b.z);
      await tween(0.25, (t) => {
        goblin.root.position.lerpVectors(a, b, t);
        goblin.root.position.y += Math.sin(t * Math.PI) * 1.7;
        if (i === 0) goblin.root.rotation.y = THREE.MathUtils.lerp(yaw0, yaw, t);
        goblin.legL.rotation.x = Math.sin(t * Math.PI) * 0.7;
        goblin.legR.rotation.x = -Math.sin(t * Math.PI) * 0.7;
        squashTo(1 + Math.sin(t * Math.PI) * 0.1);
      }, (t) => t);
      if (i < hops - 1) hear("step", b.x);
      if (i < hops - 1) await tween(0.05, (t) => squashTo(1 - Math.sin(t * Math.PI) * 0.12));
    }
    await Promise.all([land(), tween(0.16, (t) => { goblin.root.rotation.y = yaw * (1 - t); })]);
  }

  function burst(t, point) {
    t.broken = true;
    t.restoring = false;
    t.version++;
    if (t.label) t.label.visible = false;
    for (const c of t.cells) {
      const away = c.home.clone().sub(point);
      const distance = away.length();
      away.normalize();
      const force = (5 + Math.random() * 8) / (1 + distance * 0.09);
      c.delay = distance * 0.018;
      c.vel.set(away.x * force + (Math.random() - 0.5) * 3, 5 + Math.random() * 11 / (1 + distance * 0.08), away.z * force + (Math.random() - 0.5) * 3);
      c.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(16);
      c.moving = true;
    }
  }

  const reach = 12 * GOBLIN;
  const standX = (t) => clamp(t.x - reach, -13, 9);

  async function restore(t) {
    if (!t.broken || t.restoring) return;
    t.restoring = true;
    const version = ++t.version;
    const starts = t.cells.map((c) => ({ pos: c.pos.clone(), rot: c.rot.clone(), wait: Math.random() * 0.45 }));
    t.cells.forEach((c) => { c.moving = false; });
    await tween(calm.matches ? 0.01 : 0.9, (k) => {
      if (t.version !== version) return;
      t.cells.forEach((c, i) => {
        const e = ease.inOut(clamp((k - starts[i].wait) / 0.55, 0, 1));
        c.pos.lerpVectors(starts[i].pos, c.home, e);
        c.pos.y += Math.sin(e * Math.PI) * 2.5;
        c.rot.set(starts[i].rot.x * (1 - e), starts[i].rot.y * (1 - e), starts[i].rot.z * (1 - e));
        place(t.first + i);
      });
    }, (k) => k);
    if (t.version !== version) return;
    t.broken = t.restoring = false;
    if (t.label) t.label.visible = true;
  }

  async function smash(t, stillWanted = () => true) {
    await hopTo(standX(t), t.z - (t.id === "mug" ? 7.4 : 5.9) * GOBLIN);
    if (!stillWanted()) return;
    await tween(0.24, (k) => { goblin.arm.rotation.x = -0.75 * k; goblin.torso.rotation.x = -0.16 * k; squashTo(1 + 0.08 * k); }, ease.out);
    hear("swing", t.x);
    await tween(0.07, () => {});
    await tween(0.09, (k) => { goblin.arm.rotation.x = -0.75 + 2.75 * k; goblin.torso.rotation.x = -0.16 + 0.5 * k; squashTo(1.08 - 0.2 * k); }, ease.in);
    const p = goblin.root.position;
    burst(t, new THREE.Vector3(clamp(p.x + reach, t.x - t.w / 2, t.x + t.w / 2), t.h * 0.4, t.z));
    hear("smash", t.x, { clay: t.id === "mug" });
    wobble = 1.6;
    shake = calm.matches ? 0 : 1;
    if (step < 0) onBug(t, targets.filter((o) => o.broken).length, targets.length);
    await tween(0.16, () => {});
    await tween(0.3, (k) => { goblin.arm.rotation.x = 2 * (1 - k); goblin.torso.rotation.x = 0.34 * (1 - k); squashTo(0.88 + 0.12 * k); });
    const y = heightAt(p.x, p.z), y0 = p.y;
    await tween(0.3, (k) => { p.y = THREE.MathUtils.lerp(y0, y, k) + Math.sin(k * Math.PI) * 1.3; }, (k) => k);
    await land();
  }

  const queue = [];
  let busy = false, scrolled = false;
  async function work() {
    if (busy) return;
    busy = true;
    onBusy(true);
    while (queue.length) await queue.shift()();
    busy = false;
    if (step >= 0 || scrolled) story.forEach((t, i) => { if (i > step && t.broken) restore(t); });
    onBusy(false);
  }
  const ask = (t) => {
    if (step >= 0 || t.broken || t.asked) return;
    scrolled = false;
    t.asked = true;
    queue.push(async () => { await smash(t); t.asked = false; });
    work();
  };
  const rebuild = () => {
    queue.push(async () => { hear("rebuild", 0); await Promise.all(targets.map(restore)); onRebuilt(); });
    work();
  };

  const story = order.map((id) => targets.find((t) => t.id === id));
  let step = -1;
  function setStep(next) {
    if (next === step) return;
    step = next;
    scrolled = step < 0;
    queue.length = 0;
    targets.forEach((t) => { t.asked = false; t.wantLift = 0; });
    sync();
    if (step < 0) onRebuilt();
  }
  function sync() {
    story.forEach((t, i) => {
      const intact = !t.broken || t.restoring;
      if (i > step) restore(t);
      else if (i < step && intact) burst(t, new THREE.Vector3(t.x, 0, t.z));
      else if (i === step && intact) {
        const wanted = () => step === i && (!t.broken || t.restoring);
        queue.push(async () => { if (wanted()) await smash(t, wanted); });
      }
    });
    work();
  }

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 300);
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);
  let shots, now;
  function frameShots(w, h) {
    const away = (tall) => tall / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const aspect = w / h;
    if (!narrow()) {
      const far = away(Math.max(33 / (0.6 * aspect), 27));
      return {
        home: { view: vec(0.07, 0.74, 1).normalize(), look: vec(0, 1.6, 0), far, x: 0.7, y: 0.5 },
        steps: story.map((t) => ({
          view: vec(t.x > 0 ? 0.32 : -0.3, 0.6, 1).normalize(),
          look: vec(t.x > 0 ? t.x * 0.7 - 0.5 : t.x - 3, 2, t.z * 0.7 - 0.8), far: far * 0.64, x: 0.7, y: 0.5
        }))
      };
    }
    const gap = spot();
    return {
      home: { view: vec(0.05, 1, 1).normalize(), look: vec(0.4, 2, -0.6), far: away(Math.max(28 / aspect, 22 * (h / gap.height))), x: 0.5, y: gap.middle / h },
      steps: story.map((t) => ({
        view: vec(t.x > 0 ? 0.24 : -0.2, 0.62, 1).normalize(),
        look: vec(standX(t) + 3.4, 3.2, t.z - 1.5), far: away(Math.max(19 / aspect, 26)), x: 0.5, y: 0.37
      }))
    };
  }
  const place3D = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    camera.setViewOffset(w, h, (0.5 - now.x) * w, (0.5 - now.y) * h, w, h);
  };
  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h);
    camera.aspect = w / h;
    shots = frameShots(w, h);
    const s = step < 0 ? shots.home : shots.steps[step];
    now = { ...s, view: s.view.clone(), look: s.look.clone() };
    place3D();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  const pointer = new THREE.Vector2(0, 0), drift = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const under = (e) => {
    if (step >= 0) return undefined;
    const box = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    return ray.intersectObjects(hits).map((h) => h.object.userData).find((t) => !t.broken);
  };
  renderer.domElement.addEventListener("pointermove", (e) => {
    const t = under(e);
    targets.forEach((o) => { o.wantLift = o === t ? 0.35 : 0; });
    renderer.domElement.style.cursor = t ? "pointer" : "";
  });
  renderer.domElement.addEventListener("pointerleave", () => targets.forEach((o) => { o.wantLift = 0; }));
  renderer.domElement.addEventListener("click", (e) => { const t = under(e); if (t) ask(t); });
  addEventListener("pointermove", (e) => pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));

  function fall(dt, quiet = false) {
    let any = false;
    cells.forEach((c, i) => {
      if (!c.moving) return;
      any = true;
      if ((c.delay -= dt) > 0) return;
      c.vel.y -= 34 * dt;
      c.pos.addScaledVector(c.vel, dt);
      if (c.pos.x < -W / 2 - 1.5 && c.vel.x < 0) c.vel.x *= -0.3;
      c.rot.x += c.spin.x * dt; c.rot.y += c.spin.y * dt; c.rot.z += c.spin.z * dt;
      const ground = (Math.abs(c.pos.x) < W / 2 && Math.abs(c.pos.z) < D / 2 && c.pos.y > -0.6 ? 0 : FLOOR) + CELL / 2;
      if (c.pos.y < ground && c.vel.y < 0) {
        c.pos.y = ground;
        if (c.vel.y < -4 && !quiet) hear("cube", c.pos.x, { speed: -c.vel.y, clay: c.t.id === "mug" });
        c.vel.set(c.vel.x * 0.55, -c.vel.y * 0.32, c.vel.z * 0.55);
        c.spin.multiplyScalar(0.45);
        if (c.vel.length() < 0.9) {
          c.moving = false;
          c.rot.x = Math.round(c.rot.x / (Math.PI / 2)) * (Math.PI / 2);
          c.rot.z = Math.round(c.rot.z / (Math.PI / 2)) * (Math.PI / 2);
        }
      }
      place(i);
    });
    return any;
  }
  const settle = () => { for (let i = 0; i < 400 && fall(1 / 60, true); i++); mesh.instanceMatrix.needsUpdate = true; };

  let time = 0, blinkAt = 2;
  function update(dt) {
    time += dt;
    for (const w of [...tweens]) {
      w.t = Math.min(1, w.t + dt / w.seconds);
      w.step(w.curve(w.t));
      if (w.t === 1) { tweens.delete(w); w.done(); }
    }
    let dirty = tweens.size > 0;
    for (const t of targets) {
      if (Math.abs(t.wantLift - t.lift) < 0.002) continue;
      t.lift += (t.wantLift - t.lift) * Math.min(1, dt * 16);
      if (!t.broken) t.cells.forEach((_, i) => place(t.first + i));
      if (t.label) t.label.position.y = t.h + 0.02 + t.lift;
      dirty = true;
    }
    if (fall(dt)) dirty = true;
    if (dirty) mesh.instanceMatrix.needsUpdate = true;

    wobble *= Math.exp(-dt * 4.5);
    const swing = Math.sin(time * 26) * wobble * 0.35;
    const breathe = calm.matches ? 0 : Math.sin(time * 2.4);
    goblin.antL.rotation.z = swing + breathe * 0.04; goblin.antR.rotation.z = swing - breathe * 0.04;
    goblin.earL.rotation.z = -swing * 0.7 + breathe * 0.05; goblin.earR.rotation.z = -swing * 0.7 - breathe * 0.05;
    if (!busy) {
      if (!calm.matches) squashTo(1 + breathe * 0.012);
      goblin.root.rotation.y += (pointer.x * 0.35 - goblin.root.rotation.y) * Math.min(1, dt * 6);
    }
    if (time > blinkAt) { goblin.lids.visible = true; if (time > blinkAt + 0.12) { goblin.lids.visible = false; blinkAt = time + 2 + Math.random() * 3; } }

    if (!calm.matches) drift.lerp(pointer, Math.min(1, dt * 3));
    shake *= Math.exp(-dt * 11);
    const shot = step < 0 ? shots.home : shots.steps[step];
    const follow = calm.matches ? 1 : 1 - Math.exp(-dt * 3.2);
    now.look.lerp(shot.look, follow);
    now.view.lerp(shot.view, follow).normalize();
    for (const k of ["far", "x", "y"]) now[k] += (shot[k] - now[k]) * follow;
    if (Math.abs(shot.y - now.y) > 1e-4) place3D();
    camera.position.copy(now.look).addScaledVector(now.view, now.far);
    camera.position.x += drift.x * 1.6 + Math.sin(time * 90) * shake * 0.35;
    camera.position.y += -drift.y * 1 + Math.cos(time * 77) * shake * 0.35;
    camera.lookAt(now.look);
  }

  let last = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? frame : null)).observe(stage);

  goblin.root.position.set(-2, 0, 3);
  if (!calm.matches) {
    goblin.root.position.y = 26;
    queue.push(async () => {
      await tween(0.5, () => {});
      await tween(0.5, (t) => { goblin.root.position.y = 26 * (1 - t); }, (t) => t * t);
      shake = 0.8;
      await land(1.6);
      await tween(0.7, () => {});
    });
    work();
    ask(targets.find((t) => t.id === "order"));
  }

  return { releaseAll: () => targets.filter((t) => !t.broken).sort((a, b) => a.z - b.z).forEach(ask), rebuild, setStep, settle, broken: () => story.filter((t) => t.broken && !t.restoring).map((t) => t.id) };
}
