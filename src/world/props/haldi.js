import * as THREE from 'three';
import { Bag, garland, soft, strand, xf } from '../kit.js';
import { MARIGOLD, PASTEL as P, curtain, fxCount, instanced, pose, potted } from './common.js';
import { petalGeo } from '../particles.js';

// The morning of Lagan, Haldaat, Chaak and Manda: a bamboo manda roofed in mango leaves
// and marigolds over the haldi seat, brass urlis of haldi, the lagan chowki with its
// letter and thaal, and the potter's chaak with painted pots. Moving: the marigold strands,
// the chaak turning, and petals drifting down.
export function buildHaldi(rand, ctx = {}) {
  const root = new THREE.Group(), ticks = [];
  const mat = ctx.mat;
  const bag = new Bag();
  const bamboo = '#f3dcae', bambooKnot = '#e8c98e', haldi = '#ffe08a', brass = '#f4d58f';
  const leaf = ['#bfe3a8', '#a9d99a', '#cdeab3'];

  // Rug the ceremony sits on
  bag.ball([0, 0.012, 0.15], 1, '#fff0c4', [1.75, 0.012, 1.15], 3);
  bag.ball([0, 0.02, 0.15], 1, '#ffe3a0', [1.45, 0.012, 0.9], 3);

  // The manda: four bamboo poles with knots, crossbeams, and a roof of mango leaves
  const MX = 1.45, MZ = 1.05, MH = 2.35;
  for (const [x, z] of [[-MX, MZ], [MX, MZ], [-MX, -MZ], [MX, -MZ]]) {
    bag.cyl([x, MH / 2, z], 0.06, 0.07, MH, bamboo, [0, 0, 0], 10);
    for (let k = 1; k < 5; k++) bag.cyl([x, (k / 5) * MH, z], 0.075, 0.075, 0.035, bambooKnot, [0, 0, 0], 10);
    // a banana-leaf wrap at the foot of each pole
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      bag.ball([x + Math.cos(a) * 0.1, 0.32, z + Math.sin(a) * 0.1], 0.1, leaf[i % 3], [0.45, 1.9, 0.18], 1);
    }
  }
  for (const z of [-MZ, MZ]) bag.cyl([0, MH, z], 0.045, 0.045, MX * 2 + 0.2, bamboo, [0, 0, Math.PI / 2], 8);
  for (const x of [-MX, MX]) bag.cyl([x, MH, 0], 0.045, 0.045, MZ * 2 + 0.2, bamboo, [Math.PI / 2, 0, 0], 8);
  for (let i = -2; i <= 2; i++) bag.cyl([i * 0.55, MH + 0.04, 0], 0.03, 0.03, MZ * 2 + 0.1, bambooKnot, [Math.PI / 2, 0, 0], 6);
  // Leaf roof, a low dome, dotted with marigolds
  for (let i = 0; i < 260; i++) {
    const u = (rand() - 0.5) * 2, v = (rand() - 0.5) * 2;
    const x = u * (MX + 0.1), z = v * (MZ + 0.1), y = MH + 0.1 + (1 - u * u) * (1 - v * v) * 0.35;
    const bloom = i % 5 === 0;
    bag.ball([x, y + (rand() - 0.5) * 0.06, z], bloom ? 0.07 : 0.08 + rand() * 0.04, bloom ? MARIGOLD[i % 4] : leaf[i % 3], bloom ? [1, 0.9, 1] : [1.5, 0.45, 0.8], 1);
  }
  // Mango-leaf toran along the front beam
  for (let i = 0; i < 17; i++) {
    const x = -MX + (i / 16) * MX * 2;
    bag.ball([x, MH - 0.13, MZ + 0.06], 0.075, leaf[i % 3], [0.4, 1.4, 0.12], 1);
    if (i % 2) bag.ball([x, MH - 0.02, MZ + 0.07], 0.045, MARIGOLD[i % 4], [1, 1, 1], 1);
  }
  garland(bag, [-MX, MH - 0.05, MZ + 0.1], [0, MH - 0.05, MZ + 0.12], 0.28, 34, 0.04, MARIGOLD, rand);
  garland(bag, [0, MH - 0.05, MZ + 0.12], [MX, MH - 0.05, MZ + 0.1], 0.28, 34, 0.04, MARIGOLD, rand);
  garland(bag, [-MX, MH - 0.05, -MZ], [MX, MH - 0.05, -MZ], 0.42, 44, 0.045, [P.cream, ...MARIGOLD], rand);

  // The haldi seat: a low wooden patla with a butter cushion, under the manda
  bag.add(new THREE.BoxGeometry(0.95, 0.12, 0.6), '#f6dfb4', xf([0, 0.1, -0.1]));
  for (const [x, z] of [[-0.4, 0.2], [0.4, 0.2], [-0.4, -0.4], [0.4, -0.4]]) bag.cyl([x, 0.04, z - 0.1], 0.04, 0.04, 0.08, bambooKnot, [0, 0, 0], 8);
  bag.ball([0, 0.2, -0.1], 0.4, P.butter, [1.05, 0.2, 0.65], 2);
  bag.ball([0, 0.38, -0.34], 0.3, '#fff3cf', [1, 0.6, 0.3], 2);

  // Brass urlis of haldi paste, with marigold petals floating on top
  for (const [x, z, s] of [[-0.85, 0.55, 1], [0.85, 0.6, 0.9]]) {
    bag.lathe([x, 0, z], [[0.001, 0.02], [0.12, 0.02], [0.26, 0.12], [0.31, 0.2], [0.29, 0.2], [0.17, 0.13], [0.001, 0.12]], brass, 24, '#fff0c6', s);
    bag.ball([x, 0.17 * s, z], 0.27 * s, haldi, [1, 0.12, 1], 2);
    for (let i = 0; i < 10; i++) {
      const a = rand() * 6.28, rr = Math.sqrt(rand()) * 0.2 * s;
      bag.ball([x + Math.cos(a) * rr, 0.2 * s, z + Math.sin(a) * rr], 0.03, MARIGOLD[i % 4], [1, 0.5, 1], 1);
    }
  }
  // Small bowls of haldi in a row at the front
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.3, z = 1.0;
    bag.lathe([x, 0.02, z], [[0.001, 0], [0.06, 0], [0.09, 0.05], [0.08, 0.05], [0.001, 0.035]], brass, 12);
    bag.ball([x, 0.06, z], 0.07, i % 2 ? haldi : '#ffc98f', [1, 0.25, 1], 1);
  }

  // Lagan: a low chowki with the rolled lagan letter tied in mauli, and a puja thaal
  const LX = -2.35, LZ = 0.35;
  bag.add(new THREE.BoxGeometry(0.75, 0.08, 0.55), '#ffd9c2', xf([LX, 0.32, LZ]));
  bag.add(new THREE.BoxGeometry(0.8, 0.03, 0.6), P.gold, xf([LX, 0.37, LZ]));
  for (const [dx, dz] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) bag.cyl([LX + dx, 0.14, LZ + dz], 0.035, 0.03, 0.28, '#f6c9a8', [0, 0, 0], 8);
  bag.cyl([LX - 0.12, 0.43, LZ + 0.02], 0.045, 0.045, 0.42, '#fff2dc', [0, 0.4, Math.PI / 2], 14, '#ffe2c4');
  bag.add(new THREE.TorusGeometry(0.048, 0.012, 6, 14), '#f2788f', xf([LX - 0.12, 0.43, LZ + 0.02], [0, 0.4 + Math.PI / 2, 0]));
  bag.add(new THREE.TorusGeometry(0.048, 0.008, 6, 14), P.butter, xf([LX - 0.07, 0.43, LZ], [0, 0.4 + Math.PI / 2, 0]));
  bag.cyl([LX + 0.18, 0.4, LZ - 0.05], 0.2, 0.2, 0.025, brass, [0, 0, 0], 22, '#fff0c6');
  bag.ball([LX + 0.12, 0.43, LZ - 0.08], 0.05, '#f2788f', [1, 0.5, 1], 1);   // kumkum
  bag.ball([LX + 0.26, 0.43, LZ - 0.1], 0.05, haldi, [1, 0.5, 1], 1);       // haldi
  bag.ball([LX + 0.2, 0.43, LZ + 0.06], 0.045, '#fff8ec', [1, 0.5, 1], 1);  // rice
  bag.lathe([LX + 0.08, 0.41, LZ + 0.08], [[0.001, 0], [0.04, 0], [0.055, 0.025], [0.045, 0.025], [0.001, 0.015]], P.gold, 10);

  // Chaak: the potter's wheel with clay pots painted for the occasion
  const CX = 2.3, CZ = 0.35;
  bag.cyl([CX, 0.08, CZ], 0.18, 0.24, 0.16, '#f2cfae', [0, 0, 0], 18);
  bag.cyl([CX, 0.18, CZ], 0.05, 0.05, 0.06, '#e0b48e', [0, 0, 0], 10);
  // A tower of matkas beside it, smallest on top
  const pot = (x, y, z, s, c, band) => {
    bag.lathe([x, y, z], [[0.001, 0], [0.12, 0.01], [0.2, 0.1], [0.22, 0.18], [0.17, 0.3], [0.09, 0.35], [0.1, 0.39], [0.001, 0.39]], c, 18, null, s);
    bag.add(new THREE.TorusGeometry(0.215 * s, 0.014 * s, 6, 20), band, xf([x, y + 0.17 * s, z], [Math.PI / 2, 0, 0]));
    bag.add(new THREE.TorusGeometry(0.19 * s, 0.01 * s, 6, 20), P.cream, xf([x, y + 0.23 * s, z], [Math.PI / 2, 0, 0]));
  };
  pot(CX + 0.75, 0, CZ - 0.55, 1.15, '#f7c6a5', '#f2788f');
  pot(CX + 0.75, 0.45, CZ - 0.55, 0.95, '#ffe0a8', '#8ccfa6');
  pot(CX + 0.75, 0.82, CZ - 0.55, 0.75, '#ffcfd8', P.gold);
  bag.ball([CX + 0.75, 1.15, CZ - 0.55], 0.06, MARIGOLD[0], [1, 1, 1], 1);
  pot(CX - 0.55, 0, CZ + 0.55, 0.7, '#ffe0a8', '#f2788f');

  potted(bag, -2.6, -1.1, 1.25, P.butter, '#a9d99a', MARIGOLD[0], rand);
  potted(bag, 2.45, -1.2, 1.15, P.peach, '#a9d99a', MARIGOLD[1], rand);
  potted(bag, -1.95, 1.2, 0.9, P.cream, '#b5dea2', MARIGOLD[2], rand);
  root.add(bag.build(mat));

  // A draped backdrop behind the seat, butter and cream, with marigold strands down it
  const dm = soft({ color: '#fff0c4', emissive: '#ffe7a8', emissiveIntensity: 0.12, side: THREE.DoubleSide, roughness: 0.6 });
  const back = new THREE.Mesh(curtain(MX * 2 - 0.1, MH - 0.1, 9, 0.05, 0), dm);
  back.position.set(0, MH - 0.08, -MZ + 0.02);
  root.add(back);
  const bs = new Bag();
  for (let i = -5; i <= 5; i++) strand(bs, [i * 0.26, MH - 0.12, -MZ + 0.09], 1.2 + (i % 2 ? 0.3 : 0), 0.04, i % 2 ? MARIGOLD : [P.cream, MARIGOLD[1]], rand, P.cream);
  root.add(bs.build(mat));

  // The chaak's wheel turns slowly with a pot taking shape on it
  const wheel = new THREE.Group();
  wheel.position.set(CX, 0.22, CZ);
  const wb = new Bag();
  wb.cyl([0, 0, 0], 0.42, 0.42, 0.05, '#f6d7b8', [0, 0, 0], 28, '#e8b996');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    wb.ball([Math.cos(a) * 0.34, 0.028, Math.sin(a) * 0.34], 0.03, i % 2 ? '#f2788f' : P.gold, [1, 0.3, 1], 1);
  }
  wb.lathe([0, 0.025, 0], [[0.001, 0], [0.1, 0], [0.15, 0.08], [0.13, 0.17], [0.07, 0.22], [0.08, 0.25], [0.001, 0.25]], '#f0bf98', 18, '#f7d2b4');
  wheel.add(wb.build(mat));
  root.add(wheel);
  ticks.push((t) => { wheel.rotation.y = t * 1.6; });

  // Marigold strands hang from the front beam and sway
  const tb = new Bag();
  strand(tb, [0, 0, 0], 0.55, 0.042, MARIGOLD, rand, P.cream);
  const strandGeo = tb.build().geometry;
  const spots = [-1.25, -0.95, -0.62, -0.3, 0.3, 0.62, 0.95, 1.25];
  const nS = fxCount(spots.length, ctx, 4);
  const pick = nS >= spots.length ? spots : [-1.25, -0.62, 0.62, 1.25].slice(0, nS);
  const strands = instanced(strandGeo, mat, pick.length);
  const tops = pick.map((x, i) => ({ x, len: 0.8 + Math.abs(x) * 0.25, ph: i * 1.3 }));
  const sway = (t) => {
    tops.forEach((s, i) => pose(strands, i, s.x, MH - 0.1, MZ + 0.14, Math.sin(t * 1.3 + s.ph) * 0.08, 0, Math.sin(t * 1.05 + s.ph * 0.7) * 0.07, [1, s.len, 1]));
    strands.instanceMatrix.needsUpdate = true;
  };
  sway(0);
  root.add(strands);
  ticks.push(sway);

  // Marigold and rose petals drift down, like the ones thrown in the haldi
  const nP = fxCount(24, ctx, 8);
  const pg = petalGeo();
  pg.scale(0.085, 0.085, 0.085);
  const petals = instanced(pg, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), nP);
  const pc = ['#ffcf7a', '#ffdd9c', '#fff1cf', '#ffc29a', '#ffe9a8'], c = new THREE.Color();
  const seeds = Array.from({ length: nP }, (_, i) => {
    petals.setColorAt(i, c.set(pc[i % pc.length]));
    return { x: (rand() - 0.5) * 4.4, z: -1.4 + rand() * 2.8, off: rand(), sp: 0.035 + rand() * 0.025, ph: rand() * 6.28 };
  });
  const drift = (t) => {
    seeds.forEach((s, i) => {
      const k = (t * s.sp + s.off) % 1;
      pose(petals, i, s.x + Math.sin(t * 0.6 + s.ph) * 0.35, 3.6 - k * 3.4, s.z + Math.cos(t * 0.45 + s.ph) * 0.2,
        t * 0.9 + s.ph, t * 0.6, Math.sin(t + s.ph) * 0.8, Math.min(1, k * 8, (1 - k) * 6));
    });
    petals.instanceMatrix.needsUpdate = true;
  };
  drift(0.3);
  root.add(petals);
  ticks.push(drift);
  return { root, ticks, radius: 3.5 };
}
