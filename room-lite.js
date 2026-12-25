/* A CSS-only 3D room with the same controls as room.js.
   Used when WebGL or three.js is blocked, so nobody lands on a flat page. */
window.Room = window.Room || (function () {
  const C = window.CONTENT, U = 50, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const why = !window.THREE ? 'the 3D library was blocked' : window.RoomFail || 'WebGL is off in this browser';
  console.info('Light room in use: ' + why);
  // Z draws everything 3x larger, then shrinks it, so close-ups stay sharp
  const Z = window.CSS && CSS.supports('zoom', '3') ? 3 : 1, root = document.createElement('div'), cam = document.createElement('div'), world = document.createElement('div');
  root.id = 'lite'; cam.className = 'cam'; world.className = 'world'; world.style.zoom = Z; cam.append(world); root.append(cam); document.getElementById('scene').after(root); document.getElementById('scene').hidden = true;

  /* ---------- helpers: units match room.js, y is up ---------- */
  const at = (x, y, z) => `translate3d(${x * U}px,${-y * U}px,${z * U}px)`;
  function el(parent, w, h, tf, css, html) {
    const e = document.createElement('div'); e.style.cssText = `width:${w * U}px;height:${h * U}px;margin:${-h * U / 2}px 0 0 ${-w * U / 2}px;transform:${tf};${css || ''}`;
    if (html) e.innerHTML = html; parent.append(e); return e;
  }
  function group(key, x, y, z) { const g = document.createElement('div'); g.className = 'g'; g.style.transform = at(x, y, z); if (key) g.dataset.key = key; world.append(g); return g; }
  const shade = (c, a) => `background:linear-gradient(rgba(${a > 0 ? '255,240,215' : '0,8,14'},${Math.abs(a)}),rgba(${a > 0 ? '255,240,215' : '0,8,14'},${Math.abs(a)})),${c};`;
  // x,y,z = centre of the base
  function box(p, x, y, z, w, h, d, c, r = 2) {
    const m = at(x, y + h / 2, z), s = `border-radius:${r}px;`;
    el(p, w, h, `${m} translateZ(${d * U / 2}px)`, shade(c, -0.12) + s);
    el(p, d, h, `${m} rotateY(90deg) translateZ(${w * U / 2}px)`, shade(c, -0.4) + s);
    el(p, w, d, `${m} rotateX(90deg) translateZ(${h * U / 2}px)`, shade(c, 0.1) + s);
  }
  const disc = (p, x, y, z, r, css) => el(p, r * 2, r * 2, `${at(x, y, z)} rotateX(90deg)`, 'border-radius:50%;' + css);
  const sprite = (p, x, y, z, w, h, css, html) => { const s = el(p, w, h, `${at(x, y, z)} rotateY(var(--by)) rotateX(var(--bx))`, css, html); return s; };

  /* ---------- shell ---------- */
  const wood = '#8a4f2b', dark = '#1c2226', cream = '#e9dfcb', coral = '#e2664f', brass = '#d7a24a';
  const shell = group(null, 0, 0, 0);
  el(shell, 10, 8, at(0, 0, 0) + ' rotateX(90deg)', 'background:radial-gradient(circle at 62% 45%,rgba(255,190,110,.5),rgba(5,16,22,.62) 78%),repeating-linear-gradient(90deg,#8d5026 0 40px,#7d4520 40px 41px,#97582c 41px 82px,#6f3c1b 82px 83px)');
  el(shell, 10, 5.2, at(0, 2.6, -4), 'background:radial-gradient(circle at 88% 45%,rgba(255,180,90,.42),transparent 42%),linear-gradient(90deg,#123f4a,#1f5c60)');
  el(shell, 8, 5.2, at(-5, 2.6, 0) + ' rotateY(90deg)', 'background:radial-gradient(circle at 45% 30%,rgba(90,160,255,.38),transparent 50%),linear-gradient(90deg,#0d3440,#113c47)');
  box(shell, 0, -0.3, 0, 10.2, 0.28, 8.2, '#143d45');
  disc(shell, -0.5, 0.03, 0.7, 2.15, `background:radial-gradient(circle,${coral} 0 28%,#f0dcc0 29% 34%,#b6403a 35% 57%,${coral} 58% 79%,#f0dcc0 80% 88%,${coral} 89%)`);

  /* ---------- window, desk, monitor ---------- */
  const sky = '<svg viewBox="0 0 160 95" preserveAspectRatio="none"><path fill="#7d95ba" d="M0 60L22 34 36 46 58 20 80 44 98 28 122 50 140 36 160 52V95H0Z"/><path fill="#f4f8ff" d="M22 34L29 40 24 43 20 40 15 42ZM58 20L68 31 61 34 56 30 48 32ZM98 28L108 37 100 38 92 36ZM140 36L146 41 139 43 134 41Z"/><path fill="#2a4266" d="M0 74L30 52 54 70 86 50 118 72 142 58 160 68V95H0Z"/><path fill="#12233c" d="M0 84L40 72 80 86 120 74 160 82V95H0Z"/><path stroke="#ffe2a6" stroke-width="1.4" stroke-dasharray=".1 5" stroke-linecap="round" d="M44 84H112M52 89H122"/></svg>';
  el(group('away', 0, 0, 0), 4.6, 1.9, at(1.95, 3.2, -3.93), '', '<div class="sky"><i></i>' + sky + '</div>');
  const desk = group('work', -4.2, 0, 0.4);
  for (const z of [-1.5, 1.5]) for (const x of [-0.5, 0.5]) box(desk, x, 0, z, 0.07, 1.1, 0.07, dark);
  box(desk, 0, 1.1, 0, 1.3, 0.09, 3.3, wood); box(desk, -0.3, 1.18, 0, 0.35, 0.04, 0.6, dark); box(desk, -0.34, 1.2, 0, 0.08, 0.3, 0.12, dark);
  box(desk, -0.34, 1.35, 0, 0.06, 1.34, 2.36, dark);
  const mon = el(desk, 2.3, 1.294, at(-0.29, 2.02, 0) + ' rotateY(90deg)', '', window.ridgeArt() + '<b>' + C.name + '</b>'); mon.className = 'mon';
  // the full-page desktop, shown once the camera reaches the screen
  const flat = document.createElement('div'); flat.className = 'flat'; flat.innerHTML = window.ridgeArt() + '<canvas aria-hidden="true"></canvas>'; const swarm = window.flatSwarm(flat.querySelector('canvas')); let kind = 'name', stage = [0.5, 0.44, 1, 1];
  function arrange() { const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, PW = 2.3, PH = PW * 9 / 16, u = Math.max(W / PW, H / PH), vw = W / u, vh = H / u, fw = stage[2] * vw, fh = stage[3] * vh, nm = kind === 'name', tall = nm && fw / fh < 1.1; swarm.shape(kind, tall); swarm.place((stage[0] - 0.5) * vw, (0.5 - stage[1]) * vh, Math.min(1, fw * 0.92 / (PW * (tall ? 0.62 : nm ? 0.84 : 0.8)), fh * 0.9 / (PH * 0.72))); }
  box(desk, 0.25, 1.2, 0.05, 0.36, 0.05, 1.05, cream); box(desk, 0.3, 1.2, 1, 0.16, 0.18, 0.16, coral); box(desk, -0.05, 1.2, 1.35, 0.3, 0.16, 0.42, '#3f7fd0');
  const chair = group('chair', -2.95, 0, -1.75); box(chair, 0, 0.05, 0, 0.12, 0.6, 0.12, dark); box(chair, 0, 0.62, 0, 0.75, 0.13, 0.75, coral); box(chair, 0.32, 0.75, 0, 0.1, 0.8, 0.7, coral);

  /* ---------- books ---------- */
  const shelf = group(null, -3, 0, -3.6); box(shelf, 0, 0.1, 0, 2.5, 1.05, 0.6, wood);
  el(shelf, 2.3, 0.85, at(0, 0.62, 0.31), 'background:repeating-linear-gradient(90deg,#d9584a 0 7px,#efc14a 7px 12px,#3f7fd0 12px 20px,#efe5d2 20px 25px,#4fa36c 25px 33px,#8d6bb8 33px 39px);border-top:8px solid #2c170b');


  /* ---------- console ---------- */
  const cons = group(null, 1.95, 0, -3.45); box(cons, 0, 0.23, 0, 4.3, 0.78, 0.8, '#9c5a32');
  for (const x of [-1.42, 0, 1.42]) el(cons, 1.3, 0.6, at(x, 0.62, 0.42), 'border:1px solid rgba(40,18,8,.6);border-radius:3px');
  const deck = group('music', 0.75, 1.01, -3.4); box(deck, 0, 0, 0, 1.15, 0.16, 0.72, cream);
  const rec = disc(deck, -0.15, 0.2, 0, 0.32, ''); rec.className = 'rec'; rec.innerHTML = '<i></i>';
  el(deck, 0.05, 0.46, at(0.36, 0.23, 0) + ' rotateX(90deg) rotateZ(14deg)', 'background:#c9cfd2');
  const spk = group('music', 2.1, 1.01, -3.4); box(spk, 0, 0, 0, 0.5, 0.78, 0.46, dark); el(spk, 0.34, 0.34, at(0, 0.26, 0.24), `border:3px solid ${brass};border-radius:50%`); el(spk, 0.18, 0.18, at(0, 0.58, 0.24), `border:3px solid ${brass};border-radius:50%`);
  const cup = group(null, 3.3, 1.01, -3.4); box(cup, 0, 0, 0, 0.34, 0.16, 0.34, dark); sprite(cup, 0, 0.5, 0, 0.62, 0.68, '', '<div class="cup"></div>');
  const lamp = group('lamp', 4.35, 0, -2.2); disc(lamp, 0, 0.04, 0, 0.27, `background:${brass}`); box(lamp, 0, 0, 0, 0.05, 2.4, 0.05, brass); sprite(lamp, 0, 2.6, 0, 0.9, 0.55, '', '<div class="shade"></div>');
  const plant = group(null, -4.2, 0, 3.05); box(plant, 0, 0, 0, 0.55, 0.55, 0.55, cream);
  for (let i = 0; i < 9; i++) sprite(plant, 0, 1.05, 0, 0.24, 1.05, `background:linear-gradient(${['#57a86b', '#3f8f5c'][i % 2]},#1f5a3c);border-radius:100% 100% 40% 40%;transform-origin:50% 100%;rotate:${(i - 4) * 19}deg`);


  /* ---------- toy car ---------- */
  const car = group('garage', 0, 0, 0), flag = group(null, 0, 0, 0); flag.style.display = 'none'; flag.style.pointerEvents = 'none';
  const solid = (y, z, w, h, d, c, r = 3) => { const m = at(0, y + h / 2, z), q = `border-radius:${r}px;`; for (const [deg, len, off, a] of [[0, w, d, -0.12], [90, d, w, -0.3], [180, w, d, -0.35], [270, d, w, -0.2]]) el(car, len, h, `${m} rotateY(${deg}deg) translateZ(${off * U / 2}px)`, shade(c, a) + q); el(car, w, d, `${m} rotateX(90deg) translateZ(${h * U / 2}px)`, shade(c, 0.12) + q); };
  disc(car, 0, 0.045, 0, 0.5, 'background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent)');
  el(car, 0.9, 1.2, `${at(0, 0.05, 1.05)} rotateX(90deg)`, 'background:linear-gradient(0deg,transparent,rgba(255,226,160,.5));clip-path:polygon(30% 0,70% 0,100% 100%,0 100%);scale:1 -1');
  // the 911: two drawn side panels with strips bent over the top between them, in metres
  car.style.setProperty('--car', '#f7b500'); const Q = 0.205, bodyLine = [[0.03, 0.34], [0.1, 0.52], [0.4, 0.66], [0.95, 0.8], [1.4, 0.86], [2.6, 0.9], [3.4, 0.94], [4.1, 0.86], [4.42, 0.78], [4.5, 0.5]], cabLine = [[1.35, 0.86], [2.1, 1.25], [2.5, 1.3], [3.05, 1.22], [3.7, 1.0], [4.05, 0.88]];
  const strip = (pts, w, fill) => pts.slice(1).forEach((b, i) => { const a = pts[i], y = (a[1] + b[1]) / 2 * Q, z = (2.27 - (a[0] + b[0]) / 2) * Q, dz = -(b[0] - a[0]), dy = -(b[1] - a[1]); el(car, w, Math.hypot(dz, dy) * Q * 1.06, `${at(0, y, z)} rotateX(${Math.atan2(dz, dy) * 180 / Math.PI}deg)`, fill(i)); });
  const line = p => p.map(q => `${q[0] * 100},${(1.4 - q[1]) * 100}`).join(' '), sideArt = (s, x, inner) => el(car, 4.54 * Q, 1.4 * Q, `${at(s * x, 0.7 * Q, 0)} rotateY(90deg)`, '', `<svg viewBox="0 0 454 140" style="display:block;width:100%;height:100%">${inner}</svg>`);
  for (const s of [-1, 1]) {
    sideArt(s, 0.186, `<path style="fill:var(--car)" d="M${line(bodyLine).replace(/ /g, 'L')}L448 118H395A41 41 0 0 0 305 118H145A41 41 0 0 0 55 118H8Z"/><path fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1.5" d="M155 58L160 112H262L268 54M236 66H252"/><path fill="#111" d="M288 62h7l-7 28h-7Z"/><ellipse cx="42" cy="78" rx="19" ry="8" fill="#f4f6f2" stroke="#222"/><rect x="418" y="64" width="26" height="5" fill="#ff4a3a"/>`);
    sideArt(s, 0.142, `<path style="fill:var(--car)" d="M${line(cabLine).replace(/ /g, 'L')}Z"/><path fill="#0d1b21" d="M160 47L208 20Q250 12 296 24L325 44Z"/><path style="stroke:var(--car)" stroke-width="3" d="M266 14V46"/>`);
    for (const L of [1.0, 3.45]) el(car, 0.146, 0.146, `${at(s * 0.194, 0.073, (2.27 - L) * Q)} rotateY(90deg)`, '', '<svg viewBox="-50 -50 100 100" style="display:block;width:100%;height:100%"><circle r="50" fill="#0d0f10"/><circle r="36" fill="#22262a" stroke="#c8cdd0" stroke-width="3"/><path stroke="#9aa0a4" stroke-width="5" d="M0 0L0-35M0 0L33-11M0 0L21 28M0 0L-21 28M0 0L-33-11"/><circle r="7" fill="#c8cdd0"/></svg>');
  }
  strip(bodyLine, 0.374, i => i === 0 ? 'background:#16191b' : i === 8 ? 'background:linear-gradient(#ff4a3a 14%,#222 15% 20%,transparent 21%),var(--car)' : shade('var(--car)', 0.02 + (i % 3) * 0.05)); strip(cabLine, 0.286, i => i === 0 || i === 3 ? 'background:linear-gradient(#0d1b21,#24424d);border:solid var(--car);border-width:0 1px' : shade('var(--car)', 0.14));
  const wingEl = el(car, 0.28, 0.055, '', shade('var(--car)', 0.1)), setWing = k => { wingEl.style.transform = `${at(0, (0.93 + 0.12 * k) * Q, (2.27 - 4.26) * Q)} rotateX(${84 - k * 6}deg)`; }; setWing(0);
  disc(flag, 0, 0.06, 0, 0.45, 'border:3px solid #ffd98a;background:rgba(255,217,138,.25);box-shadow:0 0 14px #ffd98a'); sprite(flag, 0, 0.75, 0, 0.8, 1.4, 'background:linear-gradient(0deg,rgba(255,217,138,.6),transparent)');

  /* ---------- barbell ---------- */
  const gym = group('skills', 2.95, 0, 1.75); box(gym, 0, 0, 0.35, 3.9, 0.05, 2.3, '#20272b');
  for (const s of [-1, 1]) { box(gym, s * 0.75, 0.05, -0.25, 0.12, 0.08, 0.7, coral); box(gym, s * 0.75, 0.05, -0.25, 0.1, 0.85, 0.1, coral); }
  const bar = document.createElement('div'); bar.className = 'g lift'; bar.style.transform = at(0, 0.98, -0.25); gym.append(bar);
  box(bar, 0, -0.03, 0, 3.6, 0.06, 0.06, '#c9cfd2');
  const plates = C.skills.map((s, i) => { const r = 0.27 + s.kg * 0.0075; return { slot: 0, on: false, pair: [-1, 1].map(side => {
    const g = document.createElement('div'); g.className = 'g plate'; gym.append(g);
    for (let k = 0; k < 4; k++) el(g, r * 2, r * 2, `translateZ(${(k - 1.5) * 1.5}px)`, `border-radius:50%;background:radial-gradient(circle,#c9cfd2 0 16%,rgba(0,0,0,.25) 17% 19%,transparent 20% 62%,rgba(0,0,0,.18) 63% 67%,transparent 68%),${s.color};${k < 3 ? 'filter:brightness(.7)' : ''}`);
    return { g, side, i }; }) }; });
  function setPlate(q) { for (const o of q.pair) o.g.style.transform = q.on ? `${at(o.side * (1.1 + q.slot * 0.1), 0.98 + up, -0.25)} rotateX(0deg) rotateY(90deg)` : `${at(o.side * 0.95, 0.12 + (C.skills.length - 1 - o.i) * 0.1, 0.95)} rotateX(90deg) rotateY(0deg)`; }
  let up = 0; plates.forEach(setPlate);


  /* ---------- camera ---------- */
  const slim = f => f === 'garage' || f === 'drive';
  const views = { hero: [-82, -4, [-4.46, 1.95, 0.4], 4.4], desk: [-90, 0, [-4.46, 2.02, 0.4], 9], away: [0, -2, [1.95, 3.15, -3.9], 2.3], garage: [-46, -14, [-0.5, 0.17, 0.7], 8.5], drive: [0, -46, [0, 0, 0.1], 1.05], home: [-37, -20, [-0.2, 2.0, -0.3], 1], skills: [-22, -22, [2.95, 0.8, 1.5], 2.7], music: [-20, -30, [0.95, 1.2, -3.4], 4.6] };
  const anchorAt = { work: [-4.3, 2.85, 0.4], garage: [-0.5, 0.6, 0.7], skills: [2.95, 1.35, 1.5], music: [0.6, 1.4, -3.4], away: [2.4, 3.6, -3.8] }, marks = {};
  for (const k in anchorAt) marks[k] = el(world, 0, 0, at(...anchorAt[k]), 'pointer-events:none');
  let focus = 'hero', dyaw = 0, dpitch = 0, mx = 0, my = 0, ready = calm, paused = false, down = null, moved = false, onPick = () => {}, onHover = () => {}, onFrame = () => {}, onSpin = () => {}, hov = null;
  let trip = null; const riding = () => trip && focus === 'hero', near = () => riding() ? (trip.t < 0.5 ? trip.a : trip.b) : focus;
  function show() { const n = near(); root.dataset.focus = n; root.classList.toggle('dim', n === 'hero' || n === 'desk'); flat.classList.toggle('on', n === 'desk' && (!riding() || trip.a === trip.b || trip.t < 0.15 || trip.t > 0.85)); }
  function place() {
    let v = pose(riding() ? trip.a : focus); if (riding() && trip.t > 0) { const b = pose(trip.b), t = trip.t; v = v.map((n, i) => i === 2 ? Math.exp(Math.log(n) + (Math.log(b[2]) - Math.log(n)) * t) : n + (b[i] - n) * t); }
    const [y, p, s, cx, cy, tx, ty, tz] = v; world.style.setProperty('--by', -y + 'deg'); world.style.setProperty('--bx', -p + 'deg');
    cam.style.transform = `translate3d(${cx}px,${cy}px,0) scale3d(${s / Z},${s / Z},${1 / Z}) rotateX(${p}deg) rotateY(${y}deg) translate3d(${-tx * U * Z}px,${ty * U * Z}px,${-tz * U * Z}px)`;
  }
  function pose(focus) {
    const ride = riding(), W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, sm = W <= 760, home = focus === 'home', hero = focus === 'hero', desk = focus === 'desk', v = views[focus], side = !home && !hero && !desk && !slim(focus) && !sm;
    const fit = home ? Math.max(Math.min(W * 0.82 / 650, H * 0.8 / 430), 0.62) : hero ? Math.min(W * (sm ? 0.86 : 0.5) / 115, H * 0.6 / 65) / v[3] : desk ? Math.max(W / 115, H / 65) / v[3] : Math.min((side ? W - Math.min(460, W * 0.42) - 40 : W) / 700, H / 640) * (sm ? 0.95 : 1);
    const y = v[0] + (desk ? 0 : home ? dyaw + mx * 4 : mx * 3), p = v[1] + (desk ? 0 : home ? dpitch - my * 2 : -my * 2);
    const cx = W / 2 + (ride && !sm && !hero && !desk ? W * 0.17 : side ? -Math.min(460, W * 0.42) / 2 : hero && !sm ? W * 0.15 : 0), cy = H / 2 - (home || desk ? 0 : sm ? H * (ride ? 0.18 : slim(focus) ? 0.15 : hero ? 0.17 : 0.25) : ride ? 0 : focus === 'drive' ? 130 : focus === 'garage' ? 60 : 0);
    return [y, p, fit * v[3], cx, cy, ...v[2]];
  }
  addEventListener('resize', place);
  const keyOf = e => { const t = e.target.closest && e.target.closest('[data-key]'); return t ? t.dataset.key : null; };
  root.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, last: e.clientX, a: dyaw, b: dpitch }; moved = false; });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }
    if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 7) moved = true; if (moved && focus === 'garage') { onSpin((e.clientX - down.last) / innerWidth * 5); } down.last = e.clientX; if (moved && focus === 'home') { root.classList.add('drag'); dyaw = Math.max(-42, Math.min(32, down.a + dx / innerWidth * 100)); dpitch = Math.max(-22, Math.min(14, down.b - dy / innerHeight * 60)); } }
    else if (focus === 'home' || focus === 'hero') { let k = keyOf(e); if (focus === 'hero' && k !== 'work') k = null; if (k !== hov) { hov = k; root.classList.toggle('hot', !!k); onHover(k); } }
    place();
  });
  addEventListener('pointerup', () => { down = null; root.classList.remove('drag'); });
  addEventListener('pointercancel', () => { down = null; root.classList.remove('drag'); });
  root.addEventListener('click', e => { if (moved || (focus !== 'home' && focus !== 'hero')) return; const k = keyOf(e); if (k && k !== 'chair' && (focus === 'home' || k === 'work')) onPick(k); });
  function tick() { requestAnimationFrame(tick); if (paused || document.hidden) return; if (near() === 'desk') swarm.step(calm); onFrame(); }
  addEventListener('resize', arrange); root.after(flat);

  return {
    lite: true, why, anchors: anchorAt,
    start() { place(); arrange(); root.classList.add('go'); setTimeout(() => { ready = true; }, calm ? 0 : 900); tick(); },
    focus(k) { focus = k; show(); root.classList.remove('ride'); hov = null; root.classList.remove('hot'); place(); arrange(); },
    travel(a, b, t, p) { if (trip && trip.a === a && trip.b === b && trip.t === t && trip.mx === mx && trip.my === my) return; const was = near(); trip = { a, b, t, mx, my }; root.classList.toggle('ride', t > 0); show(); place(); if (near() !== was) arrange(); },
    pickAt(e) { const o = document.elementsFromPoint(e.clientX, e.clientY).find(q => root.contains(q) && q.closest('[data-key]')); return o ? o.closest('[data-key]').dataset.key : null; },
    onSpin(f) { onSpin = f; }, shape(k) { kind = k; arrange(); }, stage(x, y, w, h) { stage = [x, y, w, h]; arrange(); }, wallpaper() {},
    onPick(f) { onPick = f; }, onHover(f) { onHover = f; }, onFrame(f) { onFrame = f; }, repaint() {}, ready: () => ready,

    plate(i, on) { const q = plates[i]; if (!!q.on === !!on) return; if (on) { const used = plates.filter(p => p.on).map(p => p.slot); let s = 0; while (used.includes(s)) s++; q.slot = s; } q.on = on; setPlate(q); },
    car(x, z, a) { car.style.transform = `${at(x, 0, z)} rotateY(${a}rad)`; },
    stop(p) { flag.style.display = p ? '' : 'none'; if (p) flag.style.transform = at(p[0], 0, p[1]); },

    wing: setWing, colour(hex) { car.style.setProperty('--car', hex); },
    lift() { const go = u => { up = u; bar.style.transform = at(0, 0.98 + u, -0.25); plates.filter(q => q.on).forEach(setPlate); }; go(0.95); setTimeout(() => go(0), 1700); },
    spin(on) { rec.classList.toggle('on', on); }, lamp() { root.classList.toggle('off'); }, pause(p) { paused = p; },
    project(k) { const r = marks[k].getBoundingClientRect(); return { x: r.left, y: r.top, W: document.documentElement.clientWidth, H: innerHeight }; }, stats: () => ({ lite: true, why })
  };
})();
