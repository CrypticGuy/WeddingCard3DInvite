// The printed invitation: one page in the Shubh Vivah style. A maroon border printed with
// gold paisley (buta), mandala corners, a gold temple frieze top and bottom, and cream
// paper; Ganesh ji over Shri Ganeshaya Namah, then the wording from invite.card, the
// events (with directions links), compliments and RSVP (with call links).
import { invite, dateOf, part, endOf, measure, put, fitLines, directions, rng, tryLoad, FONT } from '../core.js';
import ganeshUrl from '../art/ganesh.png?url';   // the Ganesh ji the family chose (art/CREDITS.md)

const MAROON = '#7a1c2c', MAROON_DEEP = '#5e1220', GOLD = '#c99a45', GOLD_DEEP = '#a8742a';
const PAPER = '#fdf5e4', INK = '#4a2626', SOFT = '#7a5a4c';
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

// The card: maroon border band printed with butas, cream paper, gold rules, corner mandalas,
// and a row of small arches along the top and the foot. Returns the inner box.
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

  // A row of small cusped arches along the foot, like a temple frieze, and the same row
  // upside down along the top.
  const frieze = (fy, dir) => {
    const aw = 30 * s, fx0 = c + 170 * s, fx1 = w - c - 170 * s, nA = Math.floor((fx1 - fx0) / aw);
    const start = (w - nA * aw) / 2, base = fy + dir * 14 * s;
    g.save();
    g.strokeStyle = GOLD;
    g.lineWidth = 1.3 * s;
    g.beginPath();
    g.moveTo(start, base); g.lineTo(start + nA * aw, base);
    for (let i = 0; i < nA; i++) {
      const x = start + i * aw;
      g.moveTo(x, base);
      g.quadraticCurveTo(x, fy, x + aw / 2, fy - dir * 8 * s);
      g.quadraticCurveTo(x + aw, fy, x + aw, base);
    }
    g.stroke();
    g.fillStyle = GOLD;
    for (let i = 0; i < nA; i++) { g.beginPath(); g.arc(start + i * aw + aw / 2, fy - dir * 12 * s, 2 * s, 0, Math.PI * 2); g.fill(); }
    g.restore();
  };
  const fy = h - c - 30 * s, ty = c + 30 * s;
  frieze(fy, 1);
  frieze(ty, -1);
  return { inner: c, top: ty + 16 * s, foot: fy - 16 * s };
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
  // gap: fixed space inside a group. section: space between groups, which also takes the
  // page's spare room, so each group stays tight and the groups spread evenly.
  const gap = (n) => ({ gap: n * u });
  const section = (n) => ({ gap: n * u, grow: 1 });
  const eyebrow = (str, size = 22) => text(str.toUpperCase(), (z) => FONT.sans(z, 500), size * u, GOLD_DEEP, { track: 6 * u });
  const linked = (item, url) => ({
    ...item,
    draw: (y, x = cx) => { item.draw(y, x); L.links.push({ x: x - item.w / 2 - 10 * u, y: y - 6 * u, w: item.w + 20 * u, h: item.h + 12 * u, url }); },
  });
  const rule = (width) => ({ h: 24 * u, draw: (y) => goldRule(g, cx, y + 12 * u, width, u) });
  const dot = () => ({ h: 12 * u, draw: (y) => divider(g, cx, y + 6 * u, u) });
  return { text, gap, section, eyebrow, linked, rule, dot, u };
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
  const { text, gap, section, eyebrow, linked, rule, dot, u } = pieces(L);
  const c = invite.card, events = invite.events, r = c.rsvp;
  const out = [
    crest(L, u), section(26),
    eyebrow(c.heading, 25), gap(14),
    text(c.hosts, (z) => FONT.italic(z, 400), 40 * u, INK), gap(6),
    text(c.request, (z) => FONT.italic(z, 300), 29 * u, SOFT, { lines: 2 }), section(22),
    text(c.bride, FONT.script, 116 * u, MAROON_DEEP),
    text(c.brideFamily, (z) => FONT.italic(z, 300), 27 * u, SOFT, { lines: 2 }), gap(10),
    text('with', (z) => FONT.italic(z, 400), 32 * u, GOLD_DEEP), gap(4),
    text(c.groom, FONT.script, 116 * u, MAROON_DEEP),
    text(c.groomFamily, (z) => FONT.italic(z, 300), 27 * u, SOFT, { lines: 2 }), section(22),
    rule(Math.min(L.width, 420 * u)), section(22),
  ];
  // Up to three events stack in one column; four or more sit two to a row, so the type
  // stays a comfortable size. Every cell is the same: title, date, time, venue.
  const cols = events.length >= 4 ? 2 : 1, colGap = 40 * u, cw = (L.width - colGap * (cols - 1)) / cols;
  const cell = (e) => {
    const where = [e.venue, e.area].filter(Boolean).join(', ');
    const when = cols > 1 ? [dayOf(e), timeOf(e)] : [`${dayOf(e)}  ·  ${timeOf(e)}`];
    const parts = [
      text(e.title, FONT.script, 70 * u, MAROON, { max: cw }), gap(2),
      ...when.map((t) => text(t, (z) => FONT.sans(z, 500), 27 * u, INK, { max: cw })), gap(4),
      linked(text(where, (z) => FONT.sans(z, 400), 25 * u, SOFT, { lines: 2, max: cw }), directions(e)),
    ];
    return { parts, h: parts.reduce((a, p) => a + (p.gap ?? p.h), 0) };
  };
  const cells = events.map(cell);
  for (let i = 0; i < cells.length; i += cols) {
    const row = cells.slice(i, i + cols), h = Math.max(...row.map((c) => c.h));
    if (i) out.push(section(14), dot(), section(14));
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
  const phoneLine = text(phones, pf, 27 * u, INK);
  out.push(
    section(24), rule(Math.min(L.width, 300 * u)), section(22),
    eyebrow('With compliments from', 19), gap(8),
    text(c.compliments, FONT.script, 66 * u, MAROON), section(20),
    eyebrow('RSVP', 21), gap(10),
    text(r.names, (z) => FONT.sans(z, 500), 27 * u, INK), gap(4),
    {
      ...phoneLine,
      // Each number is its own call link.
      draw: (y) => {
        phoneLine.draw(y);
        const font = pf(27 * u), whole = measure(L.g, phones, font).w;
        let x = L.cx - whole / 2;
        r.phones.forEach((n) => {
          const w = measure(L.g, n, font).w;
          L.links.push({ x: x - 6 * u, y: y - 4 * u, w: w + 12 * u, h: phoneLine.h + 8 * u, url: `tel:+91${n}` });
          x += measure(L.g, `${n} --- `, font).w;
        });
      },
    },
    gap(4),
    text(r.place, (z) => FONT.sans(z, 400), 25 * u, SOFT),
  );
  return out;
}

// Shrink until the column fits, then let the gaps take most of the spare room.
async function typeset(g, o, box, s) {
  const top = box.top + 40 * s, bottom = box.foot - 40 * s;
  const width = o.w - (box.inner + 80 * s) * 2;
  let L, list, need;
  for (let k = 1.15, i = 0; i < 40; i++, k *= 0.97) {
    L = { g, s, k, cx: o.w / 2, width, links: [] };
    list = items(L);
    need = list.reduce((a, it) => a + (it.gap ?? it.h), 0);
    if (need <= bottom - top) break;
  }
  const sectionSum = list.reduce((a, it) => a + (it.grow ? it.gap : 0), 0);
  const extra = Math.max(0, bottom - top - need), grow = sectionSum ? (extra * 0.9) / sectionSum : 0;
  let y = top + (extra - sectionSum * grow) / 2;
  for (const it of list) {
    if (it.gap !== undefined) { y += it.gap * (it.grow ? 1 + grow : 1); continue; }
    await it.draw(y);
    y += it.h;
  }
  return L;
}

export const invitation = {
  id: 'invitation',
  name: 'Shubh Vivah',
  blurb: 'Maroon and gold, paisley and Ganesh ji, on one page',
  async draw(g, o) {
    const s = o.w / 1080;
    const box = background(g, o.w, o.h, s);
    return typeset(g, o, box, s);
  },
};
