// The printed invitation: one page in the style of a traditional Indian wedding card.
// Cream paper framed by tall cusped side panels of orange and yellow flowers on dark green
// vines, sprays curling in from the corners, Ganesh ji at the top, then the wording from
// invite.card, the events (with directions links), compliments and RSVP (with call links).
import { invite, dateOf, part, endOf, measure, put, fitLines, directions, rng, tryLoad } from '../core.js';
import ganeshUrl from '../art/ganesh.svg?url';   // Ameya Narvankar, CC BY-SA 3.0 (art/CREDITS.md)

const PAPER = '#fdf1d0', CORAL = '#ef6a3e', GOLD = '#f2a516', TEAL = '#3d6a5b', DEEP = '#2f4f45';
const LINE = '#3f4c47', LEAF = ['#2f5a4b', '#3d6d5a'], PETAL = ['#f7a600', '#ffc531', '#f58f1c'], PETAL_EDGE = '#d9700a';
const serif = (size, w = 600) => `${w} ${size}px "Fraunces Variable", Georgia, serif`;
const italic = (size, w = 400) => `italic ${w} ${size}px "Fraunces Variable", Georgia, serif`;

// ── Flowers ──────────────────────────────────────────────────

function leaf(g, x, y, len, rot, i = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = LEAF[i % 2];
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(len * 0.38, -len * 0.45, 0, -len);
  g.quadraticCurveTo(-len * 0.38, -len * 0.45, 0, 0);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = len * 0.045;
  g.beginPath();
  g.moveTo(0, -len * 0.1);
  g.lineTo(0, -len * 0.85);
  g.stroke();
  g.restore();
}

// A fan-shaped carnation, the flower of Mughal borders: petals opening upward from a calyx.
function bloom(g, x, y, r, rot, i = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const n = 5;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k - (n - 1) / 2) * 0.42;
    g.save();
    g.rotate(a + Math.PI / 2);
    g.fillStyle = PETAL[(k + i) % PETAL.length];
    g.strokeStyle = PETAL_EDGE;
    g.lineWidth = r * 0.06;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-r * 0.5, -r * 0.35, -r * 0.42, -r * 1.05, 0, -r * 1.12);
    g.bezierCurveTo(r * 0.42, -r * 1.05, r * 0.5, -r * 0.35, 0, 0);
    g.fill();
    g.stroke();
    g.restore();
  }
  g.fillStyle = LEAF[0];
  g.beginPath();
  g.moveTo(-r * 0.28, 0);
  g.quadraticCurveTo(0, r * 0.62, r * 0.28, 0);
  g.closePath();
  g.fill();
  g.restore();
}

// A small round blossom, for scattering between the larger flowers.
function bud(g, x, y, r, i = 0) {
  g.fillStyle = PETAL[(i + 1) % PETAL.length];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = PETAL_EDGE;
  g.beginPath();
  g.arc(x, y, r * 0.35, 0, Math.PI * 2);
  g.fill();
}

// A flowering vine along a curve: a dark stem, leaves either side, flowers at the ends of
// short side shoots. pts: points along the stem, as a smooth path.
function vine(g, pts, s, seed, { flowers = 0.22, size = 1 } = {}) {
  const r = rng(seed);
  g.save();
  g.strokeStyle = LEAF[0];
  g.lineWidth = 3.2 * s * size;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  g.lineTo(...pts[pts.length - 1]);
  g.stroke();
  // Walk the stem and hang leaves and flowers off it, alternating sides.
  let side = 1;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    for (let t = 0.2; t < 1; t += 0.45) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      side = -side;
      const out = a + side * (Math.PI / 2 - 0.5);
      if (r() < flowers) {
        const sx = x + Math.cos(out) * 30 * s * size, sy = y + Math.sin(out) * 30 * s * size;
        g.strokeStyle = LEAF[0];
        g.lineWidth = 2 * s * size;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(out - side * 0.4) * 18 * s * size, y + Math.sin(out - side * 0.4) * 18 * s * size, sx, sy);
        g.stroke();
        bloom(g, sx, sy, 24 * s * size, out + Math.PI / 2, i);
      } else {
        leaf(g, x, y, (26 + r() * 12) * s * size, out + Math.PI / 2, i);
      }
      if (len < 40 * s) break;
    }
  }
  g.restore();
}

// ── The frame ────────────────────────────────────────────────

// A tall panel with a cusped arch at the top and bottom, outlined like the reference.
function panelPath(g, x, y, w, h) {
  const c = w * 0.5, cusp = w * 0.42;
  g.beginPath();
  g.moveTo(x, y + cusp);
  g.bezierCurveTo(x, y + cusp * 0.4, x + c * 0.55, y + cusp * 0.35, x + c, y);
  g.bezierCurveTo(x + c * 1.45, y + cusp * 0.35, x + w, y + cusp * 0.4, x + w, y + cusp);
  g.lineTo(x + w, y + h - cusp);
  g.bezierCurveTo(x + w, y + h - cusp * 0.4, x + c * 1.45, y + h - cusp * 0.35, x + c, y + h);
  g.bezierCurveTo(x + c * 0.55, y + h - cusp * 0.35, x, y + h - cusp * 0.4, x, y + h - cusp);
  g.closePath();
}

function sidePanels(g, w, h, s, side) {
  const pw = 150 * s, edge = 26 * s;
  const x = side < 0 ? edge : w - edge - pw;
  const top = 150 * s, bottom = h - 150 * s, gap = 40 * s;
  const ph = (bottom - top - gap) / 2;
  for (let k = 0; k < 2; k++) {
    const y = top + k * (ph + gap);
    g.save();
    panelPath(g, x, y, pw, ph);
    g.fillStyle = '#fff6dc';
    g.fill();
    g.clip();
    // A vine winding up the middle of the panel
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push([x + pw / 2 + Math.sin(t * Math.PI * 3 + k) * pw * 0.16, y + ph - 20 * s - t * (ph - 40 * s)]);
    }
    vine(g, pts, s, 3 + k + (side > 0 ? 10 : 0), { flowers: 0.5, size: 1.05 });
    g.restore();
    g.save();
    g.strokeStyle = LINE;
    g.lineWidth = 3 * s;
    panelPath(g, x, y, pw, ph);
    g.stroke();
    g.strokeStyle = PETAL[2];
    g.lineWidth = 1.2 * s;
    panelPath(g, x + 7 * s, y + 9 * s, pw - 14 * s, ph - 18 * s);
    g.stroke();
    g.restore();
  }
  // Small flowers along the outer edge, between the panel and the page edge
  for (let y = top - 40 * s; y < bottom + 40 * s; y += 46 * s) bud(g, side < 0 ? edge * 0.55 : w - edge * 0.55, y, 8 * s, Math.round(y));
  return { inner: side < 0 ? x + pw : x };
}

// Sprays that curl in from each corner along the top and bottom of the page.
function cornerSprays(g, w, h, s) {
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const ox = sx > 0 ? 0 : w, oy = sy > 0 ? 0 : h;
    const P = (x, y) => [ox + sx * x * s, oy + sy * y * s];
    vine(g, [P(70, 120), P(150, 70), P(250, 52), P(340, 70), P(410, 48)], s, 20 + sx + sy * 3, { flowers: 0.45, size: 0.9 });
    vine(g, [P(150, 70), P(200, 110), P(270, 120)], s, 30 + sx + sy * 5, { flowers: 0.7, size: 0.75 });
  }
}

function background(g, w, h, s) {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  const r = rng(5);
  g.save();
  for (let i = 0; i < (w * h) / 2400; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(170,120,40,.05)' : 'rgba(255,255,255,.35)';
    g.fillRect(r() * w, r() * h, (0.6 + r()) * s, (0.6 + r()) * s);
  }
  g.restore();
  const left = sidePanels(g, w, h, s, -1), right = sidePanels(g, w, h, s, 1);
  cornerSprays(g, w, h, s);
  return { left: left.inner, right: right.inner };
}

// ── Words ────────────────────────────────────────────────────

const clock = (d) => part(d, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s+/g, ' ').replace(':00', '').replace(/\s*([ap])\.?m\.?$/i, (_, x) => ` ${x.toLowerCase()}m`);
const timeOf = (e) => { const end = endOf(e); return end ? `${clock(dateOf(e))} to ${clock(end)}` : `${clock(dateOf(e))} onwards`; };
const longDate = (e) => { const d = dateOf(e); return `${part(d, { month: 'long' })} ${part(d, { day: 'numeric' })}, ${part(d, { year: 'numeric' })}`; };

// A red map pin, as in the reference.
function pin(g, x, y, size) {
  g.save();
  g.fillStyle = '#d4262c';
  g.beginPath();
  g.arc(x, y - size * 0.62, size * 0.36, Math.PI * 0.85, Math.PI * 0.15);
  g.lineTo(x, y);
  g.closePath();
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(x, y - size * 0.62, size * 0.13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.12)';
  g.beginPath();
  g.ellipse(x + size * 0.18, y, size * 0.26, size * 0.07, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// Every piece is { h, draw(y) } in a single centred column.
function builder(L) {
  const { g, cx, width, k, s } = L, u = s * k;
  const text = (str, font, fill, opts = {}) => {
    const size = Number(/([\d.]+)px/.exec(font)[1]);
    const f = fitLines(g, str, (z) => font.replace(/[\d.]+px/, `${z}px`), size, width, { maxLines: opts.lines ?? 1, min: 0.7 });
    const make = font.replace(/[\d.]+px/, `${f.size}px`), lead = f.size * 1.22;
    const w = Math.max(...f.lines.map((l) => measure(g, l, make).w));
    return {
      h: lead * f.lines.length, w,
      draw: (y) => f.lines.forEach((l, i) => put(g, l, cx, y + lead * (i + 0.8), make, fill)),
    };
  };
  const gap = (n) => ({ gap: n * u });
  const linked = (item, url) => ({
    ...item,
    draw: (y) => { item.draw(y); L.links.push({ x: cx - item.w / 2 - 10 * u, y: y - 6 * u, w: item.w + 20 * u, h: item.h + 12 * u, url }); },
  });
  // A venue line with a pin before it, linked to directions.
  const venue = (e, size) => {
    const str = [e.venue, e.area].filter(Boolean).join(', ');
    const t = text(str, serif(size * u, 600), TEAL, { lines: 2 });
    const pw = size * u * 1.35;
    return linked({
      h: t.h, w: t.w + pw,
      draw: (y) => {
        // Text shifted right by half the pin's width, so pin and text centre together.
        g.save();
        g.translate(pw / 2, 0);
        t.draw(y);
        g.restore();
        pin(g, cx + pw / 2 - t.w / 2 - pw * 0.6, y + size * u * 0.95, size * u * 0.95);
      },
    }, directions(e));
  };
  return { text, gap, linked, venue, u };
}

function ganesh(L) {
  const { g, cx, s, k } = L, h = 120 * s * k, w = h * (670 / 710);
  return { h, w, draw: async (y) => { const img = await tryLoad(ganeshUrl); if (img) g.drawImage(img, cx - w / 2, y, w, h); } };
}

function dots(L, width) {
  const { g, cx, s, k } = L, u = s * k;
  return {
    h: 8 * u,
    draw: (y) => {
      g.save();
      g.fillStyle = CORAL;
      for (let x = -width / 2; x <= width / 2; x += 7 * u) { g.beginPath(); g.arc(cx + x, y + 4 * u, 1.3 * u, 0, Math.PI * 2); g.fill(); }
      g.restore();
    },
  };
}

function items(L) {
  const { text, gap, venue, linked, u } = builder(L);
  const c = invite.card, events = invite.events;
  const out = [
    ganesh(L), gap(8),
    text(c.heading, serif(62 * u, 600), CORAL), gap(6),
    text(c.hosts, italic(38 * u), TEAL),
    text(c.request, italic(28 * u), TEAL, { lines: 2 }), gap(16),
    text(c.bride, serif(88 * u, 700), GOLD),
    text(c.brideFamily, italic(27 * u), TEAL, { lines: 2 }), gap(4),
    text('With', italic(30 * u), TEAL), gap(2),
    text(c.groom, serif(88 * u, 700), GOLD),
    text(c.groomFamily, italic(27 * u), TEAL, { lines: 2 }), gap(16),
    dots(L, 560 * u), gap(22),
  ];
  if (events.length === 1) {
    // One event: set exactly like the reference card.
    const e = events[0];
    out.push(
      text(longDate(e), serif(46 * u, 700), CORAL), gap(10),
      text(`Time: ${timeOf(e)}`, serif(36 * u, 600), DEEP), gap(14),
      // "Venue:" with the red pin after it, as on the reference card.
      (() => {
        const t = text('Venue:', serif(30 * u, 500), CORAL), ps = 40 * u;
        return { ...t, draw: (y) => { L.g.save(); L.g.translate(-ps / 2, 0); t.draw(y); L.g.restore(); pin(L.g, L.cx + t.w / 2 + ps * 0.1, y + t.h * 0.9, ps); } };
      })(), gap(6),
      linked(text(e.venue, serif(32 * u, 600), TEAL), directions(e)),
      ...(e.area ? [linked(text(e.area, serif(32 * u, 600), TEAL), directions(e))] : []),
    );
  } else {
    events.forEach((e, i) => {
      if (i) out.push(gap(20));
      out.push(
        text(e.title, serif(40 * u, 700), CORAL), gap(2),
        text(`${longDate(e)}  ·  ${timeOf(e)}`, serif(30 * u, 600), DEEP), gap(4),
        venue(e, 26),
      );
    });
  }
  const r = c.rsvp;
  const phones = r.phones.join(' --- ');
  const phoneLine = text(phones, serif(30 * u, 600), TEAL);
  out.push(
    gap(30),
    text('With Compliments From', italic(28 * u), TEAL), gap(2),
    text(c.compliments, serif(40 * u, 600), DEEP), gap(26),
    text('RSVP', serif(32 * u, 600), CORAL), gap(4),
    text(r.names, serif(30 * u, 600), TEAL),
    // Each number is its own call link.
    {
      ...phoneLine,
      draw: (y) => {
        phoneLine.draw(y);
        const font = serif(30 * u, 600), whole = measure(L.g, phones, font).w;
        let x = L.cx - whole / 2;
        r.phones.forEach((n, i) => {
          const w = measure(L.g, n, font).w;
          L.links.push({ x: x - 6 * u, y: y - 4 * u, w: w + 12 * u, h: phoneLine.h + 8 * u, url: `tel:+91${n}` });
          x += w + (i < r.phones.length - 1 ? measure(L.g, `${n} --- `, font).w - w : 0);
        });
      },
    },
    text(r.place, serif(30 * u, 600), TEAL),
  );
  return out;
}

// Lays the column out between top and bottom: shrink until it fits, then share the spare
// room among the gaps so the page reads evenly.
async function typeset(g, w, h, s, box) {
  const top = 120 * s, bottom = h - 120 * s, width = box.right - box.left - 60 * s;
  let L, list, need;
  for (let k = 1.1, i = 0; i < 40; i++, k *= 0.97) {
    L = { g, w, h, s, k, cx: w / 2, width, links: [] };
    list = items(L);
    need = list.reduce((a, it) => a + (it.gap ?? it.h), 0);
    if (need <= bottom - top) break;
  }
  // Gaps take most of any spare room; the rest is split above and below.
  const gapSum = list.reduce((a, it) => a + (it.gap ?? 0), 0);
  const extra = Math.max(0, bottom - top - need), grow = gapSum ? (extra * 0.8) / gapSum : 0;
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
  name: 'Wedding invitation',
  blurb: 'Cream card, floral borders, Ganesh ji, RSVP',
  async draw(g, o) {
    const s = o.w / 1080;
    const b = background(g, o.w, o.h, s);
    const L = await typeset(g, o.w, o.h, s, { left: b.left, right: b.right });
    // The Ganesh icon's licence asks for a credit; it sits small at the foot of the page.
    put(g, 'Ganesha icon by Ameya Narvankar, CC BY-SA 3.0', o.w / 2, o.h - 26 * s, `400 ${11 * s}px "Jost Variable", sans-serif`, 'rgba(63,76,71,.45)');
    return L;
  },
};
