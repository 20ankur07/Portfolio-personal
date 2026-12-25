/* The real 911 Turbo S. The model is "Porsche 911 with interior" by n.brizitskaya (CC BY 4.0), packed into porsche-model.js.
   This file unpacks it, gives it a studio to reflect, and lets its parts move: wheels, doors, wing, and the whole car in pieces. */
window.buildCar = function (T, renderer, car) {
  const S = 0.205, auto = { ready: false, radius: 0.349 * S }, root = new T.Group(); root.scale.setScalar(S); car.add(root);
  const CABIN = /leather|_int$|upholstery|belts|rug|dynamics|interior_grid|monitor|Mirror/, GLASS = /^windows/;

  /* a photo studio for the paint to reflect: dark room, long soft lights */
  function studio() {
    const s = new T.Scene(), lamp = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.05,.032,.022), vec3(.10,.14,.17), smoothstep(-.08,.06,h)); c = mix(c, vec3(.24,.30,.34), smoothstep(.1,1.,h)); gl_FragColor = vec4(c, 1.); }' })));
    lamp('#ffffff', 9, 3, 13, 0, 9, 0); lamp('#fff2df', 7, 12, 1.6, 9, 4.5, 3); lamp('#dcebff', 6, 12, 1.4, -9, 4.2, -2); lamp('#ffd7a8', 5, 5, 2.4, 4, 3.5, 10); lamp('#a9cbff', 4, 6, 2, -3, 3.2, -10);
    const pm = new T.PMREMGenerator(renderer), t = pm.fromScene(s, 0.012).texture; pm.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return t;
  }

  /* Let the graphics driver build the car's shaders on its own thread. three.js asks for the result at once, which would
     stop the page, so this first pass hides the question, waits for the driver, and then lets three.js find them ready. */
  async function warm() {
    const gl = renderer.getContext(), par = gl.getExtension('KHR_parallel_shader_compile'); if (!par) return;
    let scene = car; while (scene.parent) scene = scene.parent; const box = new T.Group(), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3)); box.visible = false;
    for (const n in mats) { const m = new T.Mesh(g, mats[n]); m.receiveShadow = true; box.add(m); } scene.add(box);
    const made = [], ask = gl.getProgramParameter, link = gl.linkProgram, check = renderer.debug.checkShaderErrors;
    try { renderer.debug.checkShaderErrors = false; gl.linkProgram = p => { made.push(p); link.call(gl, p); }; gl.getProgramParameter = () => 0; renderer.compile(scene, new T.PerspectiveCamera()); } finally { delete gl.linkProgram; delete gl.getProgramParameter; renderer.debug.checkShaderErrors = check; scene.remove(box); }
    for (let i = 0; i < 400 && !made.every(p => ask.call(gl, p, par.COMPLETION_STATUS_KHR)); i++) await tick();
    for (const n in mats) mats[n].dispose();
  }

  /* ---------- parts ---------- */
  const node = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); g.userData.home = g.position.clone(); p.add(g); return g; };
  const shell = node(root, 0, 0, 0), glass = node(root, 0, 0, 0), cabin = node(root, 0, 0, 0), wing = node(shell, 0, 0, 0), hubs = [], discs = [], doors = {}, mats = {}, skin = [];
  let hinge = 0, door = 0, doorT = 0, lift = 0, liftT = 0, apart = 0, apartT = 0, steer = 0, bright = 1, shade = -1;
  const tick = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 120); });

  auto.load = async function () {
    if (auto.asked) return; auto.asked = true;
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'porsche-model.js?v=15'; s.onload = ok; s.onerror = () => no(new Error('car model did not load')); document.head.append(s); });
    const D = window.MeshoptDecoder; await D.ready; const raw = atob(window.PORSCHE); window.PORSCHE = null;
    const all = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) all[i] = raw.charCodeAt(i);
    const hl = new DataView(all.buffer).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(all.subarray(4, 4 + hl))), cut = q => all.subarray(4 + hl + q[0], 4 + hl + q[0] + q[1]);
    await tick(); const env = studio(); await tick();

    const pics = await Promise.all(M.imgs.map(q => createImageBitmap(new Blob([cut(q)], { type: 'image/webp' })))), made = {};
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const tex = (q, colour) => { const k = q.join() + colour; if (made[k]) return made[k]; const t = new T.Texture(pics[q[0]]); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(q[1], q[2]); t.offset.set(q[3], q[4]); t.anisotropy = aniso; if (colour) t.encoding = T.sRGBEncoding; t.needsUpdate = true; return made[k] = t; };
    for (const n in M.mats) {
      const o = M.mats[n], m = new (o.cc ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)({ roughness: o.r, metalness: o.m, envMap: env, side: T.DoubleSide }); m.color.setRGB(...o.c); m.name = n;
      if (o.cc) { m.clearcoat = o.cc[0]; m.clearcoatRoughness = o.cc[1]; } if (o.o !== undefined) { m.transparent = true; m.opacity = o.o; m.depthWrite = false; }
      if (o.map) m.map = tex(o.map, true); if (o.normalMap) { m.normalMap = tex(o.normalMap, false); m.normalScale.set(...o.ns); } if (o.roughnessMap) m.roughnessMap = m.metalnessMap = tex(o.roughnessMap, false); if (o.aoMap) m.aoMap = tex(o.aoMap, false);
      if (o.e) { m.emissive.setRGB(...o.e); m.emissiveMap = tex(o.emissiveMap, true); m.emissiveIntensity = 1.6; } m.userData.env = CABIN.test(n) ? 0.55 : 1; mats[n] = m;
    }
    const b = mats.body_main; Object.assign(b, { normalMap: null, aoMap: mats.body_main.aoMap }); b.metalness = 0; b.roughness = 0.38; b.roughnessMap = b.metalnessMap = null; b.clearcoat = 1; b.clearcoatRoughness = 0.02;
    b.userData.env = 0.75; Object.assign(mats.windows, { opacity: 0.55, roughness: 0.02 }); mats.windows.color.set('#05090b'); mats.windows.userData.env = 1.6;
    auto.paint(hexes.body_main); auto.rims(hexes.rim_black); auto.calipers(hexes.brakes);
    // give every material the same set of maps (plain ones where it has none), so they all share a few shaders:
    // building a shader freezes the page for a moment, and thirty different ones froze it for seconds
    const plain = c => { const t = new T.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; }, white = plain([255, 255, 255, 255]), level = plain([128, 128, 255, 255]);
    for (const n in mats) { const m = mats[n]; if (!m.map) m.map = white; if (!m.normalMap) { m.normalMap = level; m.normalScale.set(0, 0); } if (!m.roughnessMap) m.roughnessMap = m.metalnessMap = white; if (!m.aoMap) m.aoMap = white; if (!m.emissiveMap) m.emissiveMap = white; }
    let room = 0; for (const t of Object.values(made)) { renderer.initTexture(t); room += t.image.width ** 2; if (room > 9e5) { room = 0; await tick(); } } pics.forEach(p => p.close && p.close());

    await warm();

    M.wheel.forEach(w => { const h = node(root, ...w), d = new T.Group(); h.rotation.order = 'YXZ'; h.add(d); hubs.push(h); discs.push(d); }); hinge = M.hinge.ang;
    for (const k of ['L', 'R']) { const s = k === 'R' ? 1 : -1; doors[k] = node(root, M.hinge.x * s, 0, M.hinge.z); doors[k].userData.s = s; }
    const un = (q, n, size) => { const o = new Uint8Array(n * size); D.decodeVertexBuffer(o, n, size, cut(q)); return o.buffer; }, groups = {};
    for (const p of M.prims) {
      const g = new T.BufferGeometry(), io = new Uint8Array(p.i * p.w), pos = new Int16Array(un(p.p, p.v, 8)); D.decodeIndexBuffer(io, p.i, p.w, cut(p.x));
      g.setIndex(new T.BufferAttribute(p.w === 2 ? new Uint16Array(io.buffer) : new Uint32Array(io.buffer), 1)); g.setAttribute('position', new T.BufferAttribute(pos, 4, true)); g.setAttribute('normal', new T.BufferAttribute(new Int16Array(un(p.n, p.v, 8)), 4, true));
      if (p.u) { const u = new T.BufferAttribute(new Float32Array(un(p.u, p.v, 8)), 2); g.setAttribute('uv', u); if (mats[p.mat].aoMap) g.setAttribute('uv2', u); }
      const box = new T.Box3(), v = new T.Vector3(); for (let i = 0; i < pos.length; i += 4) box.expandByPoint(v.set(pos[i], pos[i + 1], pos[i + 2])); box.min.divideScalar(32767); box.max.divideScalar(32767); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new T.Sphere());
      const m = new T.Mesh(g, mats[p.mat]), k = p.part, i = +k[1]; m.scale.setScalar(M.lim); m.raycast = () => {}; m.frustumCulled = false; m.receiveShadow = true; if (GLASS.test(p.mat) || p.mat === 'lights') m.renderOrder = 3;
      const home = k[0] === 'w' && k !== 'wing' ? discs[i] : k[0] === 'b' && k !== 'body' ? hubs[i] : k === 'doorL' ? doors.L : k === 'doorR' ? doors.R : k === 'wing' ? wing : GLASS.test(p.mat) ? glass : CABIN.test(p.mat) ? cabin : shell;
      if (home !== shell && home !== glass && home !== cabin && home !== wing) { const h = (home.parent === root ? home : home.parent).userData.home; m.position.copy(h).negate(); }
      if (CABIN.test(p.mat)) skin.push(m); (groups[p.mat] = groups[p.mat] || []).push([home, m]);
    }
    // one material a frame, so the picture never freezes while the graphics card takes it in
    for (const k in groups) { for (const [h, m] of groups[k]) h.add(m); await tick(); } await tick();
    root.traverse(o => { if (o.isMesh) o.frustumCulled = true; }); auto.ready = true; if (auto.onready) auto.onready();
  };

  /* ---------- controls ---------- */
  const hexes = { body_main: '#f7b500', rim_black: '#0b0c0d', brakes: '#b01217' };
  // the lights in here are strong, so the paint is mixed a little deeper to land on the colour asked for
  const tint = (n, hex) => { hexes[n] = hex; if (mats[n]) { const c = mats[n].color.set(hex); if (n === 'body_main') { const h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * 1.1), h.l).multiplyScalar(0.62); } } };
  auto.paint = hex => tint('body_main', hex); auto.calipers = hex => tint('brakes', hex);
  auto.rims = hex => { tint('rim_black', hex); if (mats.rim_black) mats.rim_black.roughness = hex === '#0b0c0d' ? 0.25 : 0.5; };
  auto.wing = k => { liftT = k; }; auto.doors = k => { doorT = k; }; auto.apart = k => { apartT = k; }; auto.steer = a => { steer = a; };
  auto.roll = d => { for (const w of discs) w.rotation.x += d / auto.radius; };
  // far: the cabin is too small to see, so it is not drawn. light: how lit the room is
  auto.step = function (dt, calm, far, light) {
    if (!discs.length) return; const go = (a, b, k) => calm ? b : a + (b - a) * (1 - Math.exp(-k * dt));
    door = go(door, doorT, 4); lift = go(lift, liftT, 4); apart = go(apart, apartT, 7); const e = apart;
    hubs.forEach((h, i) => { const q = h.userData.home; h.position.set(q.x + Math.sign(q.x) * 0.85 * e, q.y, q.z + Math.sign(q.z) * 0.25 * e); if (i < 2) h.rotation.y += (steer - h.rotation.y) * Math.min(1, dt * 12); });
    for (const k in doors) { const d = doors[k], s = d.userData.s, q = d.userData.home; d.position.set(q.x + s * 0.75 * e, 0.42 * e, q.z); d.rotation.y = hinge * s * 1.25 * Math.max(door, e * 0.35); }
    wing.position.set(0, 0.07 * lift + 0.45 * e, -0.02 * lift - 0.35 * e); wing.rotation.x = 0; shell.position.y = 0.95 * e; glass.position.y = 1.45 * e;
    const show = !far || door > 0.05 || e > 0.05; if (skin.length && skin[0].visible !== show) skin.forEach(m => { m.visible = show; });
    bright = 0.3 + 0.7 * light; if (Math.abs(bright - shade) > 0.01) { shade = bright; for (const n in mats) mats[n].envMapIntensity = mats[n].userData.env * bright; }
  };
  auto.state = () => ({ ready: auto.ready, door, lift, apart });
  return auto;
};
