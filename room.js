/* The 3D room. Builds the scene and exposes window.Room for app.js to drive. */
window.Room = (function () {
  const T = window.THREE, C = window.CONTENT;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width:760px)').matches || matchMedia('(pointer:coarse)').matches;
  const canvas = document.getElementById('scene');
  let renderer, light = false;
  try { light = sessionStorage.getItem('light') === '1'; } catch (e) {}
  if (!T || light) { window.RoomFail = 'the graphics driver stopped'; return null; }
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { try { renderer = new T.WebGLRenderer({ canvas }); } catch (e2) { return null; } }
  // if the graphics driver gives up mid-visit, come back in the light room
  canvas.addEventListener('webglcontextlost', () => { try { sessionStorage.setItem('light', '1'); location.reload(); } catch (e) {} });

  T.ColorManagement.legacyMode = false;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.physicallyCorrectLights = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new T.Scene();
  scene.background = new T.Color('#0b2027');
  scene.fog = new T.Fog('#0b2027', 45, 90);
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 80);

  /* ---------- helpers ---------- */
  const mat = (color, rough = 0.8, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: rough }, extra));
  const glow = (color, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });
  function add(parent, geo, m, x = 0, y = 0, z = 0, cast = true) {
    const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
  }
  const box = (w, h, d, r = 0.04) => new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  const cyl = (a, b, h, s = 48) => new T.CylinderGeometry(a, b, h, Math.max(s, 32));
  function group(key, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); if (key) g.userData.key = key; scene.add(g); return g; }
  // textures are drawn at twice their layout size, so signs and screens stay sharp close up
  function paint(w, h, draw, live) {
    const c = document.createElement('canvas'), base = live || (phone ? 1.4 : 2), most = Math.min(renderer.capabilities.maxTextureSize / Math.max(w, h), Math.sqrt((phone ? 6e6 : 17e6) / (w * h))), s0 = seed;
    const g = c.getContext('2d', { willReadFrequently: !!live }); let k = base, last = draw; const fit = () => { c.width = w * k; c.height = h * k; g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); }; fit(); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    // same drawing, more pixels: used when someone zooms in
    t.detail = n => { const nk = Math.max(base, Math.min(base * n, most)); if (nk === k) return; k = nk; fit(); const s = seed; seed = s0; last(g, w, h); seed = s; t.dispose(); t.needsUpdate = true; };
    t.redraw = f => { last = f; f(g, w, h); t.needsUpdate = true; }; t.redo = () => t.redraw(draw);
    return t;
  }
  const DISPLAY = '"Darker Grotesque","Arial Narrow",sans-serif', BODY = 'Figtree,"Segoe UI",sans-serif';
  function wrap(g, text, x, y, max, lh) {
    let line = '';
    for (const w of text.split(' ')) { if (line && g.measureText(line + ' ' + w).width > max) { g.fillText(line, x, y); y += lh; line = w; } else line = line ? line + ' ' + w : w; }
    g.fillText(line, x, y); return y + lh;
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- shell ---------- */
  const floorTex = paint(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 12; i++) for (let j = -1; j < 3; j++) {
      const l = 36 + rnd() * 9, y = j * 420 + (i % 3) * 140, x = i * w / 12;
      g.fillStyle = `hsl(${22 + rnd() * 6} 42% ${l}%)`; g.fillRect(x, y, w / 12, 420);
      g.strokeStyle = 'rgba(40,18,8,.13)'; g.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const gx = x + rnd() * w / 12; g.beginPath(); g.moveTo(gx, y); g.bezierCurveTo(gx + 8, y + 140, gx - 8, y + 280, gx + 3, y + 420); g.stroke(); }
      g.strokeStyle = 'rgba(25,10,4,.75)'; g.lineWidth = 3; g.strokeRect(x, y, w / 12, 420);
    }
  });
  const wallMat = mat('#1f5c66', 0.95), trim = mat('#143d45', 0.7), wood = mat('#8a4f2b', 0.55), dark = mat('#15191c', 0.45), cream = mat('#efe5d2', 0.7), steel = mat('#c9cfd2', 0.28, { metalness: 0.85 }), brass = mat('#d7a24a', 0.3, { metalness: 0.7 });
  add(scene, box(10.4, 0.3, 8.4, 0.06), trim, 0, -0.16, 0, false);
  add(scene, new T.PlaneGeometry(10, 8), mat('#ffffff', 0.55, { map: floorTex }), 0, 0, 0, false).rotation.x = -Math.PI / 2;
  add(scene, box(10.4, 5.4, 0.2, 0.05), wallMat, 0, 2.55, -4.1, false);
  add(scene, box(0.2, 5.4, 8.4, 0.05), wallMat, -5.1, 2.55, 0, false);
  add(scene, box(10, 0.22, 0.06), trim, 0, 0.11, -3.97, false);
  add(scene, box(0.06, 0.22, 8), trim, -4.97, 0.11, 0, false);

  // the rug is real rings, not a picture, so its edges stay clean up close
  add(scene, cyl(2.15, 2.15, 0.035, 160), mat('#b6403a', 1), -0.5, 0.02, 0.7, false);
  [['#d9584a', 0, 74], ['#f0dcc0', 74, 88], ['#b6403a', 88, 150], ['#d9584a', 150, 206], ['#f0dcc0', 206, 226], ['#d9584a', 226, 256]].forEach(([c, r0, r1]) => { add(scene, new T.RingGeometry(r0 / 119, r1 / 119, 160), mat(c, 1), -0.5, 0.0385, 0.7, false).rotation.x = -Math.PI / 2; });

  /* ---------- the window: mountains at dusk, in the middle of the back wall ---------- */
  const city = paint(1536, 640, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#10234a'); s.addColorStop(0.6, '#4a6a9c'); s.addColorStop(1, '#e39a80'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { g.globalAlpha = rnd(); const q = 0.6 + rnd(); g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.45, q, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(1190, 120, 44, 0, 7); g.fill();
    // ridges from far to near, snow on the far two, and a village in the valley
    [['#7d95ba', 250, 190, 1], ['#4a6690', 330, 150, 1], ['#2a4266', 430, 110, 0], ['#12233c', 530, 70, 0]].forEach(([col, y0, amp, snow], n) => {
      const p = []; for (let x = 0; x <= w; x += 4) p.push([x, y0 - amp * (1.02 - 0.6 * Math.abs(Math.sin(x * 0.0061 + n * 2.1)) - 0.25 * Math.abs(Math.sin(x * 0.0163 + n * 4.7)) - 0.11 * Math.abs(Math.sin(x * 0.047 + n)) - 0.05 * Math.abs(Math.sin(x * 0.13 + n * 3)))]);
      g.beginPath(); g.moveTo(0, h); p.forEach(q => g.lineTo(...q)); g.lineTo(w, h); g.fillStyle = col; g.fill();
      if (snow) { g.save(); g.clip(); g.fillStyle = 'rgba(244,248,255,.9)'; g.beginPath(); g.moveTo(0, 0); p.forEach(([x, y], i) => g.lineTo(x, Math.max(y, Math.min(y0 - amp * 0.5 + 12 * Math.sin(i * 0.9) + 9 * Math.sin(i * 2.3), y + 58)))); g.lineTo(w, 0); g.fill(); g.restore(); }
    });
    for (let i = 0; i < 60; i++) { const a = rnd(), x = 480 + a * 620 + rnd() * 40, y = 520 + rnd() * 90; g.fillStyle = 'rgba(255,205,120,.25)'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#ffe2a6'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
  });
  const win = group('away', 1.95, 3.2, -3.98);
  add(win, new T.PlaneGeometry(4.6, 1.917), new T.MeshBasicMaterial({ map: city }), 0, 0, 0.02, false);
  for (const [w, h, x, y] of [[4.8, 0.12, 0, 1], [4.8, 0.12, 0, -1], [0.12, 2.1, -2.35, 0], [0.12, 2.1, 2.35, 0], [0.06, 1.9, -0.78, 0], [0.06, 1.9, 0.78, 0]]) add(win, box(w, h, 0.14), cream, x, y, 0.06);

  /* ---------- desk and the computer ---------- */
  const swarm = window.makeSwarm(T, renderer, phone), PW = swarm.PW, PH = swarm.PH, SX = -4.46, SY = 2.02, SZ = 0.4;
  const desk = group('work', -4.2, 0, 0.4);
  add(desk, box(1.3, 0.09, 3.3), wood, 0, 1.13, 0);
  for (const z of [-1.5, 1.5]) for (const x of [-0.5, 0.5]) add(desk, cyl(0.04, 0.03, 1.1, 12), dark, x, 0.55, z);
  add(desk, box(0.05, PH + 0.05, PW + 0.05, 0.02), dark, -0.29, SY, 0);
  add(desk, cyl(0.045, 0.045, 0.4, 12), dark, -0.37, 1.36, 0); add(desk, box(0.4, 0.025, 0.7), dark, -0.3, 1.19, 0);
  swarm.group.position.set(SX + 4.2, SY, 0); swarm.group.rotation.y = Math.PI / 2; desk.add(swarm.group);
  add(desk, box(0.36, 0.04, 1.05), cream, 0.25, 1.2, 0.05);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) add(desk, box(0.058, 0.03, 0.058, 0.01), (r + k) % 9 ? dark : mat('#ff7a66'), 0.13 + r * 0.075, 1.232, -0.41 + k * 0.076, false);
  add(desk, box(0.13, 0.05, 0.09, 0.025), dark, 0.25, 1.2, -0.72);
  const mug = add(desk, cyl(0.08, 0.07, 0.18), mat('#ff7a66', 0.4), 0.3, 1.27, 1.0); add(mug, new T.TorusGeometry(0.05, 0.015, 8, 20), mug.material, 0, 0, 0.09);
  [['#d9584a', 0.3], ['#efc14a', 0.26], ['#3f7fd0', 0.3]].forEach(([c, w], i) => add(desk, box(w, 0.06, 0.42, 0.01), mat(c), -0.1, 1.21 + i * 0.062, 1.38).rotation.y = i * 0.2);
  // the screen lights the wall behind it, in the colours of the wallpaper
  const halo = add(scene, new T.PlaneGeometry(5.6, 4.4), new T.MeshBasicMaterial({ map: paint(256, 256, g => { const q = g.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.5, 'rgba(255,255,255,.36)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending }), -4.99, SY, SZ, false); halo.rotation.y = Math.PI / 2; halo.raycast = () => {};
  const chair = group(null, -2.95, 0, -1.75); chair.rotation.y = -1.2;
  add(chair, box(0.75, 0.13, 0.75, 0.06), mat('#d9584a', 0.9), 0, 0.72, 0); add(chair, box(0.7, 0.75, 0.11, 0.05), mat('#d9584a', 0.9), 0, 1.25, -0.36);
  add(chair, cyl(0.04, 0.04, 0.55, 12), steel, 0, 0.4, 0);
  for (let i = 0; i < 5; i++) { const l = add(chair, box(0.07, 0.05, 0.42), dark, Math.sin(i * 1.257) * 0.2, 0.12, Math.cos(i * 1.257) * 0.2); l.rotation.y = i * 1.257; }

  // low bookcase
  const shelf = group(null, -3.0, 0, -3.6);
  add(shelf, box(2.5, 0.07, 0.6), wood, 0, 1.12, 0); add(shelf, box(2.5, 0.07, 0.6), wood, 0, 0.12, 0);
  for (const x of [-1.22, 0, 1.22]) add(shelf, box(0.06, 1.05, 0.6), wood, x, 0.6, 0);
  const inks = ['#d9584a', '#efc14a', '#3f7fd0', '#efe5d2', '#4fa36c', '#8d6bb8', '#143d45'];
  for (const s of [-1.12, 0.1]) { let x = s; while (x < s + 0.92) { const w = 0.07 + rnd() * 0.07, h = 0.5 + rnd() * 0.3; add(shelf, box(w, h, 0.4, 0.012), mat(inks[(rnd() * 7) | 0]), x + w / 2, 0.16 + h / 2, 0.02); x += w + 0.008; } }

  /* ---------- console: turntable and trophy ---------- */
  const cons = group(null, 1.95, 0, -3.45);
  add(cons, box(4.3, 0.78, 0.8, 0.05), wood, 0, 0.62, 0);
  for (const x of [-1.08, 0, 1.08]) add(cons, box(1.02, 0.6, 0.03, 0.02), mat('#a3643a', 0.55), x * 1.0, 0.62, 0.41);
  for (const x of [-1.9, 1.9]) add(cons, cyl(0.04, 0.03, 0.24, 10), brass, x, 0.12, 0.2);
  const deck = group('music', 0.75, 1.01, -3.4);
  add(deck, box(1.15, 0.14, 0.72, 0.03), cream, 0, 0.07, 0);
  const label = paint(512, 512, g => { g.fillStyle = '#111416'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#2c3134'; for (let r = 100; r < 250; r += 8) { g.lineWidth = r % 3 ? 1.5 : 3; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } g.fillStyle = '#ff7a66'; g.beginPath(); g.arc(256, 256, 88, 0, 7); g.fill(); g.fillStyle = '#ffd98a'; g.fillRect(200, 196, 112, 24); g.fillStyle = '#111'; g.beginPath(); g.arc(256, 256, 9, 0, 7); g.fill(); });
  const disc = add(deck, cyl(0.31, 0.31, 0.025, 64), [dark, mat('#fff', 0.3, { map: label }), dark], -0.15, 0.17, 0);
  const arm = new T.Group(); arm.position.set(0.38, 0.2, -0.2); deck.add(arm);
  add(arm, cyl(0.05, 0.05, 0.1, 16), steel); add(arm, box(0.022, 0.022, 0.46, 0.01), steel, 0, 0.05, 0.2); add(arm, box(0.05, 0.05, 0.09, 0.01), dark, 0, 0.03, 0.42);
  for (const x of [0.32, 0.44]) add(deck, cyl(0.03, 0.03, 0.05, 14), brass, x, 0.16, 0.28);
  const speaker = add(cons, box(0.5, 0.78, 0.46), dark, 0.15, 1.41, 0.02);
  for (const [r, y] of [[0.17, -0.14], [0.09, 0.2]]) { add(speaker, new T.TorusGeometry(r, 0.02, 10, 36), brass, 0, y, 0.235); add(speaker, new T.CircleGeometry(r, 32), mat('#2b3135', 0.9), 0, y, 0.234, false); }
  const cup = group(null, 3.3, 1.01, -3.4);
  add(cup, box(0.34, 0.16, 0.34, 0.02), dark, 0, 0.08, 0); add(cup, cyl(0.04, 0.1, 0.2, 20), brass, 0, 0.26, 0);
  add(cup, new T.LatheGeometry([[0.03, 0], [0.13, 0.05], [0.19, 0.2], [0.22, 0.4], [0.2, 0.4], [0.16, 0.2], [0.02, 0.08]].map(p => new T.Vector2(...p)), 36), mat('#e8b552', 0.22, { metalness: 0.75, side: T.DoubleSide }), 0, 0.35, 0);
  for (const s of [-1, 1]) add(cup, new T.TorusGeometry(0.1, 0.018, 10, 24), brass, s * 0.22, 0.58, 0);

  /* ---------- barbell ---------- */
  const gym = group('skills', 2.95, 0, 1.75);
  add(gym, box(3.9, 0.06, 2.3, 0.02), mat('#20272b', 0.95), 0, 0.03, 0.35, false);
  for (const s of [-1, 1]) {
    add(gym, box(0.1, 0.85, 0.1, 0.02), mat('#ff7a66', 0.45), s * 0.75, 0.48, -0.25); add(gym, box(0.12, 0.08, 0.7, 0.02), mat('#ff7a66', 0.45), s * 0.75, 0.1, -0.25);
    add(gym, box(0.1, 0.13, 0.05, 0.01), dark, s * 0.75, 0.95, -0.17);
  }
  const bar = new T.Group(); bar.position.set(0, 0.98, -0.25); gym.add(bar);
  add(bar, cyl(0.028, 0.028, 2.0, 16), steel).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { add(bar, cyl(0.05, 0.05, 0.84, 20), steel, s * 1.4, 0, 0).rotation.z = Math.PI / 2; add(bar, cyl(0.085, 0.085, 0.06, 20), steel, s * 1.0, 0, 0).rotation.z = Math.PI / 2; }
  const plates = [];
  C.skills.forEach((s, i) => {
    const r = 0.27 + s.kg * 0.0075, m = mat(s.color, 0.6), pair = [];
    for (const side of [-1, 1]) {
      const p = new T.Group();
      const c = add(p, cyl(r, r, 0.095, 48), m); add(c, new T.TorusGeometry(r * 0.72, 0.018, 8, 48), m, 0, 0.045, 0).rotation.x = Math.PI / 2; add(c, cyl(0.1, 0.1, 0.115, 24), steel);
      gym.add(p); const home = new T.Vector3(side * 0.95, 0.115 + (C.skills.length - 1 - i) * 0.1, 0.95); p.position.copy(home); p.rotation.y = rnd();
      pair.push({ p, side, home });
    }
    plates.push({ pair, on: 0, t: 0, slot: 0 });
  });

  /* ---------- the 911, nose along +z. It arrives a moment after the room ---------- */
  const car = group('garage', -0.5, 0.039, 0.7), auto = window.buildCar(T, renderer, car), under = []; auto.onready = () => { under.forEach(m => { m.visible = true; }); still = 0; };
  const flat = (tex, w, h, z, o, add_) => { const m = add(car, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: o, depthWrite: false, blending: add_ ? T.AdditiveBlending : T.NormalBlending }), 0, 0.012, z, false); m.rotation.x = -Math.PI / 2; m.raycast = () => {}; m.visible = false; under.push(m); return m; };
  flat(paint(64, 64, g => { const q = g.createRadialGradient(32, 32, 6, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), 0.72, 1.25, 0, 0.8);
  flat(paint(64, 64, g => { const q = g.createRadialGradient(32, 62, 2, 32, 62, 56); q.addColorStop(0, 'rgba(255,226,160,1)'); q.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(22, 64); g.lineTo(0, 0); g.lineTo(64, 0); g.lineTo(42, 64); g.fill(); }), 1.0, 1.4, 1.15, 0.09, true).rotation.z = Math.PI;
  add(car, box(0.7, 0.6, 1.2), new T.MeshBasicMaterial({ visible: false }), 0, 0.3, 0, false);
  const flag = new T.Group(); flag.visible = false; scene.add(flag);
  const ringM = new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0.9 });
  add(flag, new T.TorusGeometry(0.42, 0.03, 10, 48), ringM, 0, 0.06, 0, false).rotation.x = Math.PI / 2;
  const beam = add(flag, new T.CylinderGeometry(0.4, 0.4, 1.5, 40, 1, true), new T.MeshBasicMaterial({ map: paint(4, 64, g => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, 'rgba(255,217,138,0)'); q.addColorStop(1, 'rgba(255,217,138,.75)'); g.fillStyle = q; g.fillRect(0, 0, 4, 64); }), transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), 0, 0.8, 0, false);
  flag.traverse(o => { o.raycast = () => {}; });

  /* ---------- lamp, plant ---------- */
  const lamp = group('lamp', 4.35, 0, -2.2);
  add(lamp, cyl(0.24, 0.27, 0.06), brass, 0, 0.03, 0); add(lamp, cyl(0.025, 0.025, 2.5, 12), brass, 0, 1.3, 0);
  const shade = add(lamp, new T.CylinderGeometry(0.24, 0.42, 0.5, 40, 1, true), new T.MeshStandardMaterial({ color: '#ffe3b0', emissive: '#ffb45e', emissiveIntensity: 0.9, side: T.DoubleSide }), 0, 2.6, 0, false);
  const plant = group(null, -4.2, 0, 3.05);
  add(plant, cyl(0.36, 0.26, 0.55), cream, 0, 0.28, 0); add(plant, cyl(0.33, 0.33, 0.02), mat('#3a2418'), 0, 0.55, 0);
  const leaf = new T.SphereGeometry(1, 14, 10); leaf.scale(0.17, 0.02, 0.5); leaf.translate(0, 0, 0.5);
  for (let i = 0; i < 17; i++) { const l = add(plant, leaf, mat(['#3f8f5c', '#2f7550', '#57a86b'][i % 3], 0.6), 0, 0.6 + i * 0.045, 0); l.rotation.set(-0.25 - (i / 17) * 0.95, i * 2.4, 0, 'YXZ'); l.scale.setScalar(1.05 - i * 0.022); }
  const poster = paint(420, 600, g => { g.fillStyle = '#efc14a'; g.fillRect(0, 0, 420, 600); g.fillStyle = '#d9584a'; g.beginPath(); g.arc(210, 250, 140, 0, 7); g.fill(); g.fillStyle = '#143d45'; g.beginPath(); g.moveTo(0, 600); g.lineTo(0, 420); g.lineTo(150, 270); g.lineTo(260, 380); g.lineTo(330, 320); g.lineTo(420, 420); g.lineTo(420, 600); g.fill(); g.fillStyle = '#efe5d2'; g.font = `900 58px ${DISPLAY}`; g.fillText('One more rep', 32, 560); });
  const pos1 = group(null, -3.0, 2.55, -3.97); add(pos1, box(1.02, 1.42, 0.05), dark); add(pos1, new T.PlaneGeometry(0.94, 1.34), mat('#fff', 0.8, { map: poster }), 0, 0, 0.03, false);

  /* ---------- lights ---------- */
  const amb = new T.HemisphereLight('#9cc7d6', '#6b3a28', 1.15); scene.add(amb);
  const key = new T.SpotLight('#ffd3a1', 430, 30, 0.62, 0.7, 2); key.position.set(4.5, 9.5, 6.5); key.target.position.set(-0.6, 0.5, -0.8);
  key.castShadow = true; key.shadow.mapSize.setScalar(phone ? 1024 : 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; scene.add(key, key.target);
  const point = (c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
  const lampL = point('#ffae5c', 26, 9, 4.2, 2.6, -2.1), moon = point('#7fb2ff', 14, 9, 1.95, 3.4, -2.6), monL = point('#7fd6e0', 7, 6, -3.4, 2.1, 0.4);
  const level = { room: 0, lamp: 0, mon: 0 }, want = { room: 0, lamp: 0, mon: 0 };

  /* ---------- dust ---------- */
  const dot = paint(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.4, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const dn = 90, dp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) dp.set([-4.5 + rnd() * 9, rnd() * 5, -3.5 + rnd() * 7], i * 3);
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ size: 0.024, map: dot, color: '#ffe2b8', transparent: true, opacity: 0.3, depthWrite: false })); dust.raycast = () => {}; scene.add(dust);

  /* ---------- camera ---------- */
  // hero: the computer in the dark. desk: the screen fills the page. home: the whole room. The rest are close-ups.
  const V = (x, y, z) => new T.Vector3(x, y, z), slim = f => f === 'drive', onScreen = f => f === 'hero' || f === 'desk';
  const views = {
    home: [V(9.2, 6.9, 12.0), V(-0.15, 1.95, -0.5)], drive: [V(0.3, 9.4, 9.6), V(0, 0, 0.1)], garage: [V(0.95, 0.66, 2.05), V(-0.5, 0.17, 0.7)],
    skills: [V(4.7, 2.7, 6.6), V(2.95, 0.72, 1.8)], music: [V(1.55, 2.75, -0.6), V(0.75, 1.15, -3.4)], away: [V(1.95, 2.9, 2.6), V(1.95, 3.1, -4)]
  };
  const anchors = { work: V(-4.3, 2.85, 0.4), garage: V(-0.5, 0.6, 0.7), skills: V(2.95, 1.35, 1.5), music: V(0.6, 1.4, -3.4), away: V(2.4, 3.6, -3.8) };
  let above = false, orbit = 0, focus = 'hero', W = 1, H = 1, yaw = 0, pitch = 0, yawT = 0, pitchT = 0, mx = 0, my = 0, shX = 0, shY = 0, boot = calm ? 1 : 0;
  const cp0 = V(1.6, 2.9, 2.6), cl = V(-4.4, 2.0, 0.4), tp = V(0, 0, 0), tl = V(0, 0, 0), sph = new T.Spherical(), LENS = 2 * Math.tan(16 * Math.PI / 180);
  // the part of the screen that shows: all of it, with its frame, or on a phone as much as fills the page
  const seen = () => { if (window.Glass().framed) return [PW, PH]; const a = W / H, h = Math.min(PH, PW / a) * 0.97; return [h * a, h]; };
  // on the scroll journey the camera is somewhere between two stops: trip = { a, b, t }
  let trip = null, near = 'hero'; const tp2 = V(0, 0, 0), tl2 = V(0, 0, 0), riding = () => trip && focus === 'hero', place = () => riding() ? (trip.t < 0.5 ? trip.a : trip.b) : focus;
  function target() {
    if (!riding()) return pose(focus); if (trip.a === trip.b) return pose(trip.a);
    pose(trip.b); tp2.copy(tp); tl2.copy(tl); pose(trip.a); tp.lerp(tp2, trip.t); tl.lerp(tl2, trip.t); if (trip.a !== 'hero') tp.y += Math.sin(trip.t * Math.PI) * 0.4;
  }
  // moves the subject out from behind the text or panel
  function offset(f) {
    const small = W <= 760; if (f === 'desk') return [0, 0]; if (f === 'hero') return small ? [0, H * 0.17] : [-W * 0.15, 0]; if (riding() && f !== 'home') return small ? [0, H * 0.2] : [-W * 0.17, 0];
    if (f === 'home') return [W * (small ? 0.07 : 0.005), 0]; if (f === 'garage' && small) return [0, H * 0.22]; if (f === 'drive') return [0, H * (above ? 0.17 : small ? 0.26 : 0.27)]; return small ? [0, H * 0.27] : [Math.min(460, W * 0.42) / 2, 0];
  }
  function pose(focus) {
    const a = W / H, small = W <= 760, v = views[focus];
    const g = window.Glass(); if (focus === 'desk' && g.framed) { const vh = PH * H / g.h, y = SY + ((g.y + g.h / 2) / H - 0.5) * vh; tl.set(SX, y, SZ); tp.set(SX + vh / LENS, y, SZ); return; }
    if (focus === 'desk') { tl.set(SX, SY, SZ); tp.set(SX + seen()[1] / LENS, SY, SZ); return; }
    if (focus === 'hero') { const d = Math.max((small ? 2.5 : 4.4) / a, 2.2) / LENS; tl.set(SX, small ? 1.98 : 1.93, SZ); tp.set(0.96, 0.1, small ? 0.1 : 0.27).normalize().multiplyScalar(d).add(tl); if (!calm) { tp.z -= mx * 0.28; tp.y -= my * 0.14; } return; }
    // driving: right behind the car, unless asked for the view from above
    if (focus === 'drive' && !above) { const s = Math.sin(car.rotation.y), c = Math.cos(car.rotation.y), d = small ? 3.1 : 2.05; tl.set(car.position.x + s * 0.55, 0.22, car.position.z + c * 0.55); tp.set(Math.max(-4.6, car.position.x - s * d), small ? 1.3 : 0.92, Math.max(-3.7, car.position.z - c * d)); return; }
    tl.copy(v[1]); tp.copy(v[0]).sub(v[1]);
    if (focus === 'home') { tp.multiplyScalar(T.MathUtils.clamp(2.24 / a, 1.1, 3.05)); sph.setFromVector3(tp); sph.theta += T.MathUtils.clamp(yaw + (riding() ? orbit : 0), -0.7, 0.78) + mx * 0.05; sph.phi = T.MathUtils.clamp(sph.phi + pitch + my * 0.03, 0.55, 1.45); tp.setFromSpherical(sph); tl.y -= a < 1 ? 0.6 : 0.3; }
    else { if (small && focus === 'garage') tp.set(0.55, 0.62, 1.75); const usable = slim(focus) || small ? a : a * 0.62, wantA = { drive: 2.75, garage: 1.08, skills: 1.4, away: 1.3 }[focus] || 1; tp.multiplyScalar(T.MathUtils.clamp(wantA / usable, 1, 2.6) * (small && !slim(focus) ? 1.1 : 1)); if (!calm) { const m = focus === 'garage' ? 0.4 : 1; tp.x += mx * 0.12 * m; tp.y -= my * 0.08 * m; } }
    tp.add(tl);
  }

  /* ---------- what the swarm is forming, and where on the screen ---------- */
  let kind = 'name', stage = [0.5, 0.44, 1, 1];
  function arrange() {
    const at = place(), full = at !== 'desk', [vw, vh] = full ? [PW, PH] : seen(), r = full ? [0.5, 0.43, 1, 1] : stage, fw = r[2] * vw, fh = r[3] * vh, k = full ? 'name' : kind, isName = k === 'name', tall = isName && fw / fh < 1.1;
    swarm.shape(k, tall); swarm.place((r[0] - 0.5) * vw, (0.5 - r[1]) * vh, Math.min(1, fw * 0.92 / (PW * (tall ? 0.62 : isName ? 0.84 : 0.8)), fh * 0.9 / (PH * 0.72)), vw);
  }

  /* ---------- post ---------- */
  // quality: 0 bloom, 1 no bloom, 2 fewer pixels while moving. Drops by itself if the page stutters.
  // Once the camera settles, tiers 1 and 2 redraw at full sharpness (rest), as far as the machine can manage.
  // Limits are in total pixels, so zooming the browser in never costs sharpness.
  const caps = [8.3e6, 2.6e6, 1.9e6]; let full = 1, floor = 1, cut = 1, rest = 1, zm = 1, zx = 0, zy = 0, detail = 1, still = 0, sharp = false, slowS = 0.016, sharpN = 0; const dbg = renderer.getContext().getExtension('WEBGL_debug_renderer_info');
  const gpu = dbg ? String(renderer.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  let composer = null, tier = phone || /Intel|SwiftShader|Mali|Adreno/i.test(gpu) ? 1 : 0;
  function size() {
    W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; const dpr = devicePixelRatio || 1, within = b => Math.sqrt(b / (W * H));
    full = Math.min(Math.max(dpr, phone ? 1 : 1.5), within(8.3e6)); floor = Math.min(dpr, within(phone ? 1.3e6 : 3.7e6)); rest = Math.max(floor, full * cut);
    const pr = tier === 0 ? full : sharp ? rest : Math.min(dpr, within(caps[tier])), bloomOn = tier === 0;
    renderer.setPixelRatio(pr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); composer = null; }
    if (bloomOn) {
      const rt = new T.WebGLRenderTarget(W * pr, H * pr, { type: T.HalfFloatType }); rt.samples = 4;
      composer = new T.EffectComposer(renderer, rt); composer.addPass(new T.RenderPass(scene, camera));
      composer.addPass(new T.UnrealBloomPass(new T.Vector2(W / 2, H / 2), 0.32, 0.6, 0.82)); composer.addPass(new T.ShaderPass(T.GammaCorrectionShader));
    }
  }
  const fine = [poster, city, floorTex, label];
  size(); addEventListener('resize', () => { cut = 1; size(); arrange(); });

  /* ---------- pointer ---------- */
  const ray = new T.Raycaster(), ndc = new T.Vector2(), glass = new T.Plane(V(1, 0, 0), -SX), hit = V(0, 0, 0); let down = null, onPick = () => {}, onHover = () => {}, onSpin = () => {}, hovered = null, px0 = 0, py0 = 0;
  const aim = e => { ndc.set((e.clientX - zx) / W * zm * 2 - 1, 1 - (e.clientY - zy) / H * zm * 2); ray.setFromCamera(ndc, camera); };
  function pick(e) { aim(e); const h = ray.intersectObjects(scene.children, true)[0]; let o = h && h.object; while (o && !o.userData.key) o = o.parent; return o ? o.userData.key : null; }
  // the cursor pushes the particles, wherever it is on the page
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } if (!onScreen(place())) return; aim(e); if (ray.ray.intersectPlane(glass, hit)) swarm.pointer(SZ - hit.z, hit.y - SY, Math.min(0.5, Math.hypot(e.clientX - px0, e.clientY - py0) / 70)); px0 = e.clientX; py0 = e.clientY; });
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, last: e.clientX, yaw: yawT, pitch: pitchT, far: false }; canvas.setPointerCapture(e.pointerId); if (focus === 'desk') { aim(e); if (ray.ray.intersectPlane(glass, hit)) swarm.pointer(SZ - hit.z, hit.y - SY, 1); } });
  canvas.addEventListener('pointermove', e => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 7) down.far = true;
      if (down.far && focus === 'home') { yawT = T.MathUtils.clamp(down.yaw - dx / W * 1.9, -0.62, 0.72); pitchT = T.MathUtils.clamp(down.pitch - dy / H * 1.0, -0.35, 0.25); }
      if (down.far && focus === 'garage') onSpin((e.clientX - down.last) / Math.min(W, 900) * 5);
      if (down.far && (focus === 'home' || focus === 'garage')) canvas.classList.add('drag'); down.last = e.clientX;
    } else if (focus === 'home' || focus === 'hero') { let k = pick(e); if (focus === 'hero' && k !== 'work') k = null; if (k !== hovered) { hovered = k; canvas.classList.toggle('hot', !!k); onHover(k); } }
  });
  canvas.addEventListener('pointerup', e => { const d = down; down = null; canvas.classList.remove('drag'); if (d && !d.far && (focus === 'home' || focus === 'hero')) { const k = pick(e); if (k) onPick(k); } });
  canvas.addEventListener('pointercancel', () => { down = null; canvas.classList.remove('drag'); });

  /* ---------- loop ---------- */
  const clock = new T.Clock(), v3 = V(0, 0, 0); let stir = 0, time = 0, lampOn = true, spin = 0, playing = false, lift = 0, liftT = 0, slow = 0.016, since = 0, frames = 0, paused = false, onFrame = () => {};
  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  function movePlates(dt) {
    let busy = false;
    for (const q of plates) {
      if (q.t !== q.on) { busy = true; q.t = calm ? q.on : T.MathUtils.clamp(q.t + Math.sign(q.on - q.t) * dt * 1.25, 0, 1); }
      if (!q.pair[0].quat) for (const o of q.pair) { o.quat = o.p.quaternion.clone(); o.up = new T.Quaternion().setFromEuler(new T.Euler(0, 0, Math.PI / 2)); }
      const k = q.t * q.t * (3 - 2 * q.t);
      for (const o of q.pair) {
        const x = o.side * (1.08 + q.slot * 0.1), out = o.side * 2.05, a = Math.min(1, k * 1.5), b = Math.max(0, k * 3 - 2);
        const y = 0.98 + bar.position.y - 0.98;
        o.p.position.set(T.MathUtils.lerp(T.MathUtils.lerp(o.home.x, out, a), x, b), T.MathUtils.lerp(o.home.y, y, a) + Math.sin(a * Math.PI) * 0.35, T.MathUtils.lerp(o.home.z, -0.25, a));
        o.p.quaternion.slerpQuaternions(o.quat, o.up, a);
      }
    }
    const l0 = lift; if (liftT > 0) { liftT = Math.max(0, liftT - dt); lift = calm ? 0 : Math.sin((1 - liftT / 3.2) * Math.PI) ** 0.7 || 0; } else lift = 0;
    bar.position.y = 0.98 + lift * 0.95; bar.rotation.z = lift * Math.sin(time * 9) * 0.012;
    return busy || l0 !== lift;
  }
  const amps = [amb, key, lampL, moon, monL].map(l => l.intensity);
  function frame() {
    requestAnimationFrame(frame); const raw = clock.getDelta(); if (paused || document.hidden) return;
    const dt = Math.min(raw, 0.05); time += dt; frames++;
    if (sharp && raw < 0.5) { sharpN++; slowS += (raw - slowS) * 0.06; if (sharpN > 25 && slowS > 0.032 && rest > floor + 0.01) { cut *= 0.82; slowS = 0.016; sharpN = 0; size(); } }
    if (!sharp && raw < 0.5 && frames > 50 && tier < 2) { slow += (raw - slow) * 0.04; if (slow > 0.029 && frames - since > 70) { tier++; since = frames; slow = 0.016; size(); } }
    if (boot < 1) boot = Math.min(1, boot + Math.min(raw, 0.25) / 1.8);
    // the room stays dark while the computer is the subject, and lights up when someone looks around
    near = place(); const dim = onScreen(near); want.mon = 1; want.lamp = dim ? 0.12 : lampOn ? 1 : 0; want.room = near === 'desk' ? 0.3 : dim ? 0.1 : lampOn ? 1 : 0.22;
    for (const k in level) level[k] = ease(level[k], want[k], calm ? 99 : k === 'mon' ? 5 : 3, Math.min(raw, 0.25));
    amb.intensity = amps[0] * (0.16 + 0.84 * level.room); key.intensity = amps[1] * level.room; lampL.intensity = amps[2] * level.lamp; shade.material.emissiveIntensity = 0.05 + 0.85 * level.lamp;
    moon.intensity = amps[3] * (1.4 - 0.5 * level.room); swarm.level(level.mon); monL.color.copy(swarm.colour.sun).lerp(swarm.colour.low, 0.55); monL.intensity = amps[4] * level.mon * (1.5 - level.room); halo.material.color.copy(swarm.colour.low).multiplyScalar(1.7).lerp(swarm.colour.sun, 0.22); halo.material.opacity = level.mon * (0.5 - 0.3 * level.room);

    spin = ease(spin, playing ? 3.5 : 0, 2, dt); disc.rotation.y -= spin * dt; arm.rotation.y = ease(arm.rotation.y, playing ? -0.62 : 0.05, 3, dt);
    auto.step(dt, calm, cp0.distanceTo(car.position) > 6, level.room);
    const tt = calm ? 0 : time; dust.rotation.y = Math.sin(tt * 0.06) * 0.08; dust.position.y = Math.sin(tt * 0.2) * 0.12;
        // shadows are the slow part, so while plates move they follow every third frame, then once more at rest
    if (movePlates(dt)) stir = 6; if (frames < 4 || (stir > 0 && (--stir === 0 || frames % 5 === 0))) renderer.shadowMap.needsUpdate = true;

    yaw = ease(yaw, yawT, 7, dt); pitch = ease(pitch, pitchT, 7, dt); target();
    const ride = riding(), k = calm ? 1 : 1 - Math.exp(-(boot < 1 ? 2.2 : ride && trip.fast > 0.5 ? 8 : focus === 'drive' ? 5 : 3.4) * dt); if (ride) trip.fast = Math.min(1, trip.fast + dt); cp0.lerp(tp, k); cl.lerp(tl, k); camera.position.copy(cp0); camera.lookAt(cl);
    const mv = cp0.distanceTo(tp) + cl.distanceTo(tl), busy = mv > (sharp ? 0.3 : 0.05) || (down && down.far) || boot < 1 || focus === 'drive';
    still = busy ? 0 : still + dt; const vw = window.View();
    if (vw.z !== zm || vw.x !== zx || vw.y !== zy) { zm = vw.z; zx = vw.x; zy = vw.y; canvas.style.cssText = zm > 1 ? `left:${zx}px;top:${zy}px;width:${W / zm}px;height:${H / zm}px` : ''; }
    if (vw.settled && zm > 1.3 && detail < fine.length + 1 && frames % 3 === 0) fine[detail++ - 1].detail(2);
    if (tier > 0 && sharp !== (still > (ride ? 0.6 : 0.25) || zm > 1)) { sharp = !sharp; sharpN = 0; slowS = 0.016; size(); }
    let off = offset(ride ? trip.a : focus); if (ride) { const o = offset(trip.b); off = [off[0] + (o[0] - off[0]) * trip.t, off[1] + (o[1] - off[1]) * trip.t]; }
    shX = ease(shX, off[0], calm ? 99 : ride && trip.fast > 0.5 ? 8 : 4, dt); shY = ease(shY, off[1], calm ? 99 : ride && trip.fast > 0.5 ? 8 : 4, dt);
    dust.material.size = 0.024 * zm;
    camera.setViewOffset(W, H, shX + zx, shY + zy, W / zm, H / zm); camera.updateMatrixWorld();
    // the wallpaper only runs while someone can see it
    if (dim || near === 'home' || (ride ? onScreen(trip.a) || onScreen(trip.b) : mv > 0.1)) swarm.step(dt, renderer.domElement.height * camera.projectionMatrix.elements[5] * 0.5, calm);
    composer ? composer.render() : renderer.render(scene, camera); onFrame();
  }

  const rm = {
    phone, anchors, start() {
      arrange();
      // draw the whole room once, out of sight, so nothing has to load in the middle of a scroll
      const v = views.home; camera.position.copy(v[0]).multiplyScalar(1.3); camera.lookAt(v[1]); camera.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; swarm.step(0.01, 700, false); renderer.render(scene, camera); clock.getDelta(); frame(); setTimeout(() => rm.fetchCar(), 400);
    },
    fetchCar() { auto.load().catch(e => { auto.asked = false; console.warn(e); }); },
    focus(k) { focus = k; if (trip) trip.fast = 0; hovered = null; canvas.classList.remove('hot'); arrange(); },
    onPick(f) { onPick = f; }, onHover(f) { onHover = f; }, onFrame(f) { onFrame = f; }, onSpin(f) { onSpin = f; },
    travel(a, b, t, p) { if (!trip) trip = { fast: 0, p }; const was = place(); if (p !== trip.p) still = 0; disc.rotation.y -= (p - trip.p) * 5; trip.a = a; trip.b = b; trip.t = t; trip.p = p; if (place() !== was) arrange(); },
    pickAt: pick, turn(dx, dy) { still = 0; yawT = T.MathUtils.clamp(yawT - dx / W * 1.9, -0.9, 0.9); pitchT = T.MathUtils.clamp(pitchT - dy / H, -0.35, 0.25); }, orbit(a) { orbit = a; },
    // shape: what the particles form. stage: the free part of the page, as centre x, centre y, width and height from 0 to 1
    shape(k) { kind = k; arrange(); }, stage(x, y, w, h) { stage = [x, y, w, h]; arrange(); }, wallpaper(i) { swarm.wallpaper(i); },
    tier(n) { tier = n; since = Infinity; size(); },
    plate(i, on) { const q = plates[i]; if (!!q.on === !!on) return; if (on) { const used = plates.filter(p => p.on).map(p => p.slot); let s = 0; while (used.includes(s)) s++; q.slot = s; } q.on = on ? 1 : 0; },
    car(x, z, a, steer) { const d = Math.hypot(x - car.position.x, z - car.position.z) * (Math.sin(a) * (x - car.position.x) + Math.cos(a) * (z - car.position.z) < 0 ? -1 : 1); car.position.x = x; car.position.z = z; car.rotation.y = a; if (d) auto.roll(d); auto.steer(steer); beam.material.opacity = (above ? 0.7 : 0.3) + Math.sin(time * 4) * 0.12; },
    stop(p) { flag.visible = !!p; if (p) flag.position.set(p[0], 0.02, p[1]); },
    wing(k) { auto.wing(k); }, colour(hex) { auto.paint(hex); }, rims(hex) { auto.rims(hex); }, calipers(hex) { auto.calipers(hex); }, doors(k) { auto.doors(k); }, apart(k) { auto.apart(k); }, above(v) { above = v; },
    lift() { liftT = 3.2; }, spin(on) { playing = on; }, lamp() { lampOn = !lampOn; }, pause(p) { paused = p; },
    project(k) { v3.copy(anchors[k]).project(camera); return { x: zx + (v3.x + 1) / 2 * W / zm, y: zy + (1 - v3.y) / 2 * H / zm, W, H }; },
    repaint() { poster.redo(); }, ready() { return boot >= 1; }, stats() { return { car: auto.state(), zoom: zm, detail, focus, near, cam: cp0.toArray().map(n => +n.toFixed(2)), kind, sharp, rest, frames, time, tier, gpu, pr: renderer.getPixelRatio(), W, H, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }
  };
  return rm;
})();
