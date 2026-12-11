import * as THREE from 'three';
import { Bag, garland, strand, xf } from '../kit.js';
import { MARIGOLD, PASTEL as P, curtain, fxCount, instanced, pose } from './common.js';

// Bhaat: the evening the maternal family arrives with gifts. A carved peach gateway hung
// with lanterns, a low table of covered gift thaals and a laddoo pyramid, a brass-bound
// trunk under a chunri, and a rangoli ringed with diyas. Moving: the lanterns, the diya
// flames, and the chunri's hem in the breeze.
export function buildBhaat(rand, ctx = {}) {
  const root = new THREE.Group(), ticks = [];
  const mat = ctx.mat;
  const bag = new Bag();
  const coral = '#ffb9a3', peach = P.peach, gold = P.gold, cream = P.cream, rose = '#f7a9bf';
  const flowers = [cream, P.blush, rose, ...MARIGOLD.slice(0, 2)];

  // Raised platform
  bag.cyl([0, 0.06, -0.35], 2.2, 2.3, 0.12, '#ffe2d4', [0, 0, 0], 40, '#fff0e6');

  // The gateway: two pillars and a scalloped arch, coral with cream and gold
  const GX = 1.35, GH = 2.15, GZ = -1.1;
  const pillar = [[0.001, 0], [0.19, 0], [0.17, 0.12], [0.1, 0.22], [0.09, 0.6], [0.12, 0.68], [0.09, 0.76], [0.085, 1.85], [0.12, 1.95], [0.17, 2.1], [0.001, 2.1]];
  for (const s of [-1, 1]) {
    bag.lathe([s * GX, 0.12, GZ], pillar, coral, 16, gold);
    for (let i = 0; i < 28; i++) {
      const y = 0.35 + (i / 28) * 1.7, a = i * 0.8;
      bag.ball([s * GX + Math.cos(a) * 0.11, y, GZ + Math.sin(a) * 0.11], 0.035 + rand() * 0.015, flowers[i % flowers.length], [1, 0.85, 1], 1);
    }
  }
  // Arch: a band of small lobes, like a cusped Rajasthani doorway
  const AR = GX, AY = GH + 0.12;
  const arch = [];
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI - (i / 40) * Math.PI;
    arch.push([Math.cos(a) * AR, AY + Math.sin(a) * 0.95, GZ]);
  }
  bag.tube(arch, 0.11, coral, 48, peach);
  bag.tube(arch.map(([x, y, z]) => [x * 1.09, AY + (y - AY) * 1.1, z]), 0.035, gold, 48);
  for (let i = 1; i < 12; i++) {
    const a = Math.PI - (i / 12) * Math.PI;
    bag.ball([Math.cos(a) * AR * 0.92, AY + Math.sin(a) * 0.95 * 0.9, GZ + 0.04], 0.09, i % 2 ? cream : P.blush, [1, 1, 0.5], 1);
  }
  bag.ball([0, AY + 1.12, GZ], 0.11, gold, [1, 1.4, 1], 2);
  bag.add(new THREE.ConeGeometry(0.05, 0.2, 8), gold, xf([0, AY + 1.3, GZ]));
  // A soft curtain wall behind the arch
  bag.add(new THREE.BoxGeometry(GX * 2 - 0.2, AY + 0.4, 0.04), '#fff1ea', xf([0, (AY + 0.4) / 2 + 0.12, GZ - 0.2]), '#ffd9e0');
  garland(bag, [-GX, GH - 0.05, GZ + 0.15], [GX, GH - 0.05, GZ + 0.15], 0.5, 48, 0.045, flowers, rand);
  for (let i = -6; i <= 6; i++) strand(bag, [i * 0.19, AY + Math.sqrt(Math.max(0, 1 - (i / 6.6) ** 2)) * 0.8, GZ + 0.06], 0.35 + (1 - Math.abs(i) / 6) * 0.35, 0.032, i % 2 ? [cream, rose] : MARIGOLD, rand);

  // Low table with the gift thaals: brass plates, each under a domed cloth cover
  const TZ = 0.25;
  bag.add(new THREE.BoxGeometry(2.1, 0.07, 0.62), '#ffe9d6', xf([0, 0.42, TZ]));
  bag.add(new THREE.BoxGeometry(2.16, 0.03, 0.68), gold, xf([0, 0.47, TZ]));
  for (const x of [-0.95, 0.95]) for (const z of [-0.24, 0.24]) bag.cyl([x, 0.25, TZ + z], 0.04, 0.035, 0.34, coral, [0, 0, 0], 8);
  const covers = [P.blush, P.butter, P.lavender, P.mint];
  [-0.75, -0.25, 0.25, 0.75].forEach((x, i) => {
    bag.cyl([x, 0.5, TZ], 0.22, 0.2, 0.025, gold, [0, 0, 0], 22, '#fff0c6');
    if (i === 1) {
      // A laddoo pyramid, uncovered
      const L = '#ffcf7a';
      for (const [n, y, r] of [[7, 0.56, 0.11], [3, 0.65, 0.06], [1, 0.73, 0]]) {
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          bag.ball([x + (n > 1 ? Math.cos(a) * r : 0), y, TZ + (n > 1 ? Math.sin(a) * r : 0)], 0.055, k % 2 ? L : '#ffd88f', [1, 1, 1], 1);
        }
      }
      bag.ball([x, 0.76, TZ], 0.028, '#ffffff', [1, 1, 1], 0);
    } else {
      bag.lathe([x, 0.51, TZ], [[0.2, 0], [0.19, 0.06], [0.15, 0.13], [0.08, 0.17], [0.001, 0.18]], covers[i], 20, cream);
      bag.ball([x, 0.71, TZ], 0.03, gold, [1, 1, 1], 1);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        bag.ball([x + Math.cos(a) * 0.195, 0.52, TZ + Math.sin(a) * 0.195], 0.018, gold, [1, 1, 1], 0);
      }
    }
  });
  // Folded saris and a stack of gift boxes at the table's end
  [[P.blush, 0], [P.mint, 0.07], [P.lavender, 0.14]].forEach(([c, y]) => {
    bag.add(new THREE.BoxGeometry(0.42, 0.06, 0.3), c, xf([1.55, 0.15 + y, TZ + 0.15], [0, 0.2, 0]), '#ffffff');
    bag.add(new THREE.BoxGeometry(0.43, 0.012, 0.31), gold, xf([1.55, 0.13 + y + 0.035, TZ + 0.15], [0, 0.2, 0]));
  });
  [[0.34, 0.22, P.butter, -1.6, 0], [0.26, 0.18, P.pink, -1.62, 0.2], [0.18, 0.14, P.powder, -1.58, 0.36]].forEach(([w, h, c, x, y]) => {
    bag.add(new THREE.BoxGeometry(w, h, w), c, xf([x, 0.12 + y + h / 2, TZ + 0.1], [0, 0.35, 0]));
    bag.add(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.03), gold, xf([x, 0.12 + y + h / 2, TZ + 0.1], [0, 0.35, 0]));
    bag.add(new THREE.BoxGeometry(0.03, h + 0.01, w + 0.01), gold, xf([x, 0.12 + y + h / 2, TZ + 0.1], [0, 0.35, 0]));
  });

  // The trunk the gifts travel in, brass-bound, off to one side
  const KX = -2.55, KZ = -0.35;
  bag.add(new THREE.BoxGeometry(0.85, 0.5, 0.5), '#f3d3a6', xf([KX, 0.25, KZ], [0, 0.35, 0]), '#f9e2c2');
  bag.cyl([KX, 0.5, KZ], 0.25, 0.25, 0.85, '#f3d3a6', [0, 0.35, Math.PI / 2], 16);
  for (const dx of [-0.3, 0, 0.3]) {
    const ox = KX + Math.cos(0.35) * dx, oz = KZ - Math.sin(0.35) * dx;
    bag.add(new THREE.BoxGeometry(0.05, 0.52, 0.52), gold, xf([ox, 0.26, oz], [0, 0.35, 0]));
    bag.add(new THREE.TorusGeometry(0.255, 0.024, 6, 20, Math.PI), gold, xf([ox, 0.5, oz], [0, 0.35 + Math.PI / 2, 0]));
  }
  bag.ball([KX + Math.sin(0.35) * 0.26, 0.42, KZ + Math.cos(0.35) * 0.26], 0.05, gold, [1, 1, 0.5], 1);

  // Rangoli in front of the table: rings of colour with petals, ringed by diyas
  const RZ = 1.35;
  [[0.8, '#ffe3a0'], [0.65, '#ffc4d2'], [0.5, '#d6c9f4'], [0.36, '#c9eedb'], [0.22, '#ffcf7a'], [0.1, '#ffffff']].forEach(([r, c], i) => {
    bag.ball([0, 0.13 + i * 0.002, RZ], r, c, [1, 0.01, 0.62], 3);
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    bag.ball([Math.cos(a) * 0.58, 0.15, RZ + Math.sin(a) * 0.58 * 0.62], 0.06, i % 2 ? rose : '#ffe08a', [1, 0.15, 0.55], 1);
  }
  const diyas = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    diyas.push([Math.cos(a) * 0.95, 0.12, RZ + Math.sin(a) * 0.95 * 0.62]);
  }
  for (const x of [-1.8, 1.8]) diyas.push([x, 0.12, 0.95]);
  for (const [x, y, z] of diyas) bag.lathe([x, y, z], [[0.001, 0], [0.05, 0], [0.07, 0.035], [0.06, 0.035], [0.001, 0.02]], '#f6c9a8', 10);
  // Tall brass lamps either side of the gateway
  for (const s of [-1, 1]) {
    const x = s * (GX + 0.55), z = GZ + 0.3;
    bag.lathe([x, 0, z], [[0.001, 0], [0.2, 0], [0.16, 0.06], [0.05, 0.12], [0.035, 1.0], [0.08, 1.06], [0.15, 1.1], [0.14, 1.13], [0.001, 1.12]], gold, 16, '#fff0c6');
    diyas.push([x, 1.12, z]);
  }
  root.add(bag.build(mat));

  // A chunri laid over the trunk lid, its hem hanging down the front and lifting in the breeze
  const chunriMat = new THREE.MeshLambertMaterial({ color: '#f792ab', emissive: '#ffb5c6', emissiveIntensity: 0.25, side: THREE.DoubleSide });
  const top = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 8), chunriMat);
  top.scale.set(0.47, 0.06, 0.3);
  top.position.set(KX, 0.74, KZ);
  top.rotation.y = 0.35;
  root.add(top);
  const hem = new THREE.Mesh(curtain(0.8, 0.36, 4, 0.025, 0), chunriMat);
  const hemPivot = new THREE.Group();
  hemPivot.position.set(KX + Math.sin(0.35) * 0.27, 0.7, KZ + Math.cos(0.35) * 0.27);
  hemPivot.rotation.y = 0.35;
  hemPivot.add(hem);
  root.add(hemPivot);
  ticks.push((t) => { hemPivot.rotation.x = Math.sin(t * 1.1) * 0.06 - 0.04; });

  // Paper lanterns hung under the arch and from the lamp tops, bobbing
  const lg = new THREE.SphereGeometry(0.14, 14, 10);
  lg.scale(0.92, 1.18, 0.92);
  const lSpots = [[-0.8, AY + 0.35, GZ + 0.18], [0, AY + 0.55, GZ + 0.2], [0.8, AY + 0.35, GZ + 0.18], [-GX - 0.9, 1.9, GZ + 0.6], [GX + 0.9, 1.9, GZ + 0.6], [-2.4, 2.4, -1.6], [2.4, 2.4, -1.6]];
  const nL = fxCount(lSpots.length, ctx, 3);
  const lanterns = instanced(lg, ctx.lanternMat ?? mat, nL);
  const bob = (t) => {
    for (let i = 0; i < nL; i++) {
      const [x, y, z] = lSpots[i], ph = i * 1.9;
      pose(lanterns, i, x, y + Math.sin(t * 0.85 + ph) * 0.06, z, 0, 0, Math.sin(t * 0.7 + ph) * 0.1);
    }
    lanterns.instanceMatrix.needsUpdate = true;
  };
  bob(0);
  root.add(lanterns);
  ticks.push(bob);

  // Diya flames, each flickering on its own
  const flameGeo = new THREE.ConeGeometry(0.022, 0.08, 7);
  flameGeo.translate(0, 0.04, 0);
  const flames = instanced(flameGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.3, 0.65) }), diyas.length);
  const flick = (t) => {
    diyas.forEach(([x, y, z], i) => {
      const n = Math.sin(t * (8 + (i % 5)) + i * 1.9) * 0.18 + Math.sin(t * (15 - (i % 3)) + i) * 0.12;
      pose(flames, i, x, y + 0.05, z, 0, 0, Math.sin(t * 4 + i) * 0.12, [1 - n * 0.3, 1 + n, 1 - n * 0.3]);
    });
    flames.instanceMatrix.needsUpdate = true;
  };
  flick(0);
  root.add(flames);
  ticks.push(flick);
  return { root, ticks, radius: 3.6 };
}
