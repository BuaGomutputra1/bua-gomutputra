// Studio: the loom page. Art is woven onto a cloth as you scroll; the loom sits at the bottom of the screen.
if (matchMedia('(hover: none)').matches) document.querySelector('.hear').textContent = 'Tap to hear the loom';
(() => {
const P = [
  ['a04', 'Watercolour and ink still life'], ['a14', 'Bauhaus poster: the Wassily chair'], ['a11', 'Childhood memory, collage and oil'],
  ['a10', 'Waterfall in mixed media'], ['make-lamp', 'A lamp I turned and laser-cut, with a painted coral reef shade'], ['a03', 'Charcoal still life of glass jars'],
  ['a05', 'Dolphin in mixed media'], ['a12', 'Snowy rooftops and a lake'], ['a01', 'Graphite study of fruit and leaves'],
  ['a15', 'Hands in oil, two studies'], ['make-fabric', 'Folding a fabric pattern in the studio'], ['a08', 'Two landscapes in acrylic'],
  ['a06', 'Crumpled paper, falling'], ['a09', 'Laser-cut lamp, lit up'], ['a13', 'Graphite figure on a train'],
  ['hero-painting', 'At the easel'], ['a02', 'Teaching kids to draw'], ['make-lathe', 'Turning wood on a lathe'],
  ['a07', 'Making a model in the studio'], ['make-wiring', 'Wiring a circuit into a wooden prototype'], ['a16', 'Me at 11, dreaming of being an illustrator'],
].map(([f, cap]) => ({ src: `images/${/^a\d/.test(f) ? 'archive' : 'about'}/${f}.jpg`, cap }));
const PALETTE = ['oklch(70% 0.14 215)', 'oklch(78% 0.11 30)', 'oklch(86% 0.07 210)', 'oklch(58% 0.13 220)', 'oklch(86% 0.07 32)'];

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const quilt = document.querySelector('.quilt'), sheet = document.querySelector('.cloth');
const bar = document.querySelector('.loombar'), bcv = bar.querySelector('canvas'), bx = bcv.getContext('2d');
const $meter = document.querySelector('.meter b');


const E = 60;
let pre = 0;   // how far the page scrolls normally before the cloth reaches the loom
let W = 0, H = 0, dpr = 1, mobile = false, T = 7, D = 300, fell = 0, pats = null, dirty = true;

// ---------- patches ----------
P.forEach((p, i) => {
  const b = document.createElement('button');
  b.className = 'patch'; b.type = 'button'; b.setAttribute('aria-label', `${p.cap}. Open larger`);
  const img = new Image(); img.alt = ''; img.decoding = 'async'; img.src = p.src;
  const cv = document.createElement('canvas');
  b.append(img, cv); quilt.append(b);
  Object.assign(p, { el: b, img, cv, x: cv.getContext('2d'), r: 1, i });
  img.onload = () => { p.r = img.naturalWidth / img.naturalHeight; p.ok = true; p.small = null; layout(); };
  b.addEventListener('click', () => openView(i));
});

// justified rows, like patches pieced into a quilt
function layout() {
  const w = quilt.clientWidth, gap = mobile ? 8 : 14;
  const target = mobile ? 150 : clamp(W * 0.19, 210, 300);
  let row = [], y = 0;
  const place = (items, h) => { let x = 0; items.forEach(p => { const pw = p.r * h; Object.assign(p, { px: x, py: y, w: pw, h }); x += pw + gap; }); y += h + gap; };
  P.forEach(p => {
    row.push(p);
    const sum = row.reduce((a, q) => a + q.r, 0);
    if (sum * target + gap * (row.length - 1) >= w) { place(row, (w - gap * (row.length - 1)) / sum); row = []; }
  });
  if (row.length) place(row, target);
  quilt.style.height = `${y - gap}px`;
  P.forEach(p => {
    const s = p.el.style; s.left = `${p.px}px`; s.top = `${p.py}px`; s.width = `${p.w}px`; s.height = `${p.h}px`;
    p.cv.width = Math.ceil(p.w * dpr); p.cv.height = Math.ceil(p.h * dpr);
    p.cv.style.width = `${p.w}px`; p.cv.style.height = `${p.h}px`; p.small = null; p.drawn = null;
  });
  measurePre(); dirty = true;
}
function measurePre() { pre = Math.max(0, sheet.offsetTop + (mobile ? 90 : 130) - (innerHeight - bar.offsetHeight)); }

// ---------- realistic plain-weave texture, built once per thread size ----------
function makePatterns() {
  const u = Math.round(T * dpr), n = 2 * u;
  const shade = document.createElement('canvas'); shade.width = shade.height = n;
  const g = shade.getContext('2d');
  g.fillStyle = 'rgb(96 90 84)'; g.fillRect(0, 0, n, n);
  const pill = (x, y, horiz) => {
    const [X, Y, w, h] = horiz ? [x - u * .06, y + u * .2, u * 1.12, u * .6] : [x + u * .2, y - u * .06, u * .6, u * 1.12];
    g.save();
    g.shadowColor = 'rgb(0 0 0 / .3)'; g.shadowBlur = u * .16;
    const gr = horiz ? g.createLinearGradient(0, Y, 0, Y + h) : g.createLinearGradient(X, 0, X + w, 0);
    gr.addColorStop(0, 'rgb(170 166 160)'); gr.addColorStop(.32, 'rgb(250 249 247)'); gr.addColorStop(.55, 'rgb(255 255 255)'); gr.addColorStop(1, 'rgb(158 152 146)');
    g.fillStyle = gr; g.beginPath(); g.roundRect(X, Y, w, h, Math.min(w, h) * .5); g.fill();
    g.shadowColor = 'transparent'; g.clip();
    // ends dive under the crossing threads
    const eg = horiz ? g.createLinearGradient(X, 0, X + w, 0) : g.createLinearGradient(0, Y, 0, Y + h);
    eg.addColorStop(0, 'rgb(0 0 0 / .22)'); eg.addColorStop(.18, 'rgb(0 0 0 / 0)'); eg.addColorStop(.82, 'rgb(0 0 0 / 0)'); eg.addColorStop(1, 'rgb(0 0 0 / .22)');
    g.fillStyle = eg; g.fillRect(X, Y, w, h);
    // twist of the ply
    g.strokeStyle = 'rgb(0 0 0 / .09)'; g.lineWidth = Math.max(1, u * .07);
    for (let k = -u; k < u * 2; k += Math.max(2, u * .26)) {
      g.beginPath();
      if (horiz) { g.moveTo(X + k, Y + h); g.lineTo(X + k + h * .7, Y); } else { g.moveTo(X, Y + k); g.lineTo(X + w, Y + k + w * .7); }
      g.stroke();
    }
    g.restore();
  };
  pill(0, 0, true); pill(u, u, true); pill(u, 0, false); pill(0, u, false);
  const sheen = document.createElement('canvas'); sheen.width = sheen.height = n;
  const s = sheen.getContext('2d');
  s.fillStyle = '#000'; s.fillRect(0, 0, n, n);
  s.strokeStyle = 'rgb(255 255 255 / .55)'; s.lineCap = 'round'; s.lineWidth = Math.max(1, u * .1);
  const line = (x0, y0, x1, y1) => { s.beginPath(); s.moveTo(x0, y0); s.lineTo(x1, y1); s.stroke(); };
  line(u * .25, u * .4, u * .75, u * .4); line(u * 1.25, u * 1.4, u * 1.75, u * 1.4);
  line(u * 1.4, u * .25, u * 1.4, u * .75); line(u * .4, u * 1.25, u * .4, u * 1.75);
  const m = new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0]);
  const a = quilt.ownerDocument.createElement('canvas').getContext('2d');
  const ps = a.createPattern(shade, 'repeat'), pz = a.createPattern(sheen, 'repeat');
  ps.setTransform(m); pz.setTransform(m);
  return { ps, pz, shade };
}

// the piece at thread resolution, each thread a slightly different shade like real yarn
function small(p) {
  if (p.small) return p.small;
  const cols = Math.ceil(p.w / T), rows = Math.ceil(p.h / T);
  const c = document.createElement('canvas'); c.width = cols; c.height = rows;
  const g = c.getContext('2d', { willReadFrequently: true });
  const ir = p.r, br = cols / rows; let sw = p.img.naturalWidth, sh = p.img.naturalHeight, sx = 0, sy = 0;
  if (ir > br) { sw = sh * br; sx = (p.img.naturalWidth - sw) / 2; } else { sh = sw / br; sy = (p.img.naturalHeight - sh) / 2; }
  g.drawImage(p.img, sx, sy, sw, sh, 0, 0, cols, rows);
  const d = g.getImageData(0, 0, cols, rows);
  for (let k = 0; k < d.data.length; k += 4) {
    const j = (Math.random() - .5) * 16, r = d.data[k], gg = d.data[k + 1], b = d.data[k + 2], l = (r + gg + b) / 3;
    d.data[k] = l + (r - l) * 1.25 + j; d.data[k + 1] = l + (gg - l) * 1.25 + j; d.data[k + 2] = l + (b - l) * 1.25 + j;
  }
  g.putImageData(d, 0, 0);
  p.sd = d.data; p.sc = cols; p.sr = rows;
  return (p.small = c);
}

function drawPatch(p, top) {
  const y1 = fell - top, y0 = Math.min(H * .46, fell - 120) - top;   // woven at the loom, clean by mid-screen
  const show = !reduce && p.ok && y1 > 0 && y0 < p.h;
  p.cv.style.display = show ? 'block' : 'none';
  if (!show) return;
  const key = Math.round(y1);
  if (p.drawn === key) return; p.drawn = key;
  const x = p.x, s = small(p);
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  x.clearRect(0, 0, p.w, p.h);
  const top0 = Math.max(0, y0), bot = Math.min(p.h, y1 + 2);
  x.save(); x.beginPath(); x.rect(0, top0, p.w, bot - top0); x.clip();
  x.imageSmoothingEnabled = false;
  x.drawImage(s, 0, 0, s.width * T, s.height * T);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = pats.ps; x.fillRect(0, 0, p.w, p.h);
  x.globalCompositeOperation = 'screen'; x.globalAlpha = .28; x.fillStyle = pats.pz; x.fillRect(0, 0, p.w, p.h);
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in';
  const gr = x.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, 'rgb(0 0 0 / 0)'); gr.addColorStop(1, 'rgb(0 0 0 / 1)');
  x.fillStyle = gr; x.fillRect(0, 0, p.w, p.h);
  x.restore();
}

// ---------- the loom, drawn like an ink study: seen from behind, warp running away into the cloth ----------
// loom drawing tones follow day/night: dark ink on paper by day, light ink on charcoal at night
let INK, PAPER, SHADE, INKL, CLOTH, NIGHT;
function setTone() {
  const n = NIGHT = document.documentElement.dataset.mode === 'night';
  INKL = n ? '89% 0.015 220' : '21% 0.01 270';
  INK = `oklch(${INKL})`; PAPER = n ? 'oklch(18% 0.022 278)' : 'oklch(99% 0.002 220)';
  SHADE = n ? 'oklch(25% 0.026 278)' : 'oklch(93% 0.008 225)'; CLOTH = n ? 'oklch(22% 0.024 278)' : 'oklch(98.5% 0.003 225)';
}
setTone();
const inkA = a => `oklch(${INKL} / ${a})`;
// slanted parallel strokes inside whatever path is clipped
function hatch(g, x0, y0, x1, y1, gap, slope, a, wv = .7) {
  g.strokeStyle = inkA(a); g.lineWidth = wv; g.beginPath();
  const hgt = y1 - y0;
  for (let x = x0 - hgt * Math.abs(slope) - 4; x < x1 + 4; x += gap) { g.moveTo(x, y1); g.lineTo(x + hgt * slope, y0); }
  g.stroke();
}
// a turned wooden beam lying across the loom: outline, end grain, shading under the curve
function beam(g, xl, xr, yc, th, opts = {}) {
  const r = th / 2, e = r * .42;
  g.save();
  g.beginPath(); g.moveTo(xl, yc - r); g.lineTo(xr, yc - r); g.ellipse(xr, yc, e, r, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(xl, yc + r); g.ellipse(xl, yc, e, r, 0, Math.PI / 2, Math.PI * 1.5); g.closePath();
  g.fillStyle = opts.fill || PAPER; g.fill();
  g.save(); g.clip();
  if (opts.band) opts.band();
  g.fillStyle = 'oklch(60% 0.01 223 / .12)'; g.fillRect(xl - e, yc + r * .15, xr - xl + 2 * e, r);
  hatch(g, xl - e, yc + r * .2, xr + e, yc + r, 2.4, .9, .42);
  hatch(g, xl - e, yc + r * .55, xr + e, yc + r, 2.4, -.9, .3);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  g.lineWidth = 1.1; g.beginPath(); g.ellipse(xl, yc, e, r, 0, 0, Math.PI * 2); g.fillStyle = SHADE; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(xl, yc, e * .45, r * .45, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = inkA(.35); g.beginPath(); g.moveTo(xl + 4, yc - r * .45); g.lineTo(xr - 4, yc - r * .45); g.stroke();
  g.restore();
}
// a square post leaning with the perspective
function post(g, xt0, xt1, yt, xb0, xb1, yb) {
  g.save();
  g.beginPath(); g.moveTo(xt0, yt); g.lineTo(xt1, yt); g.lineTo(xb1, yb); g.lineTo(xb0, yb); g.closePath();
  g.fillStyle = PAPER; g.fill(); g.save(); g.clip();
  const side = (xt1 - xt0) * .38;
  g.fillStyle = 'oklch(60% 0.01 223 / .1)'; g.fillRect(Math.min(xt0, xb0) - 10, yt, side + 12 + Math.abs(xb0 - xt0), yb - yt);
  hatch(g, Math.min(xt0, xb0) - 4, yt, Math.min(xt0, xb0) + side + Math.abs(xb0 - xt0), yb, 2.6, .35, .4);
  g.strokeStyle = inkA(.22); g.lineWidth = .6;
  for (let k = 1; k < 4; k++) { const f = k / 4; g.beginPath(); g.moveTo(xt0 + (xt1 - xt0) * f, yt + 3); g.lineTo(xb0 + (xb1 - xb0) * f, yb); g.stroke(); }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  g.lineWidth = 1; g.beginPath(); g.moveTo(xt0 + (xt1 - xt0) * .38, yt); g.lineTo(xb0 + (xb1 - xb0) * .38, yb); g.stroke();
  // chamfered cap
  g.beginPath(); g.moveTo(xt0, yt); g.lineTo(xt0 + 3, yt - 5); g.lineTo(xt1 - 3, yt - 5); g.lineTo(xt1, yt); g.fillStyle = SHADE; g.fill(); g.stroke();
  g.restore();
}
function inkSpool(g, cx, base, w, col, turn) {
  const th = w * 1.25, fl = 4;
  g.save(); g.lineWidth = .9; g.strokeStyle = INK;
  g.fillStyle = PAPER; g.beginPath(); g.roundRect(cx - w / 2 - 4, base - fl, w + 8, fl, 1); g.fill(); g.stroke();
  g.fillStyle = col; g.beginPath(); g.rect(cx - w / 2, base - fl - th, w, th); g.fill();
  g.save(); g.clip();
  g.strokeStyle = 'rgb(0 0 0 / .25)'; g.lineWidth = .6;
  for (let y = base - fl - th - 4 + (turn % 3); y < base; y += 2.4) { g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx + w / 2, y + 1.6); g.stroke(); }
  hatch(g, cx + w * .15, base - fl - th, cx + w / 2, base - fl, 2, .4, .35);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = .9; g.strokeRect(cx - w / 2, base - fl - th, w, th);
  g.fillStyle = PAPER; g.beginPath(); g.roundRect(cx - w / 2 - 4, base - fl - th - fl, w + 8, fl, 1); g.fill(); g.stroke();
  g.restore();
}
function inkGear(g, cx, cy, R, turn) {
  g.save(); g.translate(cx, cy); g.rotate(turn);
  const teeth = 16; g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, a1 = ((i + .6) / teeth) * Math.PI * 2, a2 = ((i + 1) / teeth) * Math.PI * 2;
    g.lineTo(Math.cos(a0) * R * .8, Math.sin(a0) * R * .8); g.lineTo(Math.cos(a1) * R, Math.sin(a1) * R); g.lineTo(Math.cos(a2) * R * .8, Math.sin(a2) * R * .8);
  }
  g.closePath(); g.fillStyle = PAPER; g.fill(); g.save(); g.clip(); hatch(g, -R, 0, R, R, 2.2, .6, .4); g.restore();
  g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
  g.beginPath(); g.arc(0, 0, R * .55, 0, 7); g.stroke();
  g.beginPath(); g.arc(0, 0, R * .2, 0, 7); g.fillStyle = INK; g.fill();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * R * .22, Math.sin(a) * R * .22); g.lineTo(Math.cos(a) * R * .55, Math.sin(a) * R * .55); g.stroke(); }
  g.restore();
}
function drawLoom() {
  const w = bcv.clientWidth, h = bcv.clientHeight, g = bx;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const sr = sheet.getBoundingClientRect(), L = sr.left, R = sr.right, cx = (L + R) / 2, W0 = R - L;
  const y = LS.d, k = LS.n, f = LS.frac, ltr = LS.ltr;
  const col = PALETTE[((k % PALETTE.length) + PALETTE.length) % PALETTE.length];
  const f0 = E, beamY = h - (mobile ? 28 : 46);
  const spread = mobile ? .03 : .1;                       // nearer things (lower) are wider
  const sc = yy => 1 + spread * clamp((yy - f0) / (beamY - f0));
  const X = (u, yy) => cx + (u - .5) * W0 * sc(yy);
  const bt = (performance.now() - LS.beatAt) / 220, beat = bt < 1 ? Math.sin(bt * Math.PI) : 0;
  const beaterY = f0 + (mobile ? 26 : 42) - beat * (mobile ? 4 : 7);
  const shaftY = f0 + (mobile ? 66 : 108), shaftGap = mobile ? 14 : 22;
  const rh = mobile ? 16 : 26;
  const n = Math.max(8, Math.round(W0 / (T * 2)));
  const pw = mobile ? .03 : .026, gu = mobile ? .02 : .018;

  // shadow of the loom on the table
  g.fillStyle = 'oklch(60% 0.01 223 / .07)';
  g.beginPath(); g.moveTo(X(-.08, beamY), h); g.lineTo(X(1.08, beamY), h); g.lineTo(X(1.04, f0 + 30), f0 + 30); g.lineTo(X(-.04, f0 + 30), f0 + 30); g.fill();

  // warp: coloured by the art it's about to become, fanning out toward you
  const qr = quilt.getBoundingClientRect(), fy = fell - 4;
  const live = P.filter(p => p.ok && qr.top + p.py < fy && qr.top + p.py + p.h > fy);
  live.forEach(p => small(p));
  const warpCol = (x, up) => {
    for (const p of live) {
      const lx = x - qr.left - p.px; if (lx < 0 || lx >= p.w) continue;
      const c = Math.min(p.sc - 1, Math.floor(lx / T)), r = Math.min(p.sr - 1, Math.floor((fy - qr.top - p.py) / T)), i = (r * p.sc + c) * 4, m = up ? 1 : .8;
      return `rgb(${p.sd[i] * m} ${p.sd[i + 1] * m} ${p.sd[i + 2] * m})`;
    }
    return NIGHT ? (up ? 'oklch(52% 0.015 225)' : 'oklch(40% 0.015 225)') : (up ? 'oklch(82% 0.01 223)' : 'oklch(70% 0.01 223)');
  };
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, up = (i + k) % 2 === 0, x0 = X(u, f0);
    const ey = shaftY + (up ? -7 : 7) + (i % 2 ? shaftGap : 0);
    g.strokeStyle = warpCol(x0, up); g.lineWidth = (mobile ? 1.3 : 2);
    g.beginPath(); g.moveTo(X(u, beamY), beamY); g.lineTo(X(u, ey), ey); g.lineTo(x0, f0); g.stroke();
  }

  // the cloth's leading edge rolls over the front beam (farthest away)
  beam(g, X(-.03, f0), X(1.03, f0), f0 + 4, mobile ? 14 : 24);

  // beater: top bar, reed, shuttle race
  { const xl = X(-.025, beaterY), xr = X(1.025, beaterY);
    g.strokeStyle = inkA(.55); g.lineWidth = .6; g.beginPath();
    for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2); g.moveTo(X(u, beaterY), beaterY + 4); g.lineTo(X(u, beaterY + rh), beaterY + rh); }
    g.stroke();
    beam(g, xl, xr, beaterY, mobile ? 10 : 16);
    const ry = beaterY + rh + (mobile ? 4 : 6);
    g.save(); g.beginPath(); g.rect(X(-.04, ry), ry - (mobile ? 4 : 6), X(1.04, ry) - X(-.04, ry), mobile ? 8 : 12);
    g.fillStyle = PAPER; g.fill(); g.clip(); hatch(g, X(-.04, ry), ry, X(1.04, ry), ry + 6, 2.4, .8, .45); g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.1; g.strokeRect(X(-.04, ry), ry - (mobile ? 4 : 6), X(1.04, ry) - X(-.04, ry), mobile ? 8 : 12);
    // shuttle on the race, trailing the weft
    const sx = LS.sx, sy = ry - (mobile ? 6 : 9);
    g.strokeStyle = col; g.lineWidth = mobile ? 1.4 : 1.8; g.beginPath(); g.moveTo(ltr ? L : R, sy + 2); g.lineTo(sx, sy + 2); g.stroke();
    const SL = mobile ? 50 : 80, SH = mobile ? 11 : 16;
    g.save(); g.translate(sx, sy); if (!ltr) g.scale(-1, 1);
    g.beginPath(); g.moveTo(-SL * .5, 0); g.bezierCurveTo(-SL * .25, -SH * .62, SL * .25, -SH * .62, SL * .5, 0); g.bezierCurveTo(SL * .25, SH * .62, -SL * .25, SH * .62, -SL * .5, 0);
    g.fillStyle = PAPER; g.fill(); g.save(); g.clip(); hatch(g, -SL * .5, 0, SL * .5, SH * .6, 2, .9, .5); g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke();
    g.beginPath(); g.ellipse(0, 0, SL * .22, SH * .2, 0, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = .8; g.stroke();
    g.strokeStyle = 'rgb(0 0 0 / .3)'; g.lineWidth = .5;
    for (let t = -SL * .18; t < SL * .18; t += 2) { g.beginPath(); g.moveTo(t, -SH * .16); g.lineTo(t + 1, SH * .16); g.stroke(); }
    g.restore(); }

  // heddle frames, the lifted one raised
  for (const s of [0, 1]) {
    const lifted = (s + k) % 2 === 0, yy = shaftY + s * shaftGap + (lifted ? -6 : 0), fh = mobile ? 10 : 14;
    g.strokeStyle = inkA(.6); g.lineWidth = .7; g.beginPath();
    for (let i = s; i < n; i += 2) { const u = (i + .5) / n, xx = X(u, yy); g.moveTo(xx, yy - fh / 2); g.lineTo(xx, yy + fh / 2); }
    g.stroke();
    g.fillStyle = INK;
    for (let i = s; i < n; i += 2) { const u = (i + .5) / n; g.fillRect(X(u, yy) - 1, yy - 1.5, 2, 3); }
    beam(g, X(-.02, yy), X(1.02, yy), yy - fh / 2, mobile ? 5 : 8);
    beam(g, X(-.02, yy), X(1.02, yy), yy + fh / 2, mobile ? 5 : 8);
  }

  // back beam, nearest to you, wound with the warp
  beam(g, X(-gu - pw * .5, beamY), X(1 + gu + pw * .5, beamY), beamY, mobile ? 20 : 36, { band: () => {
    const xl = X(0, beamY), xr = X(1, beamY), r = mobile ? 10 : 18;
    g.fillStyle = NIGHT ? 'oklch(34% 0.035 210)' : 'oklch(92% 0.02 213)'; g.fillRect(xl, beamY - r, xr - xl, r * 2);
    g.strokeStyle = inkA(.25); g.lineWidth = .5; g.beginPath();
    for (let x = xl; x < xr; x += 2) { g.moveTo(x, beamY - r); g.lineTo(x + 1.2, beamY + r); }
    g.stroke();
  } });

  // uprights, leaning with the perspective, spools on top
  const top = f0 - (mobile ? 18 : 30);
  for (const side of [0, 1]) {
    const u0 = side ? 1 + gu : -gu - pw, u1 = u0 + pw;
    post(g, X(u0, top), X(u1, top), top, X(u0, h) , X(u1, h), h + 4);
    if (!mobile) inkSpool(g, (X(u0, top) + X(u1, top)) / 2, top - 5, Math.max(10, X(u1, top) - X(u0, top) - 4), PALETTE[side], side ? -y * .2 : y * .2);
  }
  inkGear(g, X(1 + gu + pw / 2, beamY), beamY, mobile ? 10 : 17, LS.n * (Math.PI * 2 / 16) + f * .1);

  // the newest strip, still bare warp where the shuttle hasn't passed
  if (LS.band > .5) {
    g.lineWidth = mobile ? 1.1 : 1.4;
    for (let i = 0; i < n; i++) {
      const x = X((i + .5) / n, f0); if (ltr ? x < LS.sx : x > LS.sx) continue;
      g.strokeStyle = warpCol(x, true); g.beginPath(); g.moveTo(x, f0 - LS.band); g.lineTo(x, f0 - 4); g.stroke();
    }
  }
  $meter.textContent = `${(LS.d * 0.0026).toFixed(2)} m`;
}

function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight; mobile = W < 760;
  T = mobile ? 5 : 7; D = H * .32;
  bcv.width = bcv.clientWidth * dpr; bcv.height = bcv.clientHeight * dpr;
  pats = makePatterns();
  // the sheet itself is plain woven cotton, same threads as the art
  { const u = Math.round(T * dpr), c = document.createElement('canvas'); c.width = c.height = 2 * u;
    const g = c.getContext('2d'); g.fillStyle = CLOTH; g.fillRect(0, 0, 2 * u, 2 * u);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = .2; g.drawImage(pats.shade, 0, 0);
    sheet.style.backgroundImage = `url(${c.toDataURL()})`; sheet.style.backgroundSize = `${2 * T}px ${2 * T}px`; }
  layout();
}
addEventListener('modechange', () => { setTone(); resize(); });
// ---------- the heavy part: the cloth advances one beat at a time ----------
const world = document.querySelector('.world');
const foot = world.querySelector('footer');
const STEP = () => (mobile ? 34 : 48);
const RES = .42;   // first stretch: the cloth moves less than you scroll, it takes effort to weave
let goal = 0, lastScroll = 0;                     // where the cloth is heading, before snapping to a notch
const maxCloth = () => Math.max(0, world.offsetHeight - innerHeight);
const LS = { d: 0, v: 0, n: 0, frac: 0, band: 0, ltr: true, sx: 0, beatAt: -1e4 };
let lastDrawn = null, actx = null, lastThock = 0;
// soft wooden knock on each beat; browsers only allow sound after a first click or key press
const $hint = document.querySelector('.hear');
['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, () => {
  actx = actx || new AudioContext();
  if (actx.state !== 'running') actx.resume().then(() => { $hint.classList.add('off'); lastThock = 0; thock(); });
  else $hint.classList.add('off');
}, { passive: true }));
function thock() {
  if (!actx || actx.state !== 'running') return;
  const now = performance.now(); if (now - lastThock < 70) return; lastThock = now;
  const t = actx.currentTime, out = actx.createGain(); out.gain.value = .55; out.connect(actx.destination);
  // a soft, rounded wooden "tuk": low and warm, eased in so it never clicks, a little different every beat
  const f0 = 230 + Math.random() * 50;
  const o = actx.createOscillator(), og = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .62, t + .14);
  og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.22, t + .012); og.gain.exponentialRampToValueAtTime(.0001, t + .2);
  o.connect(og).connect(out); o.start(t); o.stop(t + .22);
  // a breath of thread brushing through the warp
  const nb = actx.createBuffer(1, Math.floor(actx.sampleRate * .09), actx.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) { const k = i / nd.length; nd[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k) * (1 - k); }
  const ns = actx.createBufferSource(); ns.buffer = nb;
  const lp = actx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 700 + Math.random() * 200; lp.Q.value = .6;
  const ng = actx.createGain(); ng.gain.value = .07;
  ns.connect(lp).connect(ng).connect(out); ns.start(t);
}
function sizeBody() {
  const travel = maxCloth();
  measurePre();
  document.body.style.height = `${(reduce ? travel : pre + (travel - pre) / RES) + innerHeight}px`;
}
function tick() {
  const st = STEP(), y = scrollY;
  if (reduce) { LS.d = y; LS.v = 0; }
  else if (y < pre) { LS.d = goal = lastScroll = y; LS.t = 0; }
  else {
    // pull toward the nearest notch; heavy spring, a little overshoot, capped speed
    // going down: slow and heavy the whole way, paced so the last row lands exactly at the bottom
    // going back up: normal speed; once the cloth is home, the scrollbar catches up
    const dy = y - lastScroll; lastScroll = y;
    const maxY = Math.max(1, document.documentElement.scrollHeight - innerHeight), MD = maxCloth();
    if (dy > 0) goal += dy * clamp((MD - goal) / Math.max(1, maxY - (y - dy)), 0, 1);
    else if (dy < 0) goal += dy;
    goal = clamp(goal, pre, MD);
    if (goal === pre && y > pre + 2 && dy < 0) { scrollTo({ top: pre, behavior: 'instant' }); lastScroll = pre; }
    const up = dy < 0 || LS.goingUp && dy === 0; LS.goingUp = up;
    const target = pre + Math.round((goal - pre) / st) * st, now = performance.now();
    const steps = Math.min(30, Math.max(1, Math.round((now - (LS.t || now - 16.7)) / 16.7))); LS.t = now;
    const pull = up ? .2 : .05, cap = st * (up ? .7 : .12);
    for (let i = 0; i < steps; i++) {
      LS.d += clamp((target - LS.d) * pull, -cap, cap);
    }
    if (Math.abs(target - LS.d) < .05) LS.d = target;
  }
  const wd = Math.max(0, LS.d - pre), n = Math.floor(wd / st + 1e-6);
  if (n !== LS.n) { LS.beatAt = performance.now(); if (Math.abs(n - LS.n) === 1) { thock(); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(8); } LS.n = n; }
  LS.band = wd - n * st; LS.frac = LS.band / st; LS.ltr = n % 2 === 0;
  const sr = sheet.getBoundingClientRect();
  LS.sx = LS.ltr ? sr.left + LS.frac * sr.width : sr.right - LS.frac * sr.width;
  const key = `${LS.d.toFixed(2)}|${W}|${H}`;
  const beating = performance.now() - LS.beatAt < 260;
  if (key !== lastDrawn || dirty || beating) {
    lastDrawn = key; dirty = false;
    world.style.transform = `translate3d(0, ${-LS.d}px, 0)`;
    // once the footer arrives, the loom stops being pinned and rides up just above it
    const lift = Math.max(0, innerHeight - foot.getBoundingClientRect().top);
    const sink = Math.max(0, pre - LS.d);   // the loom rides in with the cloth, then stays put
    bar.style.transform = lift || sink ? `translate3d(0, ${sink - lift}px, 0)` : '';
    $hint.style.visibility = sink > 60 ? 'hidden' : '';
    $hint.style.marginBottom = `${lift}px`;
    fell = bar.getBoundingClientRect().top + E + 2;
    const s2 = sheet.getBoundingClientRect(), cut = fell - s2.top, cutB = cut - LS.band, xs = LS.sx - s2.left;
    // woven up to the fell where the shuttle has passed; the rest of the newest strip is still bare warp
    sheet.style.clipPath = LS.ltr
      ? `polygon(-80px -80px, calc(100% + 80px) -80px, calc(100% + 80px) ${cutB}px, ${xs}px ${cutB}px, ${xs}px ${cut}px, -80px ${cut}px)`
      : `polygon(-80px -80px, calc(100% + 80px) -80px, calc(100% + 80px) ${cut}px, ${xs}px ${cut}px, ${xs}px ${cutB}px, -80px ${cutB}px)`;
    const qt = quilt.getBoundingClientRect().top;
    P.forEach(p => drawPatch(p, qt + p.py));
    drawLoom();
  }
  requestAnimationFrame(tick);
}



addEventListener('resize', () => { resize(); sizeBody(); dirty = true; });
resize(); sizeBody(); tick();
new ResizeObserver(sizeBody).observe(world);

// ---------- landing page graphics: swirls follow the mouse, flowers drift and scatter ----------
(() => {
  const art = document.querySelector('.top-art'), swL = art.querySelector('.swl'), swR = art.querySelector('.swr'), field = art.querySelector('.fl-field');
  const shape = '<svg viewBox="0 0 303 303"><g filter="url(#fgrain)"><g style="fill:var(--flower-c,#C4F4FF)"><path transform="translate(102 0)" d="M49.2819 0L71.8746 22.7288C78.1692 29.0348 86.9605 36.9919 91.4305 44.3803C96.0707 51.9994 98.512 60.7589 98.4737 69.683C98.478 87.3768 91.3284 97.4005 79.56 109.22C69.9777 97.0646 60.0041 86.0884 49.4222 74.8432C45.5561 78.9626 40.1844 85.3597 36.2592 88.9828C11.8177 111.553 43.1403 124.037 63.8191 123.81C88.9084 123.536 106.508 102.341 131.346 102.373C151.225 102.456 160.957 111.521 174.192 124.782L190.354 141L201 151.682L177.191 175.539C171.632 181.104 164.661 188.65 158.273 192.856C152.446 196.706 145.862 199.269 138.968 200.377C126.004 202.47 112.743 199.24 102.191 191.419C109.009 173.606 112.76 156.073 97.789 139.858C88.6575 129.964 74.6094 130.805 62.1519 131.075C31.2435 131.748 -0.111982 100.387 0.000300667 69.6102C-0.00650436 60.8963 2.3225 52.3404 6.74492 44.8345C11.3664 36.9757 20.5783 28.6985 27.2204 22.0703L49.2819 0Z"/><path transform="translate(0 102)" d="M67.2974 0.101176C68.2577 0.0300902 69.2205 -0.00353713 70.1834 0.000293855C89.1224 0.147574 98.9765 8.57063 111.221 21.0328C104.972 30.205 85.3796 58.3155 96.8193 69.4194C104.613 76.9843 112.249 70.7258 120.625 68.1062C125.987 66.3865 131.573 65.4662 137.203 65.3743C154.114 65.0584 169.255 71.6707 181.276 83.4531C193.944 95.8829 201.057 112.902 200.997 130.651C201.095 139.406 198.86 148.03 194.518 155.637C189.691 164.01 179.663 173.068 172.516 180.194L151.701 201L127.481 176.831C115.199 164.572 107.356 158.357 103.255 140.486C100.979 127.725 103.251 116.78 109.533 105.653C121.124 116.375 133.652 121.798 149.56 122.728C162.598 123.49 175.649 117.398 176.036 102.846C176.219 95.9311 172.401 88.304 167.536 83.5229C162.108 78.1872 154.583 74.383 147.112 73.0265C132.783 70.2673 119.331 74.292 107.561 82.5669C102.89 85.8509 98.4402 89.7249 93.4633 92.5147C86.2104 96.5691 78.0296 98.6711 69.7207 98.6144C60.5787 98.5979 51.6211 96.0426 43.8459 91.2339C36.9433 87.0032 28.7693 78.1157 22.8403 72.1794L0 49.2965C6.61694 42.4552 13.5003 35.7425 20.2203 29.0038C34.9746 14.2077 44.6661 1.64932 67.2974 0.101176Z"/></g></g></svg>';
  const SPECS = [[350, 158, 55, 0], [1159, 197, 55.6, 7], [160, 118, 34.3, 23], [950, 352, 40.4, 41], [1317, 335, 28.9, 57], [108, 402, 29, -27]];
  // same grain as the Home and About flowers, so the petals match the brand colour everywhere
  field.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute"><filter id="fgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .32 0" result="d"/><feComposite in="d" in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter></svg>');
  const rnd = (a, b) => a + Math.random() * (b - a);
  let FW = 0, FH = 0, k = 1;
  const measure = () => { FW = art.clientWidth; FH = art.clientHeight; k = Math.min(FW, 1440) / 1440; };
  measure();
  const fl = SPECS.map(([x, y, s, r]) => {
    const el = document.createElement('div'); el.className = 'fl-one'; el.innerHTML = shape; field.appendChild(el);
    const a = rnd(0, Math.PI * 2), base = rnd(12, 22);
    return { el, x: x * k, y: y * k, s, r, base, vx: Math.cos(a) * base, vy: Math.sin(a) * base, spin: rnd(6, 14) * (Math.random() < .5 ? -1 : 1), vr: 0 };
  });
  const place = f => { const sz = f.s * k; f.el.style.width = f.el.style.height = sz + 'px'; f.el.style.transform = `translate(${f.x - sz / 2}px, ${f.y - sz / 2}px) rotate(${f.r}deg)`; };
  fl.forEach(f => { f.vr = f.spin; place(f); });
  addEventListener('resize', () => { const old = k; measure(); fl.forEach(f => { f.x *= k / old; f.y *= k / old; place(f); }); });
  if (reduce) return;
  let mx = -1e4, my = -1e4, tx = 0, ty = 0, sx = 0, sy = 0, lastMove = 0, last = performance.now();
  addEventListener('pointermove', e => {
    const r = art.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; lastMove = performance.now();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = my = -1e4; tx = ty = 0; });
  const hover = matchMedia('(hover: hover)').matches;
  function step(now) {
    const calm = Math.max(.25, 1 - LS.d / 500), dt = Math.min(.05, (now - last) / 1000) * calm; last = now;
    if (hover) {
      const idle = now - lastMove > 2200, gx = idle ? 0 : tx * calm, gy = idle ? 0 : ty * calm;
      sx += (gx - sx) * (idle ? .025 : .06); sy += (gy - sy) * (idle ? .025 : .06);
      swL.style.transform = `translate(${sx * -46}px, ${sy * 18}px) rotate(${sx * 7}deg) scale(${1 + Math.abs(sx) * .06}, ${1 - Math.abs(sx) * .03})`;
      swR.style.transform = `translate(${sx * 60}px, ${sy * -14}px) rotate(${sx * -5}deg) scale(${1 + Math.abs(sx) * .05}, ${1 + sy * .04})`;
    }
    const R = Math.max(90, 160 * k), topY = 64;
    for (const f of fl) {
      const half = f.s * k / 2, dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy);
      if (d < R && d > .1) { const push = (1 - d / R) * 2200 * dt; f.vx += dx / d * push; f.vy += dy / d * push; f.vr += (dx > 0 ? 1 : -1) * (1 - d / R) * 240 * dt; }
      const sp = Math.hypot(f.vx, f.vy) || 1, target = f.base + (sp - f.base) * Math.exp(-1.4 * dt);
      f.vx *= target / sp; f.vy *= target / sp; f.vr = f.spin + (f.vr - f.spin) * Math.exp(-1.2 * dt);
      f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
      if (f.x < half) { f.x = half; f.vx = Math.abs(f.vx); } if (f.x > FW - half) { f.x = FW - half; f.vx = -Math.abs(f.vx); }
      if (f.y < topY + half) { f.y = topY + half; f.vy = Math.abs(f.vy); } if (f.y > FH - half) { f.y = FH - half; f.vy = -Math.abs(f.vy); }
      place(f);
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();

// ---------- viewer ----------
const dlg = document.querySelector('dialog.view'), vimg = dlg.querySelector('img'), vcap = dlg.querySelector('.vcap'), vnum = dlg.querySelector('.vnum');
let cur = 0;
function show(i) { cur = (i + P.length) % P.length; const p = P[cur]; vimg.src = p.src; vimg.alt = p.cap; vcap.textContent = p.cap; vnum.textContent = `${cur + 1} / ${P.length}`; }
function openView(i) { show(i); dlg.showModal(); }
dlg.querySelector('.vprev').onclick = () => show(cur - 1);
dlg.querySelector('.vnext').onclick = () => show(cur + 1);
dlg.querySelector('.vx').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target.classList.contains('vbox')) dlg.close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
dlg.addEventListener('close', () => P[cur].el.focus({ preventScroll: true }));
})();
