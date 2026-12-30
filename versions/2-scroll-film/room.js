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

  /* ---------- window and city ---------- */
  const city = paint(1024, 640, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#10234a'); s.addColorStop(0.6, '#4a6a9c'); s.addColorStop(1, '#e39a80'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { g.globalAlpha = rnd(); const q = 0.6 + rnd(); g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.45, q, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(770, 120, 44, 0, 7); g.fill();
    // ridges from far to near, snow on the far two, and a village in the valley
    [['#7d95ba', 250, 190, 1], ['#4a6690', 330, 150, 1], ['#2a4266', 430, 110, 0], ['#12233c', 530, 70, 0]].forEach(([col, y0, amp, snow], n) => {
      const p = []; for (let x = 0; x <= w; x += 4) p.push([x, y0 - amp * (1.02 - 0.6 * Math.abs(Math.sin(x * 0.0061 + n * 2.1)) - 0.25 * Math.abs(Math.sin(x * 0.0163 + n * 4.7)) - 0.11 * Math.abs(Math.sin(x * 0.047 + n)) - 0.05 * Math.abs(Math.sin(x * 0.13 + n * 3)))]);
      g.beginPath(); g.moveTo(0, h); p.forEach(q => g.lineTo(...q)); g.lineTo(w, h); g.fillStyle = col; g.fill();
      if (snow) { g.save(); g.clip(); g.fillStyle = 'rgba(244,248,255,.9)'; g.beginPath(); g.moveTo(0, 0); p.forEach(([x, y], i) => g.lineTo(x, Math.max(y, Math.min(y0 - amp * 0.5 + 12 * Math.sin(i * 0.9) + 9 * Math.sin(i * 2.3), y + 58)))); g.lineTo(w, 0); g.fill(); g.restore(); }
    });
    for (let i = 0; i < 46; i++) { const a = rnd(), x = 330 + a * 420 + rnd() * 40, y = 520 + rnd() * 90; g.fillStyle = 'rgba(255,205,120,.25)'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#ffe2a6'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
  });
  const win = group('away', -4.98, 3.55, 0.4); win.rotation.y = Math.PI / 2;
  add(win, new T.PlaneGeometry(3.2, 1.9), new T.MeshBasicMaterial({ map: city }), 0, 0, 0.02, false);
  for (const [w, h, x, y] of [[3.4, 0.12, 0, 1], [3.4, 0.12, 0, -1], [0.12, 2.1, -1.65, 0], [0.12, 2.1, 1.65, 0], [0.07, 1.9, 0, 0]]) add(win, box(w, h, 0.14), cream, x, y, 0.06);

  /* ---------- desk: work ---------- */
  const desk = group('work', -4.2, 0, 0.4);
  add(desk, box(1.3, 0.09, 3.3), wood, 0, 1.13, 0);
  for (const z of [-1.5, 1.5]) for (const x of [-0.5, 0.5]) add(desk, cyl(0.04, 0.03, 1.1, 12), dark, x, 0.55, z);
  add(desk, box(0.07, 1.16, 2.0, 0.03), dark, -0.3, 1.98, 0);
  add(desk, cyl(0.05, 0.05, 0.35, 12), dark, -0.36, 1.32, 0); add(desk, box(0.35, 0.03, 0.6), dark, -0.3, 1.19, 0);
  const drawMonitor = c => (g, w, h) => {
    g.fillStyle = '#0e2a33'; g.fillRect(0, 0, w, h);
    if (c) {
      g.fillStyle = '#ff7a66'; g.fillRect(0, 0, w, 26);
      g.fillStyle = '#ffd98a'; let s = 330; do { g.font = `900 ${s}px ${DISPLAY}`; s -= 10; } while (g.measureText(c.big).width > w - 130);
      g.fillText(c.big, 60, 330); g.fillStyle = '#f4efe6'; g.font = `600 46px ${BODY}`; wrap(g, c.label, 66, 430, w - 130, 56);
    } else {
      g.fillStyle = '#f4efe6'; g.font = `800 92px ${DISPLAY}`; g.fillText('Work I have shipped', 56, 112);
      const b = [['Commitments in app', 0.83, '83%'], ['Agreements audited', 1, '2,600+'], ['UAT scenarios', 1, '900+']];
      b.forEach(([t, v, n], i) => { const y = 180 + i * 128; g.font = `600 32px ${BODY}`; g.fillStyle = '#b5c9cc'; g.fillText(t, 58, y + 24); g.fillStyle = '#1c4753'; g.fillRect(58, y + 42, 720, 44); g.fillStyle = ['#ff7a66', '#ffd98a', '#5fc3c9'][i]; g.fillRect(58, y + 42, 720 * v, 44); g.font = `800 62px ${DISPLAY}`; g.fillText(n, 806, y + 83); });
    }
  };
  const monTex = paint(1024, 576, drawMonitor());
  const mon = add(desk, new T.PlaneGeometry(1.9, 1.06), new T.MeshBasicMaterial({ map: monTex }), -0.26, 1.98, 0, false); mon.rotation.y = Math.PI / 2;
  add(desk, box(0.36, 0.04, 1.05), cream, 0.25, 1.2, 0.05);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) add(desk, box(0.058, 0.03, 0.058, 0.01), (r + k) % 9 ? dark : mat('#ff7a66'), 0.13 + r * 0.075, 1.232, -0.41 + k * 0.076, false);
  add(desk, box(0.13, 0.05, 0.09, 0.025), dark, 0.25, 1.2, -0.72);
  const mug = add(desk, cyl(0.08, 0.07, 0.18), mat('#ff7a66', 0.4), 0.3, 1.27, 1.0); add(mug, new T.TorusGeometry(0.05, 0.015, 8, 20), mug.material, 0, 0, 0.09);
  [['#d9584a', 0.3], ['#efc14a', 0.26], ['#3f7fd0', 0.3]].forEach(([c, w], i) => add(desk, box(w, 0.06, 0.42, 0.01), mat(c), -0.1, 1.21 + i * 0.062, 1.35).rotation.y = i * 0.2);
  const chair = group(null, -2.75, 0, 1.55); chair.rotation.y = -2.2;
  add(chair, box(0.75, 0.13, 0.75, 0.06), mat('#d9584a', 0.9), 0, 0.72, 0); add(chair, box(0.7, 0.75, 0.11, 0.05), mat('#d9584a', 0.9), 0, 1.25, -0.36);
  add(chair, cyl(0.04, 0.04, 0.55, 12), steel, 0, 0.4, 0);
  for (let i = 0; i < 5; i++) { const l = add(chair, box(0.07, 0.05, 0.42), dark, Math.sin(i * 1.257) * 0.2, 0.12, Math.cos(i * 1.257) * 0.2); l.rotation.y = i * 1.257; }

  /* ---------- whiteboard: ship or cut ---------- */
  const board = group('board', -2.95, 2.65, -3.95);
  add(board, box(2.7, 1.8, 0.08), steel);
  const boardTex = paint(1024, 672, (g, w, h) => {
    g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#14262b'; g.lineWidth = 6;
    g.fillStyle = '#14262b'; g.font = `900 118px ${DISPLAY}`; g.fillText('Ship', 110, 122); g.fillText('Cut', 660, 122);
    g.beginPath(); g.moveTo(516, 40); g.lineTo(508, 630); g.moveTo(60, 158); g.lineTo(964, 150); g.stroke();
    [[90, 200, '#ffd98a', -0.05], [290, 215, '#8fd6c4', 0.04], [110, 410, '#ffa899', 0.05], [300, 420, '#ffd98a', -0.03], [610, 210, '#ffa899', 0.04], [790, 380, '#8fd6c4', -0.06]].forEach(([x, y, c, a]) => {
      g.save(); g.translate(x + 80, y + 80); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(-74, -72, 164, 164); g.fillStyle = c; g.fillRect(-80, -80, 164, 164);
      g.strokeStyle = 'rgba(20,38,43,.7)'; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-56, -38 + i * 36); g.lineTo(i === 2 ? 10 : 56, -38 + i * 36); g.stroke(); } g.restore();
    });
  });
  add(board, new T.PlaneGeometry(2.56, 1.68), mat('#fff', 0.5, { map: boardTex, emissive: '#ffffff', emissiveMap: boardTex, emissiveIntensity: 0.12 }), 0, 0, 0.045, false);
  add(board, box(1.6, 0.05, 0.14), steel, 0, -0.93, 0.08);
  ['#d9584a', '#3f7fd0', '#15191c'].forEach((c, i) => add(board, cyl(0.025, 0.025, 0.24, 10), mat(c), -0.4 + i * 0.32, -0.88, 0.1).rotation.z = Math.PI / 2);
  // low bookcase under the board
  const shelf = group(null, -3.0, 0, -3.6);
  add(shelf, box(2.5, 0.07, 0.6), wood, 0, 1.12, 0); add(shelf, box(2.5, 0.07, 0.6), wood, 0, 0.12, 0);
  for (const x of [-1.22, 0, 1.22]) add(shelf, box(0.06, 1.05, 0.6), wood, x, 0.6, 0);
  const inks = ['#d9584a', '#efc14a', '#3f7fd0', '#efe5d2', '#4fa36c', '#8d6bb8', '#143d45'];
  for (const s of [-1.12, 0.1]) { let x = s; while (x < s + 0.92) { const w = 0.07 + rnd() * 0.07, h = 0.5 + rnd() * 0.3; add(shelf, box(w, h, 0.4, 0.012), mat(inks[(rnd() * 7) | 0]), x + w / 2, 0.16 + h / 2, 0.02); x += w + 0.008; } }

  /* ---------- cinema: trailer ---------- */
  const cinema = group('trailer', 1.95, 3.05, -3.95);
  add(cinema, box(4.0, 2.3, 0.1), dark);
  const filmTex = paint(1280, 720, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); }, phone ? 0.65 : 1);
  const film = add(cinema, new T.PlaneGeometry(3.86, 2.171), new T.MeshBasicMaterial({ map: filmTex }), 0, 0, 0.06, false);
  const curtain = new T.PlaneGeometry(0.62, 2.75, 40, 1), cp = curtain.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 46) * 0.055);
  curtain.computeVertexNormals();
  const velvet = mat('#a92f2f', 0.85, { side: T.DoubleSide });
  add(cinema, curtain, velvet, -2.12, -0.03, 0.2); add(cinema, curtain, velvet, 2.12, -0.03, 0.2);
  const marquee = add(cinema, box(4.7, 0.52, 0.3), mat('#d9584a', 0.5), 0, 1.5, 0.12);
  const marqTex = paint(1400, 140, (g, w, h) => { g.fillStyle = '#fff3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1512'; g.font = `900 126px ${DISPLAY}`; g.textAlign = 'center'; g.fillText('Now showing: ' + C.name, w / 2, 104); });
  add(marquee, new T.PlaneGeometry(4.0, 0.38), new T.MeshBasicMaterial({ map: marqTex, color: '#d8d0c0' }), 0, 0, 0.156, false);
  const bulbs = [glow('#ffd98a', 1.5), glow('#ffd98a', 0.4)];
  const bulbList = []; for (let i = 0; i < 24; i++) for (const y of [-0.225, 0.225]) bulbList.push(add(marquee, new T.SphereGeometry(0.026, 18, 12), bulbs[i % 2], -2.2 + i * 0.1913, y, 0.16, false));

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
  const cup = group('about', 3.3, 1.01, -3.4);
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

  /* ---------- orb on coffee table ---------- */
  const table = group(null, -0.5, 0, 0.7);
  add(table, cyl(0.85, 0.85, 0.07, 56), wood, 0, 0.56, 0);
  for (let i = 0; i < 3; i++) add(table, cyl(0.035, 0.025, 0.54, 10), dark, Math.sin(i * 2.09) * 0.55, 0.28, Math.cos(i * 2.09) * 0.55);
  const stripes = paint(256, 64, (g) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#f7f0e2' : '#d9584a'; g.fillRect(i * 21.34, 0, 22, 64); } });
  add(table, new T.CylinderGeometry(0.15, 0.11, 0.3, 32, 1, true), mat('#fff', 0.8, { map: stripes, side: T.DoubleSide }), 0.52, 0.745, 0.3);
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.3, r = rnd() * 0.12; add(table, new T.IcosahedronGeometry(0.035 + rnd() * 0.015, 1), cream, 0.52 + Math.cos(a) * r, 0.88 + rnd() * 0.07, 0.3 + Math.sin(a) * r); }
  const orb = group('orb', -0.5, 1.4, 0.7);
  const orbBase = add(scene, cyl(0.2, 0.26, 0.07, 36), brass, -0.5, 0.63, 0.7);
  orbBase.userData.key = 'orb';
  const core = add(orb, new T.IcosahedronGeometry(0.2, 4), mat('#ff8a70', 0.35, { emissive: '#ff5a48', emissiveIntensity: 0.55 }), 0, 0, 0, false);
  add(orb, new T.SphereGeometry(0.5, 16, 12), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0, false);
  const N = phone ? 1100 : 2400, FINE = phone ? 1 : 0.7, dirs = new Float32Array(N * 3), pos = new Float32Array(N * 3), cols = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); const c = new T.Color(i % 5 ? '#ffd98a' : '#ff9d8c'); cols.set([c.r, c.g, c.b], i * 3); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(cols, 3)); pg.boundingSphere = new T.Sphere(new T.Vector3(), 1);
  const dot = paint(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.4, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  // where each particle goes in the film: scattered like loose papers, or spelling a number
  const chaos = new Float32Array(N * 3), words = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) chaos.set([(rnd() - 0.5) * 4.2, (rnd() - 0.35) * 1.9, (rnd() - 0.5) * 2.6], i * 3);
  function spell(text) { const c = document.createElement('canvas'); c.width = 400; c.height = 140; const g = c.getContext('2d', { willReadFrequently: true }); g.font = `900 150px ${DISPLAY}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(text, 200, 118, 392); const d = g.getImageData(0, 0, 400, 140).data, hit = []; for (let y = 0; y < 140; y += 3) for (let x = 0; x < 400; x += 3) if (d[(y * 400 + x) * 4 + 3] > 128) hit.push([x, y]); for (let i = 0; i < N; i++) { const h = hit[Math.floor(i * hit.length / N)] || [200, 70]; words[i * 2] = (h[0] - 200) / 400 * 1.75 + 0.12; words[i * 2 + 1] = (70 - h[1]) / 400 * 1.75 + 0.1; } }
  spell('4,200+');
  const pts = new T.Points(pg, new T.PointsMaterial({ size: 0.03 * FINE, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.raycast = () => {}; orb.add(pts);

  /* ---------- toy car, nose along +z ---------- */
  const car = group('drive', 0, 0.039, 0), auto = window.buildCar(T, renderer, car), wheels = auto.wheels;
  const flat = (tex, w, h, z, o, add_) => { const m = add(car, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: o, depthWrite: false, blending: add_ ? T.AdditiveBlending : T.NormalBlending }), 0, 0.012, z, false); m.rotation.x = -Math.PI / 2; m.raycast = () => {}; return m; };
  flat(paint(64, 64, g => { const q = g.createRadialGradient(32, 32, 6, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), 0.72, 1.25, 0, 0.8);
  flat(paint(64, 64, g => { const q = g.createRadialGradient(32, 62, 2, 32, 62, 56); q.addColorStop(0, 'rgba(255,226,160,1)'); q.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(22, 64); g.lineTo(0, 0); g.lineTo(64, 0); g.lineTo(42, 64); g.fill(); }), 1.0, 1.4, 1.15, 0.2, true).rotation.z = Math.PI;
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
  const pos1 = group(null, -4.97, 2.6, 2.9); pos1.rotation.y = Math.PI / 2; add(pos1, box(1.02, 1.42, 0.05), dark); add(pos1, new T.PlaneGeometry(0.94, 1.34), mat('#fff', 0.8, { map: poster }), 0, 0, 0.03, false);

  /* ---------- lights ---------- */
  const amb = new T.HemisphereLight('#9cc7d6', '#6b3a28', 1.15); scene.add(amb);
  const key = new T.SpotLight('#ffd3a1', 430, 30, 0.62, 0.7, 2); key.position.set(4.5, 9.5, 6.5); key.target.position.set(-0.6, 0.5, -0.8);
  key.castShadow = true; key.shadow.mapSize.setScalar(phone ? 1024 : 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; scene.add(key, key.target);
  const point = (c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
  const lampL = point('#ffae5c', 26, 9, 4.2, 2.6, -2.1), moon = point('#7fb2ff', 16, 9, -3.6, 3.7, 0.4), screenL = point('#fff', 11, 8, 1.95, 2.8, -2.3), monL = point('#7fd6e0', 3, 4, -3.5, 2.0, 0.4), orbL = point('#ff8a70', 4, 4, -0.5, 1.4, 0.7);
  const level = { room: 0, lamp: 0, screen: 0, mon: 0 }, want = { room: 0, lamp: 0, screen: 0, mon: 0 };

  /* ---------- dust ---------- */
  const dn = 140, dp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) dp.set([-4.5 + rnd() * 9, rnd() * 5, -3.5 + rnd() * 7], i * 3);
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ size: 0.028, map: dot, color: '#ffe2b8', transparent: true, opacity: 0.4, depthWrite: false })); dust.raycast = () => {}; scene.add(dust);

  /* ---------- the trailer, drawn frame by frame ---------- */
  const reel = [
    { s: 3, count: true },
    { s: 3.4, bg: '#14262b', fg: '#f4efe6', t: 'In a world run on Google Forms' },
    { s: 3, bg: '#efc14a', fg: '#1c1512', t: 'one engineer became a product manager' },
    { s: 3, bg: '#d9584a', fg: '#fff3d6', n: '548', t: 'transactions through the app' },
    { s: 3, bg: '#1f5c66', fg: '#fff3d6', n: '900+', t: 'test scenarios. No stunt doubles.' },
    { s: 3, bg: '#f4efe6', fg: '#14262b', n: '390K+', t: 'app events. One SQL editor.' },
    { s: 3, bg: '#14262b', fg: '#ffd98a', n: '4,200+', t: 'CRM mismatches. Nowhere left to hide.' },
    { s: 4.5, bg: '#a92f2f', fg: '#fff3d6', t: C.name, sub: 'Now casting: AI, technical and associate PM roles', big: true }
  ];
  const reelLen = reel.reduce((a, r) => a + r.s, 0); let reelStart = 0, lastFilm = -1, riff = null, riffAt = 0;
  const screenCol = new T.Color('#fff');
  function drawFilm(now) {
    let t = calm ? reelLen - 2 : (now - reelStart) % reelLen, i = 0; while (t > reel[i].s) t -= reel[i++].s;
    if (riff && now - riffAt > 6) { riff = null; reelStart = now; }
    if (riff) t = now - riffAt;
    const r = riff || reel[i], k = Math.min(1, t / 0.45), e = 1 - Math.pow(1 - k, 3);
    screenCol.set(r.count ? '#c9c2b0' : r.bg).lerp(new T.Color('#fff3d6'), 0.35);
    filmTex.redraw(g => {
      const w = 1280, h = 720;
      g.globalAlpha = 1; g.textAlign = 'center'; g.fillStyle = r.count ? '#c9c2b0' : r.bg; g.fillRect(0, 0, w, h);
      if (r.count) {
        g.fillStyle = 'rgba(28,21,18,.22)'; g.beginPath(); g.moveTo(640, 360); g.arc(640, 360, 900, -1.57, -1.57 + (t % 1) * 6.283); g.fill();
        g.strokeStyle = '#1c1512'; g.lineWidth = 5; for (const q of [210, 240]) { g.beginPath(); g.arc(640, 360, q, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(0, 360); g.lineTo(w, 360); g.moveTo(640, 0); g.lineTo(640, h); g.stroke();
        g.fillStyle = '#1c1512'; g.font = `900 400px ${DISPLAY}`; g.fillText(3 - Math.floor(Math.min(t, 2.99)), 640, 480);
      } else {
        g.globalAlpha = e; g.save(); g.translate(640, 360); const z = 1 + t * 0.018; g.scale(z, z); g.fillStyle = r.fg;
        if (r.n) { g.font = `900 370px ${DISPLAY}`; g.fillText(r.n, 0, 60); g.font = `700 62px ${BODY}`; g.fillText(r.t, 0, 170); }
        else if (r.big) { g.font = `900 250px ${DISPLAY}`; g.fillText(r.t, 0, 40); g.font = `600 44px ${BODY}`; g.fillText(r.sub, 0, 130); }
        else { // shrink until the line fits in three rows, then centre it
          let s = 168, rows; do { s -= 6; g.font = `900 ${s}px ${DISPLAY}`; rows = ['']; for (const w of r.t.split(' ')) { const q = (rows[rows.length - 1] + ' ' + w).trim(); if (g.measureText(q).width > 1080) rows.push(w); else rows[rows.length - 1] = q; } } while (rows.length > 3 && s > 60);
          rows.forEach((q, j) => g.fillText(q, 0, (j - (rows.length - 1) / 2) * s * 0.9 + s * 0.24)); }
        g.restore(); g.globalAlpha = 1;
      }
      g.fillStyle = 'rgba(255,255,255,.12)'; for (let j = 0; j < 14; j++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1.6, 0, 7); g.fill(); }
      g.fillStyle = '#000'; g.fillRect(0, 0, w, 52); g.fillRect(0, h - 52, w, 52);
    });
  }

  /* ---------- camera ---------- */
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const slim = f => f === 'trailer' || f === 'drive';
  const views = {
    drive: [V(0.3, 9.4, 9.6), V(0, 0, 0.1)], away: [V(-1.5, 3.35, 0.75), V(-4.98, 3.5, 0.4)], garage: [V(-2.1, 0.6, 0.78), V(-2.6, 0.17, -0.8)], opening: [V(-3.4, 1.35, 10.5), V(0.5, 2.15, -2)],
    home: [V(9.2, 6.9, 12.0), V(-0.15, 1.95, -0.5)], work: [V(-0.75, 2.25, 0.55), V(-4.5, 1.9, 0.4)], trailer: [V(1.95, 3.1, 3.6), V(1.95, 3.12, -3.9)],
    skills: [V(4.7, 2.7, 6.6), V(2.95, 0.72, 1.8)], music: [V(1.55, 2.75, -0.6), V(0.75, 1.15, -3.4)], orb: [V(1.0, 2.1, 4.0), V(-0.5, 1.3, 0.7)], board: [V(-2.5, 2.8, 1.4), V(-2.95, 2.55, -3.95)], about: [V(3.6, 2.1, -0.8), V(3.3, 1.45, -3.4)]
  };
  const anchors = { drive: V(0, 0.6, 0), away: V(-4.9, 4.2, 0.4), work: V(-4.3, 2.65, 0.4), trailer: V(2.3, 3.4, -3.8), skills: V(2.95, 1.35, 1.5), music: V(0.6, 1.4, -3.4), orb: V(-0.5, 2.0, 0.7), board: V(-2.95, 3.0, -3.9), about: innerWidth < 760 ? V(3.3, 0.5, -3.0) : V(3.3, 1.9, -3.4) };
  let focus = null, W = 1, H = 1, yaw = 0, pitch = 0, yawT = 0, pitchT = 0, mx = 0, my = 0, shX = 0, shY = 0, boot = calm ? 1 : 0;
  const cp0 = V(15, 13, 19), cl = V(0, 1.5, 0), tp = V(0, 0, 0), tl = V(0, 0, 0), sph = new T.Spherical();
  let trip = null, near = null, morphT = 1, morph = 1, spinA = 0; const tp2 = V(0, 0, 0), tl2 = V(0, 0, 0);
  function target() {
    if (focus || !trip) return pose(focus);
    pose(trip.b); tp2.copy(tp); tl2.copy(tl); pose(trip.a); tp.lerp(tp2, trip.t); tl.lerp(tl2, trip.t); tp.y += Math.sin(trip.t * Math.PI) * 0.7;
  }
  function pose(focus) {
    if (focus === 'home') focus = null;
    const a = W / H, v = views[focus || 'home']; tl.copy(v[1]); tp.copy(v[0]).sub(v[1]);
    if (!focus) { tp.multiplyScalar(T.MathUtils.clamp(1.8 / a, 1.04, 2.45)); sph.setFromVector3(tp); sph.theta += yaw + mx * 0.05; sph.phi = T.MathUtils.clamp(sph.phi + pitch + my * 0.03, 0.55, 1.45); tp.setFromSpherical(sph); if (a < 1) tl.y -= 0.6; }
    else { const usable = slim(focus) || W <= 760 ? a : a * 0.62; const wantA = focus === 'drive' ? 2.15 : slim(focus) ? 1.75 : focus === 'skills' ? (trip ? 1.75 : 1.4) : focus === 'garage' ? 1.36 : focus === 'work' && trip ? 1.22 : 1.0; if (focus === 'drive' && trip) { tl.x += car.position.x * 0.3; tl.z += car.position.z * 0.3; tp.multiplyScalar(0.84); } tp.multiplyScalar(T.MathUtils.clamp(wantA / usable, 1, 2.6) * (W <= 760 && !slim(focus) ? 1.1 : 1)); if (!calm) { const m = focus === 'garage' ? 0.4 : 1; tp.x += mx * 0.12 * m; tp.y -= my * 0.08 * m; } }
    tp.add(tl);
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
  const fine = [marqTex, monTex, boardTex, poster, city, floorTex, label, stripes];
  size(); addEventListener('resize', () => { cut = 1; size(); });

  /* ---------- pointer ---------- */
  const ray = new T.Raycaster(), ndc = new T.Vector2(); let down = null, onPick = () => {}, onHover = () => {}, hovered = null;
  function pick(e) {
    ndc.set((e.clientX - zx) / W * zm * 2 - 1, 1 - (e.clientY - zy) / H * zm * 2); ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(scene.children, true)[0]; let o = h && h.object;
    while (o && !o.userData.key) o = o.parent; return o ? o.userData.key : null;
  }
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, yaw: yawT, pitch: pitchT, far: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; }
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 7) down.far = true;
      if (down.far && !focus) { yawT = T.MathUtils.clamp(down.yaw - dx / W * 1.9, -0.62, 0.72); pitchT = T.MathUtils.clamp(down.pitch - dy / H * 1.0, -0.35, 0.25); canvas.classList.add('drag'); }
    } else if (!focus) { const k = pick(e); if (k !== hovered) { hovered = k; canvas.classList.toggle('hot', !!k); onHover(k); } }
  });
  canvas.addEventListener('pointerup', e => { const d = down; down = null; canvas.classList.remove('drag'); if (d && !d.far) { const k = pick(e); if (k) onPick(k); } });
  canvas.addEventListener('pointercancel', () => { down = null; canvas.classList.remove('drag'); });

  /* ---------- loop ---------- */
  const clock = new T.Clock(), v3 = V(0, 0, 0); let time = 0, lampOn = true, spin = 0, playing = false, think = 0, lift = 0, liftT = 0, slow = 0.016, since = 0, frames = 0, paused = false, onFrame = () => {};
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
  const amps = [amb, key, lampL, moon, screenL, monL, orbL].map(l => l.intensity);
  function frame() {
    requestAnimationFrame(frame); const raw = clock.getDelta(); if (paused || document.hidden) return;
    const dt = Math.min(raw, 0.05); time += dt; frames++;
    if (sharp && raw < 0.5) { sharpN++; slowS += (raw - slowS) * 0.06; if (sharpN > 25 && slowS > 0.032 && rest > floor + 0.01) { cut *= 0.82; slowS = 0.016; sharpN = 0; size(); } }
    if (!sharp && raw < 0.5 && frames > 50 && tier < 2) { slow += (raw - slow) * 0.04; if (slow > 0.029 && frames - since > 70) { tier++; since = frames; slow = 0.016; size(); } }
    if (boot < 1) boot = Math.min(1, boot + dt / 2.6);
    want.mon = boot > 0.12 ? 1 : 0; want.screen = boot > 0.35 ? 1 : 0; want.lamp = boot > 0.55 && lampOn ? 1 : 0; near = focus || (trip ? (trip.t < 0.5 ? trip.a : trip.b) : null); want.room = boot > 0.7 ? (near === 'trailer' ? 0.12 : near === 'opening' ? 0.2 : near === 'orb' && trip ? 0.3 : lampOn ? 1 : 0.22) : 0.06; if (near === 'trailer') want.lamp = 0.1;
    for (const k in level) level[k] = ease(level[k], want[k], calm ? 99 : 7, dt);
    amb.intensity = amps[0] * (0.25 + 0.75 * level.room); key.intensity = amps[1] * level.room; lampL.intensity = amps[2] * level.lamp; shade.material.emissiveIntensity = 0.05 + 0.85 * level.lamp;
    moon.intensity = amps[3] * (1.5 - 0.5 * level.room); screenL.intensity = amps[4] * level.screen; screenL.color.copy(screenCol); monL.intensity = amps[5] * level.mon; mon.material.color.setScalar(level.mon * 0.95); film.material.color.setScalar(level.screen * 0.9);
    if (time - lastFilm > (near === 'trailer' ? (zm > 1.3 ? 1 / 12 : 1 / 24) : 1 / 8)) { lastFilm = time; drawFilm(time); }
    if (!calm && frames % 24 === 0) bulbList.forEach((b, i) => { b.material = bulbs[((i >> 1) + ((frames / 24) | 0)) % 2]; });

    spin = ease(spin, playing ? 3.5 : 0, 2, dt); disc.rotation.y -= spin * dt; arm.rotation.y = ease(arm.rotation.y, playing ? -0.62 : 0.05, 3, dt);
    think = ease(think, 0, 1.4, dt); const tt = calm ? 0 : time; morph = ease(morph, morphT, calm ? 99 : 9, dt); if (!calm) spinA += dt * 0.25 * Math.max(0, Math.min(1, 2 - morph)); const ta = 0.42 - spinA, tc = Math.cos(ta), ts = Math.sin(ta);
    for (let i = 0; i < N; i++) { const x = dirs[i * 3], y = dirs[i * 3 + 1], z = dirs[i * 3 + 2]; const r = 0.4 + 0.045 * Math.sin(x * 5 + tt * 1.6) * Math.cos(y * 4 - tt * 1.2) + think * 0.16 * Math.sin(z * 11 + tt * 13); let px = x * r, py = y * r, pz = z * r;
      if (morph < 0.999) { const k = 1 - morph, w = tt * 0.7 + i; px += (chaos[i * 3] + Math.sin(w) * 0.06 - px) * k; py += (chaos[i * 3 + 1] + Math.cos(w * 1.3) * 0.06 - py) * k; pz += (chaos[i * 3 + 2] - pz) * k; }
      else if (morph > 1.001) { const k = morph - 1, u = words[i * 2], v = words[i * 2 + 1]; px += (u * tc - px) * k; py += (v - py) * k; pz += (-u * ts - pz) * k; }
      pos[i * 3] = px; pos[i * 3 + 1] = py; pos[i * 3 + 2] = pz; }
    pg.attributes.position.needsUpdate = true; pts.rotation.y = spinA; pts.material.size = (0.03 + Math.max(0, morph - 1) * 0.056 + Math.max(0, 1 - morph) * 0.022) * FINE; pts.material.blending = morph > 1.4 ? T.NormalBlending : T.AdditiveBlending; orb.position.y = 1.4 + Math.sin(tt * 1.3) * 0.04; core.scale.setScalar(Math.max(0.001, (1 + Math.sin(tt * 2.2) * 0.05 + think * 0.35) * (1 - Math.min(1, Math.abs(morph - 1) * 1.6))));
    dust.rotation.y = Math.sin(tt * 0.06) * 0.08; dust.position.y = Math.sin(tt * 0.2) * 0.12;
    if (movePlates(dt) || frames < 4) renderer.shadowMap.needsUpdate = true;

    yaw = ease(yaw, yawT, 7, dt); pitch = ease(pitch, pitchT, 7, dt); target();
    const k = calm ? 1 : 1 - Math.exp(-(boot < 1 ? 1.9 : trip && !focus ? 7 : 3.4) * dt); cp0.lerp(tp, k); cl.lerp(tl, k); camera.position.copy(cp0); camera.lookAt(cl); if (trip && !focus && !calm) camera.rotateZ(Math.sin(trip.t * Math.PI) * 0.035);
    const ride = trip && !focus, mv = cp0.distanceTo(tp) + cl.distanceTo(tl), busy = mv > (sharp ? 0.3 : 0.05) || (down && down.far) || boot < 1 || (ride && trip.t > 0.002 && trip.t < 0.998) || near === 'drive';
    still = busy ? 0 : still + dt; const vw = window.View();
    if (vw.z !== zm || vw.x !== zx || vw.y !== zy) { zm = vw.z; zx = vw.x; zy = vw.y; canvas.style.cssText = zm > 1 ? `left:${zx}px;top:${zy}px;width:${W / zm}px;height:${H / zm}px` : ''; }
    if (vw.settled) { filmTex.detail(zm > 2.6 && near === 'trailer' ? 3 : zm > 1.3 ? 2 : 1); if (zm > 1.3 && detail < fine.length + 1 && frames % 3 === 0) fine[detail++ - 1].detail(2); }
    if (tier > 0 && sharp !== (still > 0.25 || zm > 1)) { sharp = !sharp; sharpN = 0; slowS = 0.016; size(); }
    const side = focus && !slim(focus) && W > 760, sheet = focus && W <= 760;
    shX = ease(shX, ride ? trip.ox : side ? Math.min(460, W * 0.42) / 2 : !focus && W > 1000 ? -W * 0.045 : 0, calm ? 99 : 4, dt); shY = ease(shY, ride ? trip.oy : sheet ? H * (slim(focus) ? 0.15 : 0.27) : (focus === 'trailer' ? 50 : focus === 'drive' ? 130 : 0), calm ? 99 : 4, dt);
    pts.material.size *= zm; dust.material.size = 0.028 * zm;
    camera.setViewOffset(W, H, shX + zx, shY + zy, W / zm, H / zm); camera.updateMatrixWorld();
    composer ? composer.render() : renderer.render(scene, camera); onFrame();
  }

  const rm = {
    phone, anchors, start() { reelStart = 1; frame(); },
    focus(k) { focus = k; riff = null; if (k === 'trailer') reelStart = time; if (k !== 'work') rm.monitor(null); auto.wing(k === 'drive' ? 1 : 0); hovered = null; canvas.classList.remove('hot'); },
    onPick(f) { onPick = f; }, onHover(f) { onHover = f; }, onFrame(f) { onFrame = f; },
    tier(n) { tier = n; since = Infinity; size(); }, replay() { riff = null; reelStart = time; }, film(f) { riff = { bg: f.bg, fg: f.fg, t: f.line }; riffAt = time; }, monitor(c) { monTex.redraw(drawMonitor(c)); },
    travel(a, b, t, ox, oy) { if (a === null) { trip = null; return; } if (!trip) trip = {}; if ((a === 'trailer' || b === 'trailer') && t > 0.4 && trip.b !== a && near !== 'trailer' && b === 'trailer') reelStart = time; trip.a = a; trip.b = b; trip.t = t; trip.ox = ox; trip.oy = oy; },
    morph(m) { morphT = m; },
    plate(i, on) { const q = plates[i]; if (!!q.on === !!on) return; if (on) { const used = plates.filter(p => p.on).map(p => p.slot); let s = 0; while (used.includes(s)) s++; q.slot = s; } q.on = on ? 1 : 0; },
    car(x, z, a, steer) { const d = Math.hypot(x - car.position.x, z - car.position.z) * (Math.sin(a) * (x - car.position.x) + Math.cos(a) * (z - car.position.z) < 0 ? -1 : 1); car.position.x = x; car.position.z = z; car.rotation.y = a; wheels.forEach((w, i) => { w.rotation.order = 'YXZ'; w.rotation.x += d / auto.radius; w.rotation.y = i % 2 ? steer : 0; }); anchors.drive.set(x, 0.55, z); beam.material.opacity = 0.7 + Math.sin(time * 4) * 0.25; },
    stop(p) { flag.visible = !!p; if (p) flag.position.set(p[0], 0.02, p[1]); },
    wing(k) { auto.wing(k); }, colour(hex) { auto.paint(hex); },
    lift() { liftT = 3.2; }, spin(on) { playing = on; }, think() { think = 1; }, lamp() { lampOn = !lampOn; }, pause(p) { paused = p; },
    project(k) { v3.copy(anchors[k]).project(camera); return { x: zx + (v3.x + 1) / 2 * W / zm, y: zy + (1 - v3.y) / 2 * H / zm, W, H }; },
    repaint() { [monTex, boardTex, marqTex, poster].forEach(t => t.redo()); spell('4,200+'); }, ready() { return boot >= 1; }, stats() { return { zoom: zm, detail, film: filmTex.image.width, sharp, rest, frames, time, tier, gpu, pr: renderer.getPixelRatio(), W, H, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }
  };
  return rm;
})();
