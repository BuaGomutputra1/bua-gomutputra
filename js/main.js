const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Missing images: show a labeled grey placeholder instead of a broken icon
const toPlaceholder = img => {
  if (!img.dataset.label) { img.style.display = 'none'; return; }
  const ph = document.createElement('div');
  ph.className = 'ph ' + (img.className || '');
  ph.textContent = img.dataset.label;
  if (img.style.aspectRatio) ph.style.aspectRatio = img.style.aspectRatio;
  if (img.closest('.tile')) ph.style.height = '100%';
  img.replaceWith(ph);
};
document.querySelectorAll('img[data-label]').forEach(img => {
  if (img.complete && img.naturalWidth === 0) toPlaceholder(img);
  else img.addEventListener('error', () => toPlaceholder(img));
});

// Mobile menu
const nav = document.querySelector('.nav');
document.querySelector('.menu-btn')?.addEventListener('click', () => nav.classList.toggle('open'));

// Hero line: "is a designer who" stays, the ending types itself
const typed = document.querySelector('.typer .typed');
if (typed && !reduce) {
  const ends = JSON.parse(typed.parentElement.dataset.phrases);
  let i = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    while (true) {
      await wait(1900);
      const box = typed.parentElement;
      box.classList.add('busy');
      for (let t = typed.textContent; t.length; t = t.slice(0, -1)) { typed.textContent = t.slice(0, -1); await wait(28); }
      i = (i + 1) % ends.length;
      await wait(300);
      for (const ch of ends[i]) { typed.textContent += ch; await wait(55 + Math.random() * 45); }
      box.classList.remove('busy');
    }
  })();
}

// Live LA clock
const clock = document.querySelector('[data-clock]');
if (clock) {
  const tick = () => clock.textContent = 'LOS ANGELES  ·  ' + new Date().toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' });
  tick(); setInterval(tick, 30000);
}

// Pixel reveal (About photo grid only): images start as blurred squares and sharpen on hover (phones: on scroll)
const hoverable = matchMedia('(hover: hover)').matches;
document.querySelectorAll('.dump .cell img').forEach(img => {
  const slot = img.closest('.cell');
  const cv = document.createElement('canvas'); cv.className = 'px'; slot.appendChild(cv);
  const ctx = cv.getContext('2d');
  let anim, size = 28;
  const draw = block => {
    const r = slot.getBoundingClientRect(); if (!r.width || !img.naturalWidth) return;
    const W = Math.round(r.width), H = Math.round(r.height);
    cv.width = W; cv.height = H;
    const sw = Math.max(1, Math.ceil(W / block)), sh = Math.max(1, Math.ceil(H / block));
    const off = document.createElement('canvas'); off.width = sw; off.height = sh;
    const o = off.getContext('2d');
    const cs = getComputedStyle(img), iw = img.naturalWidth, ih = img.naturalHeight;
    const pos = cs.objectPosition.split(' ').map(v => v.endsWith('%') ? parseFloat(v) / 100 : (v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? 1 : .5));
    o.fillStyle = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : '#ECECEC';
    o.fillRect(0, 0, sw, sh);
    if (cs.objectFit === 'contain') {
      const s = Math.min(sw / iw, sh / ih); o.drawImage(img, (sw - iw * s) * pos[0], (sh - ih * s) * (pos[1] ?? .5), iw * s, ih * s);
    } else {
      const s = Math.max(W / iw, H / ih), cw = W / s, ch = H / s;
      o.drawImage(img, (iw - cw) * pos[0], (ih - ch) * (pos[1] ?? .5), cw, ch, 0, 0, sw, sh);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, sw, sh, 0, 0, sw * block, sh * block);
  };
  const ready = () => { draw(size); };
  img.complete ? ready() : img.addEventListener('load', ready);
  addEventListener('resize', () => { if (!cv.classList.contains('gone')) draw(size); });
  const reveal = () => {
    cancelAnimationFrame(anim); const steps = [16, 9, 5, 3]; let k = 0, t0 = 0;
    const tick = t => { if (!t0) t0 = t; if (t - t0 > 70) { t0 = t; if (k < steps.length) draw(steps[k++]); else { cv.classList.add('gone'); return; } } anim = requestAnimationFrame(tick); };
    anim = requestAnimationFrame(tick);
  };
  const hide = () => { cancelAnimationFrame(anim); draw(size); cv.classList.remove('gone'); };
  if (reduce) { cv.classList.add('gone'); return; }
  if (hoverable) { slot.addEventListener('mouseenter', reveal); slot.addEventListener('mouseleave', hide); slot.addEventListener('focus', reveal); slot.addEventListener('blur', hide); }
  else new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { setTimeout(reveal, 250); ob.unobserve(slot); } }), { threshold: .6 }).observe(slot);
});

// Home status line: live LA time
const la = document.querySelector('[data-la]');
if (la) {
  const tick = () => la.textContent = 'LA ' + new Date().toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' });
  tick(); setInterval(tick, 30000);
}

// Carousel
document.querySelectorAll('.carousel').forEach(c => {
  const track = c.querySelector('.track'), wrap = c.querySelector('.track-wrap');
  const cards = [...track.children], prev = c.querySelector('.prev'), next = c.querySelector('.next');
  const count = c.querySelector('.count'), bar = c.querySelector('.progress i');
  const step = () => cards[0].getBoundingClientRect().width + 20;
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    const idx = Math.round(track.scrollLeft / step());
    const visible = Math.max(1, Math.round(track.clientWidth / step()));
    const first = Math.min(idx + 1, cards.length);
    count.textContent = (innerWidth < 760 ? first : `${first}–${Math.min(idx + visible, cards.length)}`) + ' / ' + cards.length + (innerWidth < 760 ? '  ·  Swipe →' : '');
    bar.style.width = Math.min(100, (idx + visible) / cards.length * 100) + '%';
    prev && (prev.disabled = track.scrollLeft < 4);
    next && (next.disabled = track.scrollLeft >= max);
    wrap.classList.toggle('end', track.scrollLeft >= max);
  };
  c.querySelectorAll('.next, .next-overlay').forEach(b => b.addEventListener('click', () => track.scrollBy({ left: step() })));
  prev?.addEventListener('click', () => track.scrollBy({ left: -step() }));
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update); update();
});


// Case study: click any image to see it big (lightbox)
const zoomables = document.querySelectorAll('.cs2 .blk figure img, .cs2 .fig img, .cs2 .card img, .cs2 .hero-img, .cs-head ~ .media img, .section img');
if (zoomables.length) {
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = '<img alt=""><p>Click anywhere or press Esc to close</p>'; document.body.appendChild(lb);
  const big = lb.querySelector('img');
  const close = () => lb.classList.remove('on');
  zoomables.forEach(img => {
    img.classList.add('zoomable'); img.tabIndex = 0;
    const open = () => { big.src = img.currentSrc || img.src; big.alt = img.alt; lb.classList.add('on'); };
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
  });
  lb.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// Magnifying glass: a round lens follows the mouse over project images and zooms in (mouse only)
if (zoomables.length && matchMedia('(hover: hover)').matches && document.body.classList.contains('theme-sideby')) {
  const lens = document.createElement('div'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true'); document.body.appendChild(lens);
  const Z = 1.6, R = 120;
  const posOf = v => v.endsWith('%') ? parseFloat(v) / 100 : (v === 'left' || v === 'top') ? 0 : (v === 'right' || v === 'bottom') ? 1 : .5;
  zoomables.forEach(img => {
    let geo = null;
    const measure = () => {
      const r = img.getBoundingClientRect(), iw = img.naturalWidth, ih = img.naturalHeight; if (!iw) return null;
      const cs = getComputedStyle(img), fit = cs.objectFit, [px, py = '50%'] = cs.objectPosition.split(' ');
      const s = fit === 'contain' ? Math.min(r.width / iw, r.height / ih) : fit === 'fill' ? null : Math.max(r.width / iw, r.height / ih);
      const dw = s ? iw * s : r.width, dh = s ? ih * s : r.height;
      return { r, dw, dh, ox: (r.width - dw) * posOf(px), oy: (r.height - dh) * posOf(py) };
    };
    img.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; geo = measure(); if (!geo) return; lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`; lens.style.backgroundSize = `${geo.dw * Z}px ${geo.dh * Z}px`; lens.classList.add('on'); });
    img.addEventListener('pointermove', e => {
      if (!geo) return; geo.r = img.getBoundingClientRect();
      const x = e.clientX - geo.r.left - geo.ox, y = e.clientY - geo.r.top - geo.oy;
      lens.style.transform = `translate3d(${e.clientX - R}px, ${e.clientY - R}px, 0)`;
      lens.style.backgroundPosition = `${R - x * Z}px ${R - y * Z}px`;
    });
    img.addEventListener('pointerleave', () => { geo = null; lens.classList.remove('on'); });
  });
  addEventListener('scroll', () => lens.classList.remove('on'), { passive: true });
}

// Project tiles: plain blue flower cursor on hover (set in CSS), no "View" pill

// Tiles bounce in as they scroll into view
const slots = document.querySelectorAll('.slot');
if (slots.length && !reduce && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-anim');
  document.querySelectorAll('.col').forEach(col => [...col.children].forEach((s, i) => s.style.transitionDelay = (i % 3) * 90 + 'ms'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); setTimeout(() => e.target.style.transitionDelay = '', 1200); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  slots.forEach(s => io.observe(s));
}

// Home swirls follow the mouse: they drift, tilt and stretch as you move left and right
const swL = document.querySelector('.sw-l'), swR = document.querySelector('.sw-r');
if (swL && swR && !reduce && matchMedia('(hover: hover)').matches) {
  let tx = 0, ty = 0, x = 0, y = 0;
  let lastMove = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; lastMove = performance.now(); }, { passive: true });
  document.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  const loop = () => {
    // calm down as you scroll towards the projects, and drift back to rest when the mouse is still
    const calm = Math.max(.2, 1 - scrollY / 500), idle = performance.now() - lastMove > 2200;
    const gx = idle ? 0 : tx * calm, gy = idle ? 0 : ty * calm;
    x += (gx - x) * (idle ? .025 : .06); y += (gy - y) * (idle ? .025 : .06);
    swL.style.transform = `translate(${x * -46}px, ${y * 18}px) rotate(${x * 7}deg) scale(${1 + Math.abs(x) * .06}, ${1 - Math.abs(x) * .03})`;
    swR.style.transform = `translate(${x * 60}px, ${y * -14}px) rotate(${x * -5}deg) scale(${1 + Math.abs(x) * .05}, ${1 + y * .04})`;
    requestAnimationFrame(loop);
  };
  loop();
}

// Floating flowers in the header (from Figma): drift, spin, bounce off the edges, scatter away from the mouse
const isAbout = !!document.querySelector('.about .about-hero');
const sheet = document.querySelector(isAbout ? '.about .sheet' : '.home .sheet'), firstTile = document.querySelector(isAbout ? '.about-sec' : '.mosaic');
if (sheet && firstTile) {
  const SPECS = isAbout ? [[640,130,44,12],[1340,170,36,-24],[95,600,32,35]] : [[350,158,55.0,0],[1159,197,55.6,7],[160,118,34.3,23],[950,352,40.4,41],[1317,335,28.9,57],[108,402,29.0,-27]]; // [centerX, centerY, size, rotation] in the 1440-wide Figma frame
  const field = document.createElement('div');
  field.className = 'flowers'; field.setAttribute('aria-hidden', 'true');
  field.innerHTML = '<svg width="0" height="0" style="position:absolute"><filter id="fgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .32 0" result="d"/><feComposite in="d" in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter></svg>';
  sheet.prepend(field);
  const shape = '<svg viewBox="0 0 303 303"><g filter="url(#fgrain)"><g style="fill:var(--flower-c,#C4F4FF)"><path transform="translate(102 0)" d="M49.2819 0L71.8746 22.7288C78.1692 29.0348 86.9605 36.9919 91.4305 44.3803C96.0707 51.9994 98.512 60.7589 98.4737 69.683C98.478 87.3768 91.3284 97.4005 79.56 109.22C69.9777 97.0646 60.0041 86.0884 49.4222 74.8432C45.5561 78.9626 40.1844 85.3597 36.2592 88.9828C11.8177 111.553 43.1403 124.037 63.8191 123.81C88.9084 123.536 106.508 102.341 131.346 102.373C151.225 102.456 160.957 111.521 174.192 124.782L190.354 141L201 151.682L177.191 175.539C171.632 181.104 164.661 188.65 158.273 192.856C152.446 196.706 145.862 199.269 138.968 200.377C126.004 202.47 112.743 199.24 102.191 191.419C109.009 173.606 112.76 156.073 97.789 139.858C88.6575 129.964 74.6094 130.805 62.1519 131.075C31.2435 131.748 -0.111982 100.387 0.000300667 69.6102C-0.00650436 60.8963 2.3225 52.3404 6.74492 44.8345C11.3664 36.9757 20.5783 28.6985 27.2204 22.0703L49.2819 0Z"/><path transform="translate(0 102)" d="M67.2974 0.101176C68.2577 0.0300902 69.2205 -0.00353713 70.1834 0.000293855C89.1224 0.147574 98.9765 8.57063 111.221 21.0328C104.972 30.205 85.3796 58.3155 96.8193 69.4194C104.613 76.9843 112.249 70.7258 120.625 68.1062C125.987 66.3865 131.573 65.4662 137.203 65.3743C154.114 65.0584 169.255 71.6707 181.276 83.4531C193.944 95.8829 201.057 112.902 200.997 130.651C201.095 139.406 198.86 148.03 194.518 155.637C189.691 164.01 179.663 173.068 172.516 180.194L151.701 201L127.481 176.831C115.199 164.572 107.356 158.357 103.255 140.486C100.979 127.725 103.251 116.78 109.533 105.653C121.124 116.375 133.652 121.798 149.56 122.728C162.598 123.49 175.649 117.398 176.036 102.846C176.219 95.9311 172.401 88.304 167.536 83.5229C162.108 78.1872 154.583 74.383 147.112 73.0265C132.783 70.2673 119.331 74.292 107.561 82.5669C102.89 85.8509 98.4402 89.7249 93.4633 92.5147C86.2104 96.5691 78.0296 98.6711 69.7207 98.6144C60.5787 98.5979 51.6211 96.0426 43.8459 91.2339C36.9433 87.0032 28.7693 78.1157 22.8403 72.1794L0 49.2965C6.61694 42.4552 13.5003 35.7425 20.2203 29.0038C34.9746 14.2077 44.6661 1.64932 67.2974 0.101176Z"/></g></g></svg>';
  let W = 0, H = 0, k = 1, top = 0;
  const navEl = document.querySelector('.nav');
  const measure = () => {
    W = sheet.clientWidth; k = Math.min(W, 1440) / 1440;
    H = firstTile.getBoundingClientRect().top - sheet.getBoundingClientRect().top + parseFloat(getComputedStyle(firstTile).paddingTop);
    field.style.height = H + 'px';
    top = navEl ? navEl.offsetHeight + 4 : 0;
  };
  measure();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const fl = SPECS.map(([x, y, s, r]) => {
    const el = document.createElement('div'); el.className = 'flower'; el.innerHTML = shape; field.appendChild(el);
    const ang = rnd(0, Math.PI * 2), base = rnd(12, 22);
    return { el, x: x * k, y: y * k, s, r, base, vx: Math.cos(ang) * base, vy: Math.sin(ang) * base, spinBase: rnd(6, 14) * (Math.random() < .5 ? -1 : 1), vr: 0 };
  });
  fl.forEach(f => f.vr = f.spinBase);
  const place = f => { const s = f.s * k; f.el.style.width = f.el.style.height = s + 'px'; f.el.style.transform = `translate(${f.x - s / 2}px, ${f.y - s / 2}px) rotate(${f.r}deg)`; };
  fl.forEach(place);
  addEventListener('resize', () => { const old = k; measure(); fl.forEach(f => { f.x *= k / old; f.y *= k / old; place(f); }); });
  if (!reduce) {
    let mx = -1e4, my = -1e4, last = performance.now(), running = true;
    addEventListener('pointermove', e => { const r = sheet.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    document.addEventListener('pointerleave', () => { mx = my = -1e4; });
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(step); } }).observe(field);
    function step(now) {
      if (!running) return;
      const calm = Math.max(.3, 1 - scrollY / 500);
      const dt = Math.min(.05, (now - last) / 1000) * calm; last = now;
      const R = Math.max(90, 160 * k);
      for (const f of fl) {
        const half = f.s * k / 2;
        // scatter away from the mouse
        const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy);
        if (d < R && d > .1) {
          const push = (1 - d / R) * 2200 * dt;
          f.vx += dx / d * push; f.vy += dy / d * push;
          f.vr += (dx > 0 ? 1 : -1) * (1 - d / R) * 240 * dt;
        }
        // ease back to a slow cruise
        const sp = Math.hypot(f.vx, f.vy) || 1, target = f.base + (sp - f.base) * Math.exp(-1.4 * dt);
        f.vx *= target / sp; f.vy *= target / sp;
        f.vr = f.spinBase + (f.vr - f.spinBase) * Math.exp(-1.2 * dt);
        f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
        // bounce off the edges of the header
        if (f.x < half) { f.x = half; f.vx = Math.abs(f.vx); }
        if (f.x > W - half) { f.x = W - half; f.vx = -Math.abs(f.vx); }
        if (f.y < top + half) { f.y = top + half; f.vy = Math.abs(f.vy); }
        if (f.y > H - half) { f.y = H - half; f.vy = -Math.abs(f.vy); }
        place(f);
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
}

// Cursor trail: tiny light-cyan petals drop behind the mouse and fade (mouse only, off for reduced motion)
if (matchMedia('(hover: hover)').matches && !reduce) {
  const petal = '<svg viewBox="-11 0 22 31"><path fill="#C4F4FF" d="M0 0C2.2 8.5 10.5 13.5 10.5 22.5C10.5 26.5 8.4 29 5.6 30.4C5.4 26.4 3.2 23.6 0 22.2C-3.2 23.6-5.4 26.4-5.6 30.4C-8.4 29-10.5 26.5-10.5 22.5C-10.5 13.5-2.2 8.5 0 0Z"/></svg>';
  let lx = null, ly = null, live = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (lx === null) { lx = e.clientX; ly = e.clientY; return; }
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (Math.hypot(dx, dy) < 18 || live > 10) return;
    // centred on the body of the petal arrow (tip is the click point, body sits ~10px right and below it)
    const t = document.createElement('div'); t.className = 'trail'; t.innerHTML = petal;
    t.style.left = (e.clientX + 10 - 4) + 'px'; t.style.top = (e.clientY + 11 - 5) + 'px';
    t.style.rotate = (-38 + Math.random() * 12 - 6) + 'deg';
    document.body.appendChild(t); live++;
    t.addEventListener('animationend', () => { t.remove(); live--; });
    lx = e.clientX; ly = e.clientY;
  }, { passive: true });
}

// Case study table of contents: stays on the left, highlights the section you're reading
const tocLinks = [...document.querySelectorAll('.toc a')];
if (tocLinks.length) {
  const secs = tocLinks.map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(([, el]) => el);
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = innerHeight * .35;
    let cur = secs[0];
    for (const s of secs) if (s[1].getBoundingClientRect().top <= line) cur = s;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1];
    tocLinks.forEach(a => a.classList.toggle('on', a === cur[0]));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update); update();
}

// SideBy page extras
if (document.body.classList.contains('cs2')) {
  // cards tilt toward the mouse
  if (matchMedia('(hover: hover)').matches && !reduce) document.querySelectorAll('.tilt-group > div').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(800px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 10}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
  // 4 in 10 pictogram fills in when it scrolls into view
  const stat = document.querySelector('.stat');
  if (stat) { if (reduce) stat.classList.add('seen'); else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { stat.classList.add('seen'); o.disconnect(); } }, { threshold: .6 }).observe(stat); }
  // VeriDate -> SideBy flip
  const flip = document.querySelector('.flip');
  if (flip) {
    const set = st => { flip.dataset.state = st; flip.querySelectorAll('[data-to]').forEach(b => b.setAttribute('aria-selected', b.dataset.to === st)); };
    flip.querySelectorAll('[data-to]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); set(b.dataset.to); }));
    flip.querySelector('.flip-card').addEventListener('click', () => set(flip.dataset.state === 'before' ? 'after' : 'before'));
    flip.querySelector('.flip-card').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(flip.dataset.state === 'before' ? 'after' : 'before'); } });
    // when it first scrolls into view: a little wiggle, then it flips to SideBy on its own so people see it's interactive
    if (!reduce) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); flip.classList.add('nudge'); setTimeout(() => { flip.classList.remove('nudge'); set('after'); }, 1400); } }, { threshold: .7 }).observe(flip);
  }
  // reading progress line next to the contents list
  const toc = document.querySelector('.toc');
  if (toc) { const prog = () => toc.style.setProperty('--p', Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight))); addEventListener('scroll', prog, { passive: true }); prog(); }
}

// Back button on every page except Home
if (!document.body.classList.contains('home')) {
  const back = document.createElement('a');
  back.className = 'back-btn'; back.href = 'index.html#work'; back.setAttribute('aria-label', 'Back to my work');
  back.innerHTML = '<span aria-hidden="true">←</span>Back';
  back.addEventListener('click', e => {
    try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (_) {}
  });
  (document.querySelector('.sheet') || document.body).appendChild(back);
}

// nav words: remember their text so the bold hover doesn't shift neighbours
document.querySelectorAll('.nav .links a, .nav .name').forEach(a => a.dataset.text = a.textContent);


// DuoPoker: playable lesson inside a phone, modelled on the pitch prototype
const dev = document.querySelector('.device-screen');
if (dev) {
  const $ = s => dev.querySelector(s);
  const body = $('.d-body'), foot = $('.d-foot'), msg = $('.d-msg'), btn = $('.d-btn'), bar = $('.d-bar i'), hearts = $('.d-hearts b'), heartsEl = $('.d-hearts'), tony = $('.d-tony'), say = $('.d-say');
  const C = (v, s) => `<span class="d-card${s === '♥' || s === '♦' ? ' r' : ''}">${v}<br>${s}</span>`;
  const H = cards => `<span class="d-hand">${cards.map(([v, s]) => C(v, s)).join('')}</span>`;
  const STEPS = [
    { type: 'match', q: 'Match the suits.', pairs: [['K', '♣', 'Clubs'], ['7', '♥', 'Hearts'], ['Q', '♠', 'Spades'], ['3', '♦', 'Diamonds']] },
    { type: 'pick', q: 'Which one is a flush?', a: 2, why: 'Same suit, all five.', name: 'flush', opts: [
      { tag: 'Straight', h: [['9', '♣'], ['10', '♦'], ['J', '♥'], ['Q', '♠'], ['K', '♣']] },
      { tag: 'High card', h: [['2', '♥'], ['7', '♦'], ['9', '♣'], ['J', '♠'], ['K', '♥']] },
      { tag: 'Flush', h: [['2', '♥'], ['7', '♥'], ['9', '♥'], ['J', '♥'], ['K', '♥']] } ] },
    { type: 'pick', q: 'Which one is a pair?', a: 0, why: 'Two cards of the same rank.', name: 'pair', opts: [
      { tag: 'Pair', h: [['7', '♠'], ['7', '♦'], ['K', '♣'], ['4', '♥'], ['2', '♠']] },
      { tag: 'High card', h: [['3', '♣'], ['8', '♦'], ['10', '♥'], ['Q', '♠'], ['A', '♣']] },
      { tag: 'Flush', h: [['3', '♠'], ['6', '♠'], ['9', '♠'], ['J', '♠'], ['A', '♠']] } ] }
  ];
  let step = 0, lives = 5, streak = 0, best = 0, pick = null, checked = false;
  const speak = (t, big) => { say.textContent = t; say.classList.add('on'); tony.classList.remove('react', 'big'); void tony.offsetWidth; tony.classList.add(big ? 'big' : 'react'); clearTimeout(speak.t); speak.t = setTimeout(() => say.classList.remove('on'), 2400); };
  const lose = () => { lives = Math.max(0, lives - 1); hearts.textContent = lives; heartsEl.classList.remove('hit'); void heartsEl.offsetWidth; heartsEl.classList.add('hit'); streak = 0; };
  const win = () => { streak++; best = Math.max(best, streak); if (streak >= 3) speak('…okay. I’m impressed.', true); else speak(['Not bad.', 'Hm. Again.'][streak - 1] || 'Not bad.'); };
  const setFoot = (state, html, label, disabled) => { foot.className = 'd-foot' + (state ? ' ' + state : ''); msg.innerHTML = html || ''; btn.textContent = label; btn.disabled = !!disabled; };
  const progress = () => bar.style.width = (step / STEPS.length * 100) + '%';
  function render() {
    progress(); checked = false; pick = null;
    if (step >= STEPS.length) {
      body.innerHTML = `<div class="d-end"><b>Lesson complete!</b><p>You’re ready for the next one.</p><div class="d-stats"><div>❤️ ${lives} left</div><div>🔥 ${best} streak</div></div></div>`;
      setFoot('', '', 'Play again'); speak(best >= 3 ? 'Fine. You can deal.' : 'Not bad. For a beginner.', best >= 3); return;
    }
    const st = STEPS[step];
    if (st.type === 'match') {
      const right = st.pairs.map(p => p[2]).sort(() => Math.random() - .5);
      body.innerHTML = `<p class="d-q">${st.q}</p><div class="d-match">${st.pairs.map((p, i) => `<button class="d-tile" type="button" data-side="L" data-v="${p[2]}"><span class="pc${p[1] === '♥' || p[1] === '♦' ? ' r' : ''}">${p[0]}<br>${p[1]}</span></button><button class="d-tile" type="button" data-side="R" data-v="${right[i]}">${right[i]}</button>`).join('')}</div>`;
      setFoot('', '', 'Check', true);
      let left = 4, selL = null, selR = null, mistake = false;
      body.querySelector('.d-match').addEventListener('click', e => {
        const t = e.target.closest('.d-tile'); if (!t || t.classList.contains('done')) return;
        const side = t.dataset.side;
        body.querySelectorAll(`.d-tile[data-side="${side}"]`).forEach(x => x.classList.remove('sel'));
        t.classList.add('sel'); if (side === 'L') selL = t; else selR = t;
        if (selL && selR) {
          if (selL.dataset.v === selR.dataset.v) { [selL, selR].forEach(x => { x.classList.remove('sel'); x.classList.add('done'); }); left--; }
          else { const a = selL, b = selR; [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('bad'); }); setTimeout(() => [a, b].forEach(x => x.classList.remove('bad')), 450); if (!mistake) { mistake = true; lose(); } }
          selL = selR = null;
          if (!left) { checked = true; if (mistake) { setFoot('bad', 'All matched<small>One slip cost a heart. ♥ and ♦ are red, ♠ and ♣ are black.</small>', 'Continue'); } else { win(); setFoot('good', 'Nice!<small>All four suits matched.</small>', 'Continue'); } }
        }
      });
    } else {
      body.innerHTML = `<p class="d-q">${st.q}</p><div class="d-opts">${st.opts.map((o, i) => `<button class="d-opt" type="button" data-i="${i}"><span class="k">${'ABC'[i]}</span>${H(o.h)}<span class="d-tag">${o.tag}</span></button>`).join('')}</div>`;
      setFoot('', '', 'Check', true);
      body.querySelector('.d-opts').addEventListener('click', e => {
        const o = e.target.closest('.d-opt'); if (!o || checked) return;
        body.querySelectorAll('.d-opt').forEach(x => x.classList.remove('sel')); o.classList.add('sel'); pick = +o.dataset.i; btn.disabled = false;
      });
    }
  }
  btn.addEventListener('click', () => {
    if (step >= STEPS.length) { step = 0; lives = 5; streak = 0; best = 0; hearts.textContent = 5; render(); return; }
    const st = STEPS[step];
    if (st.type === 'pick' && !checked) {
      if (pick === null) return; checked = true;
      const os = body.querySelectorAll('.d-opt'); os[st.a].classList.add('ok'); body.querySelector('.d-opts').classList.add('shown');
      os.forEach((x, i) => { x.classList.remove('sel'); if (i !== st.a) x.classList.add('no'); });
      if (pick === st.a) { win(); setFoot('good', `Nice!<small>${st.why}</small>`, 'Continue'); }
      else { lose(); setFoot('bad', `Correct answer: ${'ABC'[st.a]}, ${st.name}<small>${st.why}</small>`, 'Got it'); speak('Happens to everyone.'); }
      return;
    }
    if (checked) { step++; render(); }
  });
  $('.d-x').addEventListener('click', () => { step = 0; lives = 5; streak = 0; best = 0; hearts.textContent = 5; render(); });
  render();
}

// Tony's stats count up when they scroll into view
const stage = document.querySelector('.stage');
if (stage && !reduce) {
  const nums = [...stage.querySelectorAll('b[data-to]')];
  nums.forEach(b => b.textContent = '0');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    const t0 = performance.now(), D = 1600;
    const tick = t => { const k = Math.min(1, (t - t0) / D), ease = 1 - Math.pow(1 - k, 3);
      nums.forEach(b => b.textContent = Math.round(+b.dataset.to * ease).toLocaleString('en-US'));
      if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, { threshold: .4 }).observe(stage);
}

// Count-up numbers ([data-count]) when they scroll into view
const counters = document.querySelectorAll('[data-count]');
if (counters.length && !reduce) {
  counters.forEach(el => { el.dataset.final = el.textContent; el.textContent = '0'; });
  const io3 = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io3.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now(), D = 1400;
    const tick = t => { const k = Math.min(1, (t - t0) / D), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = k < 1 ? v.toFixed(dec) : el.dataset.final; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  counters.forEach(el => io3.observe(el));
}

// EcoPinet milestones: a timeline you can tap, or let play on a loop
const ms = document.querySelector('.milestones');
if (ms) {
  const btns = [...ms.querySelectorAll('.ms-line button')], figs = [...ms.querySelectorAll('.ms-view figure')], fill = ms.querySelector('.ms-fill'), rings = btns.map(b => b.querySelector('.ring'));
  let cur = 0, start = 0, visible = false, paused = false, raf; const DUR = 4500, N = btns.length;
  const show = i => { cur = (i + N) % N; btns.forEach((b, k) => { b.setAttribute('aria-selected', k === cur); b.classList.toggle('done', k < cur); }); figs.forEach((f, k) => f.classList.toggle('on', k === cur)); fill.style.width = (cur / (N - 1) * 100) + '%'; rings.forEach(r => r.style.strokeDashoffset = 100.5); start = performance.now(); };
  const loop = t => { cancelAnimationFrame(raf); if (!visible || paused || reduce) return; const k = Math.min(1, (t - start) / DUR); rings[cur].style.strokeDashoffset = 100.5 * (1 - k); if (k >= 1) show(cur + 1); raf = requestAnimationFrame(loop); };
  const go = i => { show(i); paused = true; setTimeout(() => { paused = false; start = performance.now(); raf = requestAnimationFrame(loop); }, 7000); };
  btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
  ms.querySelector('.ms-arrow.prev').addEventListener('click', () => go(cur - 1));
  ms.querySelector('.ms-arrow.next').addEventListener('click', () => go(cur + 1));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { start = performance.now(); raf = requestAnimationFrame(loop); } }, { threshold: .4 }).observe(ms);
  show(0);
}

// EcoPinet problems: expanding photo panels
document.querySelectorAll('.panels').forEach(g => {
  const ps = [...g.querySelectorAll('.pp')];
  const open = p => ps.forEach(x => { x.classList.toggle('on', x === p); x.setAttribute('aria-expanded', x === p); });
  ps.forEach(p => { p.addEventListener('click', () => open(p)); if (matchMedia('(hover: hover)').matches) p.addEventListener('mouseenter', () => open(p)); });
});

// EcoPinet process: deal through a stack of real photos
const stack = document.querySelector('.paperstack');
if (stack) {
  const cards = [...stack.querySelectorAll('.pc')], chips = [...stack.querySelectorAll('.ps-steps button')], count = stack.querySelector('.ps-count b'), next = stack.querySelector('.ps-next'), prev = stack.querySelector('.ps-prev'), N = cards.length;
  let cur = 0;
  const lay = () => {
    cards.forEach((c, i) => {
      const d = i - cur;
      c.classList.toggle('gone', d < 0);
      c.style.zIndex = N - i;
      if (d >= 0) { const r = [0, 3, -2.5, 4][Math.min(d, 3)] * (i % 2 ? -1 : 1); c.style.transform = `translate(${Math.min(d, 3) * 7}px, ${Math.min(d, 3) * 6}px) rotate(${d === 0 ? (i % 2 ? 1.2 : -1.2) : r}deg)`; c.style.opacity = d > 3 ? 0 : 1; }
    });
    chips.forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('seen', i < cur); });
    count.textContent = String(cur + 1).padStart(2, '0');
    next.textContent = cur === N - 1 ? 'Start over ↺' : 'Next step →';
    prev.disabled = cur === 0;
  };
  const go = i => { cur = (i + N) % N; lay(); };
  next.addEventListener('click', () => go(cur === N - 1 ? 0 : cur + 1));
  prev.addEventListener('click', () => go(cur - 1));
  chips.forEach((b, i) => b.addEventListener('click', () => go(i)));
  const area = stack.querySelector('.ps-cards'); let x0 = null, moved = false;
  area.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  area.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; const top = cards[cur]; if (top) top.style.transform = `translate(${dx}px, 0) rotate(${dx / 25}deg)`; });
  const end = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (!moved || dx > 60) go(cur === N - 1 ? 0 : cur + 1); else if (dx < -60) go(cur - 1); else lay(); };
  area.addEventListener('pointerup', end); area.addEventListener('pointerleave', e => { if (x0 !== null) { x0 = null; lay(); } });
  lay();
}

// Click-to-play YouTube (loads the video only when clicked)
document.querySelectorAll('.yt').forEach(b => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0`;
  f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label');
  b.replaceChildren(f);
}, { once: true }));

// BuzzTile: research tabs
document.querySelectorAll('.tech').forEach(t => {
  const tabs = [...t.querySelectorAll('[data-t]')], ps = [...t.querySelectorAll('.tp')];
  tabs.forEach(b => b.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === b)); ps.forEach((p, i) => p.classList.toggle('on', i === +b.dataset.t));
  }));
});

// BuzzTile: brief ticks + bug fixes animate in when they scroll into view
{
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); o.unobserve(e.target); } }), { threshold: .5 });
  document.querySelectorAll('.brief, .bugs').forEach(el => reduce ? el.classList.add('seen') : o.observe(el));
}

// BuzzTile: playable honeycomb. Step on a tile -> voltage spike, LCD counts, bees join the hive.
const play = document.querySelector('.play');
if (play) {
  const svg = play.querySelector('.comb'), NS = 'http://www.w3.org/2000/svg';
  const lcdSteps = play.querySelector('.lcd-steps'), lcd = play.querySelector('.lcd');
  const voltV = play.querySelector('.volt-v'), spikes = play.querySelector('.spikes');
  const bars = Array.from({ length: 24 }, () => spikes.appendChild(document.createElement('i')));
  const hive = play.querySelector('.hive'), beesEl = play.querySelector('.bees'), msg = play.querySelector('.hive-msg');
  const unlocks = [...play.querySelectorAll('.bee-list li')];
  const R = 66, H = Math.sqrt(3) * R;
  const hex = r => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  // the 2-3-2 flower layout of the real prototype (flat-top hexagons)
  const spots = [[0, -H], [0, 0], [0, H], [-1.5 * R, -H / 2], [-1.5 * R, H / 2], [1.5 * R, -H / 2], [1.5 * R, H / 2]];
  let steps = 0, beeCount = 0, walking = false;
  const cells = spots.map(([x, y], i) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'cell'); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `Tile ${i + 1}: step on it`);
    g.innerHTML = `<g class="press"><polygon class="frame" points="${hex(R - 3)}"/><polygon class="lip" points="${hex(R - 15)}"/><polygon class="pad" points="${hex(R - 19)}"/></g>`;
    svg.appendChild(g);
    const go = e => { e?.preventDefault(); step(g); };
    g.addEventListener('pointerdown', go);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); });
    return g;
  });
  const rnd = (a, b) => a + Math.random() * (b - a);
  function addBee() {
    const b = document.createElement('span'); b.className = 'bee new'; b.textContent = '🐝';
    const pt = () => [`${rnd(-150, 120).toFixed(0)}px`, `${rnd(-95, -10).toFixed(0)}px`];
    ['0', '1', '2', '3'].forEach(k => { const [x, y] = pt(); b.style.setProperty('--x' + k, x); b.style.setProperty('--y' + k, y); });
    b.style.setProperty('--dur', rnd(5, 9).toFixed(1) + 's');
    beesEl.appendChild(b);
  }
  function step(cell) {
    steps++;
    const v = rnd(3, 5);
    cell.classList.add('down'); setTimeout(() => cell.classList.remove('down'), 220);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'spark'); t.setAttribute('text-anchor', 'middle');
    const [x, y] = cell.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
    t.setAttribute('x', x); t.setAttribute('y', y + 8); t.textContent = '+1'; svg.appendChild(t); setTimeout(() => t.remove(), 900);
    lcdSteps.textContent = steps; lcd.classList.add('flash'); setTimeout(() => lcd.classList.remove('flash'), 120);
    voltV.textContent = v.toFixed(1) + ' V';
    const b = bars.shift(); b.remove(); spikes.appendChild(b); bars.push(b);
    b.style.height = '6%'; b.classList.add('hot'); requestAnimationFrame(() => { b.style.height = (v / 5 * 100) + '%'; });
    setTimeout(() => b.classList.remove('hot'), 900);
    if (steps % 5 === 0 && beeCount < 14) { beeCount++; addBee(); hive.classList.add('grow'); setTimeout(() => hive.classList.remove('grow'), 400); }
    const got = unlocks.find(li => +li.dataset.at === steps);
    if (got) { got.classList.add('got'); msg.textContent = `New bee unlocked: ${got.childNodes[1].textContent.trim()}!`; }
    else if (steps === 1) msg.textContent = 'Bzz. The hive is waking up…';
    else if (steps % 5 === 0) msg.textContent = `${beeCount} bee${beeCount > 1 ? 's' : ''} in the hive. Keep walking!`;
  }
  play.querySelector('.walk').addEventListener('click', async () => {
    if (walking) return; walking = true;
    const path = [4, 3, 1, 0, 5, 6, 2, 1, 4, 3];
    for (const i of path) { step(cells[i]); await new Promise(r => setTimeout(r, 260)); }
    walking = false;
  });
  play.querySelector('.hive-reset').addEventListener('click', () => {
    steps = beeCount = 0; lcdSteps.textContent = '0'; voltV.textContent = '0.0 V'; bars.forEach(b => b.style.height = '6%');
    beesEl.replaceChildren(); unlocks.forEach(li => li.classList.remove('got')); msg.textContent = 'Step on a tile to wake the hive.';
  });
}

// BuzzTile: ideation rounds. Auto-advances (with a progress bar) until someone clicks.
document.querySelectorAll('.rounds').forEach(r => {
  const tabs = [...r.querySelectorAll('[data-r]')], ps = [...r.querySelectorAll('.r-panel')], count = r.querySelector('.r-count');
  let cur = 0, auto = !reduce;
  r.style.setProperty('--rt', (+r.dataset.auto || 7000) + 'ms');
  const go = i => {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach((x, k) => { x.setAttribute('aria-selected', k === cur); x.classList.remove('run'); });
    ps.forEach((p, k) => p.classList.toggle('on', k === cur));
    if (count) count.textContent = `${cur + 1} / ${tabs.length}`;
    if (auto) { void tabs[cur].offsetWidth; tabs[cur].classList.add('run'); }
  };
  const stop = () => { auto = false; r.classList.remove('auto'); tabs.forEach(x => x.classList.remove('run')); };
  tabs.forEach((b, i) => { b.addEventListener('click', () => { stop(); go(i); }); b.addEventListener('animationend', () => { if (auto) go(cur + 1); }); });
  r.querySelector('.r-next')?.addEventListener('click', () => { stop(); go(cur + 1); });
  ps.forEach(p => p.querySelector('img')?.addEventListener('click', () => { stop(); }));
  if (auto) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { r.classList.add('auto'); go(cur); o.disconnect(); } }), { threshold: .5 }).observe(r);
});

// BuzzTile: system architecture lights up step by step, like a signal travelling through it
const flow = document.querySelector('.flow');
if (flow && !reduce) {
  const nodes = [...flow.querySelectorAll('.fn')]; let k = 0, t = null;
  const tick = () => { nodes.forEach(n => n.classList.remove('lit')); nodes[k].classList.add('lit'); if (nodes[k].parentElement.classList.contains('fsplit')) { nodes[k + 1].classList.add('lit'); k++; } k = (k + 1) % (nodes.length + 2); if (k >= nodes.length) k = 0; };
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !t) t = setInterval(tick, 1200); else if (!e.isIntersecting && t) { clearInterval(t); t = null; } }), { threshold: .3 }).observe(flow);
}

// BuzzTile: press-and-hold piezo demo
const pz = document.querySelector('.pz');
if (pz) {
  const vEl = pz.querySelector('.pz-v'), fill = pz.querySelector('.pz-read>i>i'), btn = pz.querySelector('.pz-btn');
  let v = 0, target = 0, raf = null;
  const tick = () => { v += (target - v) * .12; vEl.textContent = v.toFixed(1) + ' V'; fill.style.width = (v / 5 * 100) + '%'; raf = Math.abs(target - v) > .02 ? requestAnimationFrame(tick) : null; if (!raf) { v = target; vEl.textContent = v.toFixed(1) + ' V'; } };
  const set = on => { pz.classList.toggle('on', on); target = on ? 4 + Math.random() : 0; if (!raf) raf = requestAnimationFrame(tick); };
  [btn, pz.querySelector('.pz-svg')].forEach(el => {
    el.addEventListener('pointerdown', e => { e.preventDefault(); set(true); });
    el.addEventListener('pointerup', () => set(false)); el.addEventListener('pointerleave', () => set(false)); el.addEventListener('pointercancel', () => set(false));
  });
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); set(true); } });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') set(false); });
}

// BuzzTile: app viewer (sketch -> final screen)
const av = document.querySelector('.appview');
if (av) {
  const tabs = [...av.querySelectorAll('[data-a]')], stage = av.querySelector('.av-stage');
  const sk = av.querySelector('.av-sketch img'), ph = av.querySelector('.av-phone img');
  const names = ['the Hive screen', 'the Learning hub', 'the Bee collection', 'School stats'];
  for (let i = 1; i <= 4; i++) { new Image().src = `images/buzztile/screen-${i}.jpg`; new Image().src = `images/buzztile/sketch-${i}.jpg`; }
  tabs.forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.a; tabs.forEach(x => x.setAttribute('aria-selected', x === b));
    stage.classList.add('swap');
    setTimeout(() => { sk.src = `images/buzztile/sketch-${i + 1}.jpg`; ph.src = `images/buzztile/screen-${i + 1}.jpg`; sk.alt = `Hand-drawn sketch of ${names[i]}`; ph.alt = `Final app: ${names[i]}`; stage.classList.remove('swap'); }, 220);
  }));
}

// Jim Thompson: show all colourways or the shortlist
const jtf = document.querySelector('.jt-filter');
if (jtf) {
  const btns = [...jtf.querySelectorAll('button')], grids = [...document.querySelectorAll('.jt-grid')];
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-selected', x === b));
    grids.forEach(g => g.hidden = g.dataset.set !== b.dataset.show);
  }));
}

// About polaroids: hover brings one to the front, drag to move it around
(() => {
  const ps = document.querySelectorAll('.about .polaroid');
  if (!ps.length) return;
  let z = 5;
  ps.forEach(p => {
    let sx, sy, ox = 0, oy = 0;
    p.addEventListener('pointerenter', () => { p.style.zIndex = ++z; });
    p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); p.classList.add('drag'); p.style.zIndex = ++z; sx = e.clientX - ox; sy = e.clientY - oy; });
    p.addEventListener('pointermove', e => { if (!p.classList.contains('drag')) return; ox = e.clientX - sx; oy = e.clientY - sy; p.style.setProperty('--dx', ox + 'px'); p.style.setProperty('--dy', oy + 'px'); });
    const end = () => p.classList.remove('drag');
    p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end);
  });
})();


// Pinboard: scatter the artwork like prints on a desk; drag to move, click to enlarge, shuffle to re-throw
(() => {
  const desk = document.querySelector('.desk'), items = window.DESK;
  if (!desk || !items) return;
  const view = document.querySelector('.desk-view'), phone = () => matchMedia('(max-width:767px)').matches;
  let z = 10;
  const els = items.map(it => {
    const el = document.createElement('figure'); el.className = 'piece'; el.tabIndex = 0;
    el.innerHTML = `<img src="${it.src}" alt="${it.cap}" loading="lazy">`;
    el.dataset.r = it.r; desk.appendChild(el);
    const open = () => { view.querySelector('img').src = it.src; view.querySelector('img').alt = it.cap; view.querySelector('p').textContent = it.cap; view.showModal(); };
    el.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    let sx, sy, ox, oy, moved = false, down = false;
    el.addEventListener('pointerdown', e => {
      if (phone()) return;
      down = true; moved = false; el.setPointerCapture(e.pointerId); el.classList.remove('flying');
      el.style.zIndex = ++z; sx = e.clientX; sy = e.clientY; ox = parseFloat(el.style.left); oy = parseFloat(el.style.top);
    });
    el.addEventListener('pointermove', e => {
      if (!down) return; const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true; el.classList.add('grab'); el.style.left = ox + dx + 'px'; el.style.top = oy + dy + 'px';
    });
    const up = () => { if (!down) return; down = false; el.classList.remove('grab'); if (!moved) open(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { down = false; el.classList.remove('grab'); });
    el.addEventListener('click', () => { if (phone()) open(); });
    return el;
  });
  const scatter = (animate) => {
    if (phone()) { els.sort(() => Math.random() - .5).forEach(el => { el.style.rotate = ''; el.style.width = ''; desk.appendChild(el); }); desk.scrollLeft = 0; return; }
    const W = desk.clientWidth, H = desk.clientHeight, n = els.length;
    const cols = Math.ceil(Math.sqrt(n * W / H)), rows = Math.ceil(n / cols), cw = W / cols, ch = H / rows;
    const cells = [...Array(cols * rows).keys()].sort(() => Math.random() - .5);
    els.sort(() => Math.random() - .5).forEach((el, i) => {
      const r = +el.dataset.r, area = Math.min(W, 1440) * 0.245 * (0.9 + Math.random() * .25);
      const w = Math.min(area * Math.sqrt(r) * 0.62, cw * 1.02, (ch * 1.02) * r), h = w / r;
      const c = cells[i] % cols, ro = Math.floor(cells[i] / cols);
      const x = Math.max(20, Math.min(W - w - 24, c * cw + (cw - w) / 2 + (Math.random() - .5) * Math.max(0, cw - w) * .9));
      const y = Math.max(20, Math.min(H - h - 24, ro * ch + (ch - h) / 2 + (Math.random() - .5) * Math.max(0, ch - h) * .9));
      el.classList.toggle('flying', !!animate);
      if (animate) el.style.transitionDelay = (i * 25) + 'ms';
      el.style.width = w + 'px'; el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.rotate = ((Math.random() - .5) * 22).toFixed(1) + 'deg'; el.style.zIndex = ++z;
    });
    if (animate) setTimeout(() => els.forEach(el => { el.classList.remove('flying'); el.style.transitionDelay = ''; }), 1400);
  };
  scatter(false);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => scatter(false), 200); });
  view.querySelector('.dv-x').addEventListener('click', () => view.close());
  view.addEventListener('click', e => { if (e.target === view) view.close(); });
})();

// Tiny UI sounds + haptics, site-wide: a soft tick when you hover something clickable, a soft tap when you press it,
// and a short buzz on phones that support it. Browsers only allow sound after the first click or key press.
(() => {
  const SEL = 'a.slot, .more-card, .quick a, .nav .links a, .nav .name, .back-btn, .jt, .studio .patch, .f-links a, button';
  let ctx = null, last = 0, hovered = null;
  const unlock = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); };
  ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, unlock, { passive: true, capture: true }));
  const blip = (f0, f1, len, vol) => {
    if (!ctx || ctx.state !== 'running') return;
    const now = performance.now(); if (now - last < 45) return; last = now;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
  };
  const tick = () => blip(2200, 1400, .035, .05);   // hover: barely-there
  const tap = () => blip(700, 320, .07, .12);       // press: soft wooden tap
  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointerover', e => {
      const el = e.target.closest(SEL);
      if (el && el !== hovered) tick();
      hovered = el;
    }, { passive: true });
  }
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest(SEL)) return;
    setTimeout(tap, 0);
    if (e.pointerType === 'touch' && navigator.vibrate) navigator.vibrate(8);
  }, { passive: true });
})();

// day/night toggle (Home + About)
(function(){
  if(!document.body.matches('.home,.about,.studio,.cs2'))return;
  const nav=document.querySelector('.nav');if(!nav)return;
  const b=document.createElement('button');b.className='mode-btn';
  b.innerHTML='<svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  const root=document.documentElement;
  const sync=()=>{const n=root.dataset.mode==='night';b.setAttribute('aria-label',n?'Switch to day mode':'Switch to night mode');b.setAttribute('aria-pressed',n)};
  b.addEventListener('click',()=>{const n=root.dataset.mode!=='night';n?root.dataset.mode='night':delete root.dataset.mode;try{localStorage.setItem('mode',n?'night':'day')}catch(e){}sync();dispatchEvent(new Event('modechange'))});
  nav.appendChild(b);sync();
})();

// Ember: the walkthrough plays while it is on screen, with a pause button (starts paused for reduced motion)
const emFilm = document.querySelector('.em-film');
if (emFilm) {
  const v = emFilm.querySelector('video'), b = emFilm.querySelector('button');
  let want = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => { b.textContent = want ? 'Pause' : 'Play'; };
  label();
  b.addEventListener('click', () => { want = !want; label(); want ? v.play().catch(() => {}) : v.pause(); });
  new IntersectionObserver(([e]) => { e.isIntersecting && want ? v.play().catch(() => {}) : v.pause(); }, { threshold: .25 }).observe(v);
}
// Ember: drag between the Figma frame and the live site, one tab per moment
const emCmp = document.querySelector('.em-cmp');
if (emCmp) {
  const stage = emCmp.querySelector('.em-stage'), range = stage.querySelector('input'), tabs = [...emCmp.querySelectorAll('[role=tab]')];
  range.addEventListener('input', () => stage.style.setProperty('--x', range.value + '%'));
  const pick = t => {
    tabs.forEach(o => { o.setAttribute('aria-selected', o === t); o.tabIndex = o === t ? 0 : -1; });
    stage.setAttribute('aria-labelledby', t.id);
    const a = stage.querySelector('.em-a'), b = stage.querySelector('.em-b');
    a.src = `images/ember/figma-${t.dataset.k}.jpg`; a.alt = t.dataset.alt + ', Figma frame';
    b.src = `images/ember/live-${t.dataset.k}.jpg`; b.alt = t.dataset.alt + ', live site';
    emCmp.querySelector('.em-cap').textContent = t.dataset.cap;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus();
    });
  });
}
// Ember: a small working model of the site's scroll math. Same formulas as Ember's spiral.js, with plain cards.
const emRig = document.querySelector('.em-motion');
if (emRig) {
  const cv = emRig.querySelector('canvas'), ctx = cv.getContext('2d'), scrub = emRig.querySelector('input');
  const out = k => emRig.querySelector(`[data-r="${k}"]`);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
  const kernels = ['01', '04', '06', '08', '11', '12'].map(k => { const im = new Image(); im.onload = () => draw(); im.src = `images/ember/popcorn/${k}.png`; return im; });
  const draw = () => {
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const p = scrub.value / 100, spin = ease(clamp(p / .6)), tt = ease(clamp((p - .6) / .4)), narrow = W < 520, cx = W / 2, cy = H / 2;
    out('p').textContent = p.toFixed(2); out('spin').textContent = spin.toFixed(2); out('tt').textContent = tt.toFixed(2);
    // the film: a helix sampled as short strips, far side first
    const Rr = Math.min(W * .24, 230), bw = H * .1, n = 300, k = 3.2 * Math.PI * 2, phase = spin * Math.PI * 2 * 1.33, pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, th = -u * k + phase, z = Math.sin(th) * Rr, sc = 1400 / (1400 - z), y = (u - .5) * H * 1.7;
      pts.push({ x: cx + Math.cos(th) * Rr * sc, t: cy + (y - bw / 2) * sc, b: cy + (y + bw / 2) * sc, f: Math.sin(th) });
    }
    const quad = (a, b, f0, f1, s) => { ctx.fillStyle = s; ctx.beginPath(); ctx.moveTo(a.x, lerp(a.t, a.b, f0)); ctx.lineTo(b.x, lerp(b.t, b.b, f0)); ctx.lineTo(b.x, lerp(b.t, b.b, f1)); ctx.lineTo(a.x, lerp(a.t, a.b, f1)); ctx.fill(); };
    for (const front of [false, true]) for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1]; if ((a.f + b.f > 0) !== front) continue;
      const v = (1 - tt) * (front ? 1 : .5);
      quad(a, b, 0, 1, `rgb(255 200 160 / ${.12 * v})`);
      if (i % 3 === 0) { quad(a, b, .06, .16, `rgb(255 255 255 / ${.4 * v})`); quad(a, b, .84, .94, `rgb(255 255 255 / ${.4 * v})`); }
    }
    // six cards: helix position, blended into a grid position
    const cols = narrow ? 2 : 3, rows = 6 / cols, R = W * .34, gw = Math.min(W * .84 / cols, H * .8 / rows * 1.5), gh = gw / 1.5;
    kernels.map((im, rank) => {
      const t = .12 + spin * 1.33 - rank * .19, phi = t * Math.PI * 2, c = Math.sin(phi), s = Math.cos(phi);
      const show = clamp(t * 8) * clamp((1.15 - t) * 6), sc = lerp(lerp(.62, 1, (c + 1) / 2), 1, tt);
      return { im, rank, c, a: lerp((c > 0 ? lerp(.5, 1, c) : lerp(.5, .12, -c)) * show, 1, tt),
        x: cx + lerp(s * R, (rank % cols - (cols - 1) / 2) * gw, tt), y: cy + lerp(H * .2 - t * H * .5, (Math.floor(rank / cols) - (rows - 1) / 2) * gh, tt),
        w: lerp(W * (narrow ? .4 : .27), gw * .88, tt) * sc, sq: lerp(1 - .15 * Math.abs(s), 1, tt) };
    }).sort((a, b) => a.c - b.c).forEach(o => {
      const w = o.w * o.sq, h = o.w * .58, x = o.x - w / 2, y = o.y - h / 2;
      ctx.globalAlpha = o.a;
      ctx.fillStyle = 'oklch(23% 0.02 40)'; ctx.strokeStyle = 'oklch(71% 0.19 45 / .6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'oklch(32% 0.03 40)'; ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h * .66, 4); ctx.fill();
      ctx.fillStyle = 'rgb(255 255 255 / .3)'; ctx.fillRect(x + 10, y + h * .8, w * .5, 4);
      const q = o.w * .24; if (o.im.naturalWidth) ctx.drawImage(o.im, x - q * .4, y - q * .4, q, q * o.im.naturalHeight / o.im.naturalWidth);
      ctx.fillStyle = '#1b1210'; ctx.font = `700 ${Math.max(11, q * .36)}px Geist, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.rank + 1, x + q * .1, y + q * .06);
      ctx.globalAlpha = 1;
    });
  };
  scrub.addEventListener('input', draw);
  new ResizeObserver(draw).observe(cv);
}

// ---------- The Cube: drag, arrow keys or the six buttons turn it ----------
(() => {
  const stage = document.querySelector('.cube-stage'); if (!stage) return;
  const cube = stage.querySelector('.cube-3d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const picks = [...document.querySelectorAll('.cube-picks button')], notes = [...document.querySelectorAll('.cube-note > div')];
  // the turn that brings each side to the front, and which way each side points
  const TO = { suitcase: [0, 0], lotus: [0, -90], friends: [0, 180], bangkok: [0, 90], words: [-90, 0], map: [90, 0] };
  const N = { suitcase: [0, 0, 1], lotus: [1, 0, 0], friends: [0, 0, -1], bangkok: [-1, 0, 0], words: [0, -1, 0], map: [0, 1, 0] };
  const rad = Math.PI / 180;
  let x = -26, y = -38, tx = x, ty = y, vx = 0, vy = 0, drag = null, raf = 0, front = '';
  const show = k => {
    if (k === front) return; front = k;
    picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.side === k)); notes.forEach(n => { n.hidden = n.dataset.note !== k; });
  };
  function paint() {
    cube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
    const cy = Math.cos(y * rad), sy = Math.sin(y * rad), cx = Math.cos(x * rad), sx = Math.sin(x * rad);
    for (const k in N) {
      const [a, b, c] = N[k], X = a * cy + c * sy, z1 = -a * sy + c * cy, Y = b * cx - z1 * sx, Z = b * sx + z1 * cx;
      const light = Math.max(0, X * -.35 + Y * -.62 + Z * .7);
      cube.querySelector(`.cf-${k}`).style.setProperty('--dim', (.42 * (1 - Math.min(1, light * 1.25))).toFixed(3));
      N[k].z = Z;
    }
  }
  const nearest = () => Object.keys(N).reduce((a, b) => (N[b].z > N[a].z ? b : a));
  function loop() {
    raf = 0;
    if (!drag) {
      if (Math.abs(vx) + Math.abs(vy) > .02) { tx = Math.max(-90, Math.min(90, tx + vx)); ty += vy; vx *= .9; vy *= .9; }
      x += (tx - x) * (still ? 1 : .12); y += (ty - y) * (still ? 1 : .12);
    } else { x = tx; y = ty; }
    paint(); if (drag || Math.abs(vx) + Math.abs(vy) > .02) show(nearest());
    if (drag || Math.abs(vx) + Math.abs(vy) > .02 || Math.abs(tx - x) + Math.abs(ty - y) > .05) go();
  }
  const go = () => { raf = raf || requestAnimationFrame(loop); };
  stage.addEventListener('pointerdown', e => { if (e.button) return; drag = [e.clientX, e.clientY]; tx = x; ty = y; vx = vy = 0; stage.setPointerCapture(e.pointerId); go(); });
  stage.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY];
    vy = dx * .45; vx = -dy * .45; ty += vy; tx = Math.max(-90, Math.min(90, tx + vx)); stage.classList.add('used');
  });
  const end = () => { if (!drag) return; drag = null; const cap = v => (still ? 0 : Math.max(-6, Math.min(6, v))); vx = cap(vx); vy = cap(vy); go(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => stage.addEventListener(t, end));
  stage.addEventListener('keydown', e => {
    const d = { ArrowLeft: [0, 30], ArrowRight: [0, -30], ArrowUp: [-30, 0], ArrowDown: [30, 0] }[e.key]; if (!d) return;
    e.preventDefault(); vx = vy = 0; tx = Math.max(-90, Math.min(90, tx + d[0])); ty += d[1]; stage.classList.add('used'); go();
    const ox = x, oy = y; x = tx; y = ty; paint(); show(nearest()); x = ox; y = oy; paint();
  });
  picks.forEach(b => b.addEventListener('click', () => {
    const [a, c] = TO[b.dataset.side]; vx = vy = 0; tx = a; ty = c + Math.round((y - c) / 360) * 360;
    if (a === 0) { tx = -12; ty -= 14; } else tx = a * .82;
    show(b.dataset.side); stage.classList.add('used'); go();
  }));
  paint(); show('suitcase');
})();
