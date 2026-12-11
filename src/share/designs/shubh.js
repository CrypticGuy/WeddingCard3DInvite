// Shubh Vivah: a traditional Indian wedding card. A maroon border printed with gold paisley
// (buta), mandala corners, a marigold toran across the top, cream paper inside, Ganesh ji
// on the cover with Shri Ganeshaya Namah, each event's flowers in a gold jharokha arch, and
// Mojo sitting at the foot of the cover.
import { tryLoad, rng, FONT, put } from '../core.js';
import { typeset } from '../layout.js';
import ganeshUrl from '../art/ganesh.svg?url';
import dogMeta from '../../ui/dog.json';

const MAROON = '#7a1c2c', MAROON_DEEP = '#5e1220', GOLD = '#c99a45', GOLD_DEEP = '#a8742a';
const PAPER = '#fdf5e4', INK = '#4a2626', SOFT = '#7a5a4c';
const MARI = ['#f39a2b', '#f7b733', '#f08a24', '#f9c74f'];
const LEAF = ['#5f9e5a', '#77b26a'];
const DEVANAGARI = '"Nirmala UI", "Noto Serif Devanagari", "Noto Sans Devanagari", "Kohinoor Devanagari", Mangal, serif';
// Event flowers come from V1's card sprays; the reception borrows the sangeet's.
const V1 = '../v1/art/';
const SPRAY = { reception: 'sangeet' };

// A buta (paisley): a teardrop whose tip curls over, with an eye and a dotted outline.
function buta(g, x, y, r, rot, fill, line) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, r);
  g.bezierCurveTo(-r * 1.15, r, -r * 1.1, -r * 0.3, -r * 0.25, -r * 0.85);
  g.bezierCurveTo(r * 0.15, -r * 1.15, r * 0.55, -r * 1.35, r * 0.35, -r * 1.75);
  g.bezierCurveTo(r * 1.25, -r * 1.05, r * 1.15, r * 0.95, 0, r);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = r * 0.09;
  g.strokeStyle = line;
  g.stroke();
  g.beginPath();
  g.arc(r * 0.05, r * 0.15, r * 0.34, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = line;
  g.beginPath();
  g.arc(r * 0.05, r * 0.15, r * 0.12, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// A quarter mandala in a corner: rings of petals opening into the card.
function mandala(g, x, y, sx, sy, s) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  g.strokeStyle = GOLD;
  g.fillStyle = 'rgba(201,154,69,.12)';
  const rings = [[34, 6, 12], [62, 9, 14], [94, 12, 17], [126, 16, 15]];
  for (const [rad, n, len] of rings) {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * (Math.PI / 2);
      g.save();
      g.rotate(a);
      g.beginPath();
      g.ellipse(rad * s, 0, len * s, (len * 0.42) * s, 0, 0, Math.PI * 2);
      g.lineWidth = 1.3 * s;
      g.fill();
      g.stroke();
      g.restore();
    }
  }
  g.lineWidth = 1.2 * s;
  for (const rad of [20, 48, 78, 110, 144]) {
    g.beginPath();
    g.arc(0, 0, rad * s, 0, Math.PI / 2);
    g.stroke();
  }
  g.fillStyle = GOLD;
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    g.beginPath();
    g.arc(Math.cos(a) * 154 * s, Math.sin(a) * 154 * s, 2.6 * s, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// One marigold: a ball of ruffled petals with a darker heart.
function marigold(g, x, y, r, i) {
  const c = MARI[i % MARI.length];
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(160,70,10,.35)';
  g.lineWidth = r * 0.12;
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + i;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, r * 0.55, a + 0.6, a + 2.2);
    g.stroke();
  }
  g.fillStyle = 'rgba(255,240,200,.45)';
  g.beginPath();
  g.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, Math.PI * 2);
  g.fill();
}

function mangoLeaf(g, x, y, len, rot, i) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = LEAF[i % 2];
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(len * 0.42, len * 0.45, 0, len);
  g.quadraticCurveTo(-len * 0.42, len * 0.45, 0, 0);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = len * 0.04;
  g.beginPath();
  g.moveTo(0, len * 0.08);
  g.lineTo(0, len * 0.9);
  g.stroke();
  g.restore();
}

// A toran across the top of the card: marigold swags with strands and mango leaves.
function toran(g, left, right, top, s) {
  const swags = 4, w = (right - left) / swags, sag = 42 * s, r = 12 * s;
  g.save();
  g.strokeStyle = GOLD_DEEP;
  g.lineWidth = 2 * s;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(right, top);
  g.stroke();
  let n = 0;
  for (let k = 0; k < swags; k++) {
    const x0 = left + k * w;
    const balls = 13;
    for (let i = 0; i <= balls; i++) {
      const t = i / balls;
      marigold(g, x0 + t * w, top + Math.sin(t * Math.PI) * sag, r, n++);
    }
  }
  // Strands hang from every join, each ending in a pair of mango leaves.
  for (let k = 0; k <= swags; k++) {
    const x = left + k * w, len = k % 2 ? 4 : 6;
    for (let i = 1; i <= len; i++) marigold(g, x, top + i * r * 1.75, r * 0.92, n++);
    const end = top + (len + 0.6) * r * 1.75;
    mangoLeaf(g, x - 2 * s, end - 6 * s, 34 * s, 0.35, k);
    mangoLeaf(g, x + 2 * s, end - 6 * s, 34 * s, -0.35, k + 1);
  }
  g.restore();
  return top + 6.6 * r * 1.75 + 34 * s;   // how far down the toran reaches
}

// The card: maroon border band printed with butas, cream paper, gold rules, corner mandalas,
// a toran along the top and a row of small arches along the foot. Returns the inner box.
function background(g, w, h, s) {
  g.fillStyle = MAROON;
  g.fillRect(0, 0, w, h);
  // A faint gold lattice in the maroon
  const r = rng(11);
  g.save();
  g.fillStyle = 'rgba(232,190,110,.12)';
  for (let y = 10 * s; y < h; y += 26 * s) for (let x = ((y / (26 * s)) % 2) * 13 * s; x < w; x += 26 * s) {
    g.beginPath(); g.arc(x, y, 1.6 * s, 0, Math.PI * 2); g.fill();
  }
  g.restore();

  // Butas along the band, alternating direction, between two gold lines
  const band = 64 * s, mid = band / 2 + 6 * s;
  g.strokeStyle = GOLD;
  g.lineWidth = 1.6 * s;
  g.strokeRect(10 * s, 10 * s, w - 20 * s, h - 20 * s);
  g.strokeRect(band + 4 * s, band + 4 * s, w - (band + 4 * s) * 2, h - (band + 4 * s) * 2);
  const along = (x0, y0, x1, y1, rot) => {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.round(len / (58 * s));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (i % 2) {
        g.fillStyle = GOLD;
        g.beginPath(); g.arc(x, y, 3 * s, 0, Math.PI * 2); g.fill();
      } else buta(g, x, y, 12 * s, rot + (i % 4 ? Math.PI : 0) * 0.15, 'rgba(201,154,69,.85)', '#f3dca5');
    }
  };
  along(mid, mid, w - mid, mid, Math.PI / 2);
  along(mid, h - mid, w - mid, h - mid, -Math.PI / 2);
  along(mid, mid + 58 * s, mid, h - mid - 58 * s, 0);
  along(w - mid, mid + 58 * s, w - mid, h - mid - 58 * s, Math.PI);

  // Paper
  const m = band + 14 * s;
  const grad = g.createRadialGradient(w / 2, h * 0.45, w * 0.1, w / 2, h / 2, Math.max(w, h) * 0.7);
  grad.addColorStop(0, '#fffaf0');
  grad.addColorStop(1, PAPER);
  g.fillStyle = grad;
  g.fillRect(m, m, w - m * 2, h - m * 2);
  g.save();
  for (let i = 0; i < (w * h) / 2600; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(150,110,60,.06)' : 'rgba(255,255,255,.3)';
    g.fillRect(m + r() * (w - m * 2), m + r() * (h - m * 2), (0.6 + r()) * s, (0.6 + r()) * s);
  }
  g.restore();
  // Double gold rule inside the paper
  g.strokeStyle = GOLD;
  g.lineWidth = 2.2 * s;
  g.strokeRect(m + 14 * s, m + 14 * s, w - (m + 14 * s) * 2, h - (m + 14 * s) * 2);
  g.lineWidth = 0.9 * s;
  g.strokeRect(m + 22 * s, m + 22 * s, w - (m + 22 * s) * 2, h - (m + 22 * s) * 2);

  // Mandalas in the four inner corners
  const c = m + 22 * s;
  g.save();
  g.beginPath();
  g.rect(c, c, w - c * 2, h - c * 2);
  g.clip();
  mandala(g, c, c, 1, 1, s);
  mandala(g, w - c, c, -1, 1, s);
  mandala(g, c, h - c, 1, -1, s);
  mandala(g, w - c, h - c, -1, -1, s);
  g.restore();

  // A row of small cusped arches along the foot, like a temple frieze
  const fy = h - c - 30 * s, aw = 30 * s;
  g.save();
  g.strokeStyle = GOLD;
  g.lineWidth = 1.3 * s;
  const fx0 = c + 170 * s, fx1 = w - c - 170 * s, nA = Math.floor((fx1 - fx0) / aw);
  const start = (w - nA * aw) / 2;
  g.beginPath();
  g.moveTo(start, fy + 14 * s); g.lineTo(start + nA * aw, fy + 14 * s);
  for (let i = 0; i < nA; i++) {
    const x = start + i * aw;
    g.moveTo(x, fy + 14 * s);
    g.quadraticCurveTo(x, fy, x + aw / 2, fy - 8 * s);
    g.quadraticCurveTo(x + aw, fy, x + aw, fy + 14 * s);
  }
  g.stroke();
  g.fillStyle = GOLD;
  for (let i = 0; i < nA; i++) { g.beginPath(); g.arc(start + i * aw + aw / 2, fy - 12 * s, 2 * s, 0, Math.PI * 2); g.fill(); }
  g.restore();

  const toranBottom = toran(g, c + 40 * s, w - c - 40 * s, c + 16 * s, s);
  return { inner: c, toranBottom, foot: fy - 16 * s };
}

function goldRule(g, x, y, width, u) {
  g.save();
  const grad = g.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
  grad.addColorStop(0, 'rgba(201,154,69,0)');
  grad.addColorStop(0.2, GOLD);
  grad.addColorStop(0.8, GOLD);
  grad.addColorStop(1, 'rgba(201,154,69,0)');
  g.strokeStyle = grad;
  g.lineWidth = 1.6 * u;
  const d = 16 * u;
  g.beginPath();
  g.moveTo(x - width / 2, y); g.lineTo(x - d * 1.6, y);
  g.moveTo(x + d * 1.6, y); g.lineTo(x + width / 2, y);
  g.stroke();
  // A small lotus at the centre
  g.fillStyle = 'rgba(201,154,69,.25)';
  g.strokeStyle = GOLD_DEEP;
  g.lineWidth = 1.2 * u;
  for (const [a, k] of [[0, 1], [-0.75, 0.8], [0.75, 0.8]]) {
    g.save();
    g.translate(x, y + 5 * u);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-d * 0.45 * k, -d * 0.55 * k, 0, -d * k);
    g.quadraticCurveTo(d * 0.45 * k, -d * 0.55 * k, 0, 0);
    g.fill();
    g.stroke();
    g.restore();
  }
  g.restore();
}

function divider(g, x, y, u) {
  g.save();
  buta(g, x - 18 * u, y, 6 * u, -Math.PI / 2, GOLD, GOLD_DEEP);
  buta(g, x + 18 * u, y, 6 * u, Math.PI / 2, GOLD, GOLD_DEEP);
  g.fillStyle = MAROON;
  g.beginPath(); g.arc(x, y, 3.2 * u, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Cover crest: Ganesh ji over "॥ श्री गणेशाय नमः ॥".
function crest(L) {
  const { g, u, cx } = L, gh = 215 * u, gw = gh * (240 / 244);
  const mantra = '॥ श्री गणेशाय नमः ॥', size = 30 * u, gapY = 14 * u;
  return {
    h: gh + gapY + size * 1.2,
    w: gw,
    draw: async (y) => {
      const img = await tryLoad(ganeshUrl);
      if (img) g.drawImage(img, cx - gw / 2, y, gw, gh);
      put(g, mantra, cx, y + gh + gapY + size, `500 ${size}px ${DEVANAGARI}`, MAROON);
    },
  };
}

// Event pages: the event's flowers in a gold jharokha (a cusped window arch).
function arch(g, x, y, w, h) {
  const r = w / 2, spring = y + h * 0.42;
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, spring);
  g.bezierCurveTo(x, spring - r * 0.8, x + r * 0.55, y + h * 0.08, x + r, y);
  g.bezierCurveTo(x + r * 1.45, y + h * 0.08, x + w, spring - r * 0.8, x + w, spring);
  g.lineTo(x + w, y + h);
  g.closePath();
}
function hero(L, e) {
  const { g, u, cx } = L, w = 300 * u, h = 330 * u;
  return {
    h: h + 16 * u,
    w,
    draw: async (y) => {
      const x = cx - w / 2;
      g.save();
      arch(g, x, y + 8 * u, w, h);
      g.fillStyle = '#fbeedd';
      g.fill();
      g.clip();
      const spray = await tryLoad(`${V1}spray-${SPRAY[e.id] ?? e.id}.webp`);
      if (spray) g.drawImage(spray, x - w * 0.12, y + h * 0.02, w * 1.24, w * 1.24);
      g.restore();
      g.save();
      g.strokeStyle = GOLD;
      g.lineWidth = 3 * u;
      arch(g, x, y + 8 * u, w, h);
      g.stroke();
      g.lineWidth = 1.2 * u;
      arch(g, x - 10 * u, y - 4 * u, w + 20 * u, h + 12 * u);
      g.stroke();
      g.fillStyle = GOLD;
      g.beginPath(); g.arc(cx, y - 14 * u, 5 * u, 0, Math.PI * 2); g.fill();
      g.fillRect(x - 16 * u, y + h + 6 * u, w + 32 * u, 3 * u);
      g.restore();
    },
  };
}

// Mojo sits on the gold frieze at the foot of the cover, to the left of "See you there"
// and turned toward it, in a marigold garland like the toran's, with a soft shadow so he
// sits on the card rather than floating over it.
async function mojo(g, box, cx, s) {
  const atlas = await tryLoad(`${V1}dog.webp`);
  if (!atlas) return;
  const { fw, fh, cols } = dogMeta, k = dogMeta.strips.idle.start;
  const dw = 172 * s, kx = dw / fw, dh = fh * kx;
  const x = cx - 205 * s - 180 * kx, y = box.foot + 2 * s - 227 * kx;   // paws (frame y 227) on the frieze
  g.save();
  g.fillStyle = 'rgba(90,40,30,.16)';
  g.beginPath();
  g.ellipse(x + 112 * kx, box.foot, 62 * kx, 6 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.drawImage(atlas, (k % cols) * fw, ((k / cols) | 0) * fh, fw, fh, x, y, dw, dh);
  // The garland: marigolds along the neck, from behind the ear round to the chest.
  const p0 = [97, 90], p1 = [124, 118], p2 = [153, 86];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9, u = 1 - t;
    const fx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], fy = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    marigold(g, x + fx * kx, y + fy * kx, 5.6 * kx, i);
  }
  g.restore();
}

export const shubh = {
  id: 'shubh',
  name: 'Shubh Vivah',
  blurb: 'Maroon and gold, marigolds and Ganesh ji',
  async draw(g, o) {
    const s = o.w / 1080;
    const box = background(g, o.w, o.h, s);
    const cover = o.page === 'cover' || o.page === 'all';
    if (o.page === 'cover') await mojo(g, box, o.w / 2, s);
    return typeset(g, {
      colors: { ink: INK, soft: SOFT, eyebrow: GOLD_DEEP, names: MAROON_DEEP, amp: GOLD_DEEP, title: MAROON },
      headerWidth: (L) => L.w * (o.h / o.w < 1.3 ? 0.66 : 0.62),
      rule: goldRule,
      ruleH: 24,
      divider,
      crest: cover ? crest : undefined,
      hero,
      // Inside the paper, below the toran and above the frieze.
      frame: (w, h) => ({ side: box.inner + 70 * s, top: box.toranBottom + 18 * s, bottom: h - box.foot + 24 * s }),
    }, o);
  },
};
