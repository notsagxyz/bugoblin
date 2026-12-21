import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import "../extension/src/goblin-art.js";

const { COLORS, BODY, HAMMER } = globalThis.BUGOBLIN_PIXELS;
export const voxelGeometry = new RoundedBoxGeometry(1, 1, 1, 1, 0.09);
export const voxelMaterial = new THREE.MeshStandardMaterial({ roughness: 0.55 });

const dummy = new THREE.Object3D();
export function tinted(hex, amount = 0.035) {
  return new THREE.Color(hex).offsetHSL(0, 0, (Math.random() - 0.5) * amount);
}

function part(voxels, [jx, jy]) {
  const mesh = new THREE.InstancedMesh(voxelGeometry, voxelMaterial, voxels.length);
  voxels.forEach(([c, r, z, key], i) => {
    dummy.position.set(c - 8.5 - jx, 15.5 - r - jy, z);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, tinted(COLORS[key]));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  const joint = new THREE.Group();
  joint.position.set(jx, jy, 0);
  joint.add(mesh);
  return joint;
}

const pick = (rows, from, to, c0, c1, depths) => {
  const out = [];
  for (let r = from; r <= to; r++) for (let c = c0; c <= c1; c++) {
    const key = rows[r][c];
    if (key && key !== ".") for (const z of depths(r, c, key)) out.push([c, r, z, key]);
  }
  return out;
};

export function createGoblin() {
  const root = new THREE.Group();
  const squash = new THREE.Group();
  const torso = new THREE.Group();
  root.add(squash);

  const head = [];
  for (let r = 3; r <= 13; r++) for (let c = 4; c <= 13; c++) for (let z = -3; z <= 2; z++) {
    const shell = z === -3 || z === 2 || c === 4 || c === 13 || r === 3 || r === 13;
    if (!shell) continue;
    const key = BODY[r][c];
    head.push([c, r, z, key === "b" ? "b" : z === 2 && key !== "w" ? key : "g"]);
    if (z === 2 && key === "w") head.push([c, r, 2.7, "w"]);
  }
  const body = part(head, [0, 2]);
  const lids = part([[6, 6, 2.06, "g"], [6, 7, 2.06, "g"], [11, 6, 2.06, "g"], [11, 7, 2.06, "g"]], [0, 2]);
  lids.visible = false;
  const flat = () => [-1, 0];
  const tip = (r, c, key) => (key === "o" ? [-1, 0] : [-0.5]);
  const earL = part(pick(BODY, 5, 8, 0, 3, flat), [-5, 8]);
  const earR = part(pick(BODY, 5, 8, 14, 17, flat), [5, 8]);
  const antL = part(pick(BODY, 0, 2, 0, 8, tip), [-3.5, 13]);
  const antR = part(pick(BODY, 0, 2, 9, 17, tip), [3.5, 13]);
  const foot = (r) => (r === 15 ? [-1, 0, 1, 2] : [-1, 0, 1]);
  const legL = part(pick(BODY, 14, 15, 5, 6, foot), [-3, 2]);
  const legR = part(pick(BODY, 14, 15, 11, 12, foot), [3, 2]);

  const hammer = [];
  HAMMER.forEach((row, y) => [...row].forEach((key, x) => {
    if (key !== ".") for (const z of key === "b" ? [0] : [-1, 0, 1]) hammer.push([18 + x, 6 + y, z, key]);
  }));
  const arm = part([...pick(BODY, 11, 11, 14, 19, () => [0]), ...hammer], [5, 4.5]);
  const handL = part([[3, 11, 0, "g"], [2, 11, 0, "g"]], [-5, 4.5]);

  torso.add(body, lids, earL, earR, antL, antR, arm, handL);
  squash.add(torso, legL, legR);
  return { root, squash, torso, lids, earL, earR, antL, antR, legL, legR, arm };
}
