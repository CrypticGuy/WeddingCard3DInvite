// The printed invitation: one page in the Shubh Vivah style. A maroon border printed with
// gold paisley (buta), mandala corners, a marigold toran, a gold temple frieze and cream
// paper; Ganesh ji over Shri Ganeshaya Namah, then the wording from invite.card, the
// events (with directions links), compliments and RSVP (with call links).
import { invite, dateOf, part, endOf, measure, put, fitLines, directions, rng, tryLoad, FONT } from '../core.js';
import ganeshUrl from '../art/ganesh.png?url';   // the Ganesh ji the family chose (art/CREDITS.md)

const MAROON = '#7a1c2c', MAROON_DEEP = '#5e1220', GOLD = '#c99a45', GOLD_DEEP = '#a8742a';
const PAPER = '#fdf5e4', INK = '#4a2626', SOFT = '#7a5a4c';
const MARI = ['#f39a2b', '#f7b733', '#f08a24', '#f9c74f'];
const LEAF = ['#5f9e5a', '#77b26a'];
const DEVANAGARI = '"Nirmala UI", "Noto Serif Devanagari", "Noto Sans Devanagari", "Kohinoor Devanagari", Mangal, serif';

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

// Cover crest: Ganesh ji, the Basohli miniature in a thin gold frame, over
// "॥ श्री गणेशाय नमः ॥".

// ── Words ────────────────────────────────────────────────────

const clock = (d) => part(d, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s+/g, ' ').replace(':00', '').replace(/\s*([ap])\.?m\.?$/i, (_, x) => ` ${x.toUpperCase()}M`);
const timeOf = (e) => { const end = endOf(e); return end ? `${clock(dateOf(e))} to ${clock(end)}` : `${clock(dateOf(e))} onwards`; };
const dayOf = (e) => part(dateOf(e), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// Every piece is { h, w, draw(y) } in one centred column; gaps are { gap }.
function pieces(L) {
  const { g, cx, width, s, k } = L, u = s * k;
  const text = (str, make, size, fill, { lines = 1, track = 0, max = width } = {}) => {
    const f = fitLines(g, str, make, size, max, { maxLines: lines, min: 0.7, track });
    const font = make(f.size), m = measure(g, 'Hg', font, track), lead = (m.asc + m.desc) * 1.25;
    const w = Math.max(...f.lines.map((l) => measure(g, l, font, track).w));
    return { h: lead * f.lines.length, w, draw: (y, x = cx) => f.lines.forEach((l, i) => put(g, l, x, y + lead * i + m.asc * 1.12, font, fill, { track })) };
  };
  const gap = (n) => ({ gap: n * u });
  const eyebrow = (str, size = 22) => text(str.toUpperCase(), (z) => FONT.sans(z, 500), size * u, GOLD_DEEP, { track: 6 * u });
  const linked = (item, url) => ({
    ...item,
    draw: (y, x = cx) => { item.draw(y, x); L.links.push({ x: x - item.w / 2 - 10 * u, y: y - 6 * u, w: item.w + 20 * u, h: item.h + 12 * u, url }); },
  });
  const rule = (width) => ({ h: 24 * u, draw: (y) => goldRule(g, cx, y + 12 * u, width, u) });
  const dot = () => ({ h: 12 * u, draw: (y) => divider(g, cx, y + 6 * u, u) });
  return { text, gap, eyebrow, linked, rule, dot, u };
}

// Ganesh ji over "॥ श्री गणेशाय नमः ॥".
function crest(L, u) {
  const { g, cx } = L, h = 135 * u, w = h * (530 / 655), size = 28 * u, gapY = 16 * u;
  return {
    h: h + gapY + size * 1.3, w,
    draw: async (y) => {
      const img = await tryLoad(ganeshUrl);
      if (img) g.drawImage(img, cx - w / 2, y, w, h);
      put(g, '॥ श्री गणेशाय नमः ॥', cx, y + h + gapY + size, `500 ${size}px ${DEVANAGARI}`, MAROON);
    },
  };
}

function items(L) {
  const { text, gap, eyebrow, linked, rule, dot, u } = pieces(L);
  const c = invite.card, events = invite.events, r = c.rsvp;
  const out = [
    crest(L, u), gap(22),
    eyebrow(c.heading, 24), gap(18),
    text(c.hosts, (z) => FONT.italic(z, 400), 40 * u, INK), gap(4),
    text(c.request, (z) => FONT.italic(z, 300), 27 * u, SOFT, { lines: 2 }), gap(14),
    text(c.bride, FONT.script, 130 * u, MAROON_DEEP),
    text(c.brideFamily, (z) => FONT.italic(z, 300), 25 * u, SOFT, { lines: 2 }), gap(6),
    text('with', (z) => FONT.italic(z, 400), 32 * u, GOLD_DEEP), gap(2),
    text(c.groom, FONT.script, 130 * u, MAROON_DEEP),
    text(c.groomFamily, (z) => FONT.italic(z, 300), 25 * u, SOFT, { lines: 2 }), gap(20),
    rule(Math.min(L.width, 420 * u)), gap(22),
  ];
  // Up to three events stack in one column; four or more sit two to a row, so the type
  // stays a comfortable size. Every cell is the same: title, date, time, venue.
  const cols = events.length >= 4 ? 2 : 1, colGap = 40 * u, cw = (L.width - colGap * (cols - 1)) / cols;
  const cell = (e) => {
    const where = [e.venue, e.area].filter(Boolean).join(', ');
    const when = cols > 1 ? [dayOf(e), timeOf(e)] : [`${dayOf(e)}  ·  ${timeOf(e)}`];
    const parts = [
      text(e.title, FONT.script, 72 * u, MAROON, { max: cw }),
      ...when.map((t) => text(t, (z) => FONT.sans(z, 500), 25 * u, INK, { max: cw })), gap(3),
      linked(text(where, (z) => FONT.sans(z, 400), 24 * u, SOFT, { lines: 2, max: cw }), directions(e)),
    ];
    return { parts, h: parts.reduce((a, p) => a + (p.gap ?? p.h), 0) };
  };
  const cells = events.map(cell);
  for (let i = 0; i < cells.length; i += cols) {
    const row = cells.slice(i, i + cols), h = Math.max(...row.map((c) => c.h));
    if (i) out.push(gap(12), dot(), gap(12));
    out.push({
      h,
      draw: async (y) => {
        // A short last row is centred under the full ones.
        const x0 = L.cx - ((row.length - 1) * (cw + colGap)) / 2;
        for (const [j, c] of row.entries()) {
          let yy = y;
          for (const p of c.parts) { if (p.gap !== undefined) { yy += p.gap; continue; } await p.draw(yy, x0 + j * (cw + colGap)); yy += p.h; }
        }
      },
    });
  }
  const phones = r.phones.join(' --- '), pf = (z) => FONT.sans(z, 500);
  const phoneLine = text(phones, pf, 26 * u, INK);
  out.push(
    gap(26), rule(Math.min(L.width, 300 * u)), gap(20),
    eyebrow('With compliments from', 18), gap(6),
    text(c.compliments, FONT.script, 66 * u, MAROON), gap(18),
    eyebrow('RSVP', 20), gap(8),
    text(r.names, (z) => FONT.sans(z, 500), 26 * u, INK), gap(2),
    {
      ...phoneLine,
      // Each number is its own call link.
      draw: (y) => {
        phoneLine.draw(y);
        const font = pf(26 * u), whole = measure(L.g, phones, font).w;
        let x = L.cx - whole / 2;
        r.phones.forEach((n) => {
          const w = measure(L.g, n, font).w;
          L.links.push({ x: x - 6 * u, y: y - 4 * u, w: w + 12 * u, h: phoneLine.h + 8 * u, url: `tel:+91${n}` });
          x += measure(L.g, `${n} --- `, font).w;
        });
      },
    },
    gap(2),
    text(r.place, (z) => FONT.sans(z, 400), 24 * u, SOFT),
  );
  return out;
}

// Shrink until the column fits, then let the gaps take most of the spare room.
async function typeset(g, o, box, s) {
  const top = box.toranBottom + 14 * s, bottom = box.foot - 18 * s;
  const width = o.w - (box.inner + 80 * s) * 2;
  let L, list, need;
  for (let k = 1.15, i = 0; i < 40; i++, k *= 0.97) {
    L = { g, s, k, cx: o.w / 2, width, links: [] };
    list = items(L);
    need = list.reduce((a, it) => a + (it.gap ?? it.h), 0);
    if (need <= bottom - top) break;
  }
  const gapSum = list.reduce((a, it) => a + (it.gap ?? 0), 0);
  const extra = Math.max(0, bottom - top - need), grow = gapSum ? (extra * 0.85) / gapSum : 0;
  let y = top + (extra - gapSum * grow) / 2;
  for (const it of list) {
    if (it.gap !== undefined) { y += it.gap * (1 + grow); continue; }
    await it.draw(y);
    y += it.h;
  }
  return L;
}

export const invitation = {
  id: 'invitation',
  name: 'Shubh Vivah',
  blurb: 'Maroon and gold, marigolds and Ganesh ji, on one page',
  async draw(g, o) {
    const s = o.w / 1080;
    const box = background(g, o.w, o.h, s);
    return typeset(g, o, box, s);
  },
};
