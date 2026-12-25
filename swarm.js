/* The living wallpaper: layered mountains drawn by a shader, with a swarm of particles in front that
   forms a shape for whatever is open. Everything is computed per pixel, so it is sharp at any size.
   makeSwarm runs on the graphics card. flatSwarm is the small version for browsers without WebGL. */
(function () {
  const PW = 2.3, PH = PW * 9 / 16, DISPLAY = '"Darker Grotesque","Arial Narrow",sans-serif';

  /* ---------- shapes, drawn once on a small canvas and turned into points ---------- */
  const draw = {
    name(g, tall) { g.font = `900 ${tall ? 196 : 176}px ${DISPLAY}`; if (tall) { g.fillText('Ankur', 400, 190); g.fillText('Giri', 400, 340); } else g.fillText('Ankur Giri', 400, 278); },
    work(g) { [70, 120, 105, 180, 250, 330].forEach((h, i) => g.fillRect(190 + i * 74, 390 - h, 50, h)); },
    about(g) { g.beginPath(); g.arc(400, 145, 82, 0, 7); g.fill(); g.beginPath(); g.ellipse(400, 395, 165, 130, 0, Math.PI, 0); g.fill(); },
    skills(g) { g.fillRect(200, 214, 400, 22); for (const s of [-1, 1]) { g.fillRect(400 + s * 170 - 22, 95, 44, 260); g.fillRect(400 + s * 228 - 18, 130, 36, 190); g.fillRect(400 + s * 275 - 13, 170, 26, 110); } },
    music(g) { g.lineWidth = 7; for (const r of [175, 150, 125, 100]) { g.beginPath(); g.arc(400, 225, r, 0, 7); g.stroke(); } g.beginPath(); g.arc(400, 225, 66, 0, 7); g.arc(400, 225, 14, 0, 7, true); g.fill(); },
    away(g) { g.beginPath(); g.moveTo(110, 395); g.lineTo(300, 120); g.lineTo(395, 262); g.lineTo(480, 170); g.lineTo(690, 395); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(232, 226); g.lineTo(270, 206); g.lineTo(298, 232); g.lineTo(330, 204); g.lineTo(366, 228); g.lineTo(366, 242); g.lineTo(330, 220); g.lineTo(298, 248); g.lineTo(270, 222); g.lineTo(228, 244); g.fill(); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(585, 110, 42, 0, 7); g.fill(); },
    garage(g) {
      const p = [[0.03, 0.34], [0.1, 0.52], [0.4, 0.66], [0.95, 0.8], [1.4, 0.88], [1.75, 1.1], [2.1, 1.25], [2.5, 1.3], [3.05, 1.22], [3.6, 1.04], [4.05, 0.9], [4.42, 0.8], [4.52, 0.55], [4.45, 0.24], [0.1, 0.22]], X = x => 60 + x * 150, Y = y => 335 - y * 150;
      g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); g.fill(); g.fillRect(X(3.95), Y(1.16), 92, 9); g.fillRect(X(4.15), Y(1.12), 9, 34);
      g.globalCompositeOperation = 'destination-out'; for (const x of [1, 3.45]) { g.beginPath(); g.arc(X(x), Y(0.35), 66, 0, 7); g.fill(); } g.beginPath(); g.moveTo(X(1.62), Y(0.94)); g.lineTo(X(2.12), Y(1.17)); g.quadraticCurveTo(X(2.6), Y(1.25), X(3.0), Y(1.13)); g.lineTo(X(3.3), Y(0.96)); g.fill();
      g.globalCompositeOperation = 'source-over'; for (const x of [1, 3.45]) { g.lineWidth = 12; g.beginPath(); g.arc(X(x), Y(0.35), 46, 0, 7); g.stroke(); g.beginPath(); g.arc(X(x), Y(0.35), 13, 0, 7); g.fill(); }
    },
    contact(g) { g.beginPath(); g.roundRect ? g.roundRect(195, 105, 410, 260, 26) : g.rect(195, 105, 410, 260); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 17; g.lineJoin = 'round'; g.beginPath(); g.moveTo(190, 120); g.lineTo(400, 268); g.lineTo(610, 120); g.stroke(); g.globalCompositeOperation = 'source-over'; }
  };
  const c2 = document.createElement('canvas'); c2.width = 800; c2.height = 450; const g2 = c2.getContext('2d', { willReadFrequently: true });
  // returns points in screen units, centred on 0, y up
  // kind is a name from the list above, or "n:" and a short text to spell
  function points(kind, n, tall) {
    g2.clearRect(0, 0, 800, 450); g2.fillStyle = g2.strokeStyle = '#fff'; g2.textAlign = 'center'; g2.save();
    if (kind.startsWith('n:')) { const t = kind.slice(2); let s = 330; do { s -= 10; g2.font = `900 ${s}px ${DISPLAY}`; } while (g2.measureText(t).width > 620); g2.fillText(t, 400, 225 + s * 0.3); } else (draw[kind] || draw.name)(g2, tall);
    g2.restore();
    const d = g2.getImageData(0, 0, 800, 450).data, hit = []; for (let y = 0; y < 450; y += 2) for (let x = 0; x < 800; x += 2) if (d[(y * 800 + x) * 4 + 3] > 128) hit.push(x, y);
    const out = new Float32Array(n * 2), m = hit.length / 2; out.area = m; if (!m) return out;
    for (let i = m - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0, x = hit[i * 2], y = hit[i * 2 + 1]; hit[i * 2] = hit[j * 2]; hit[i * 2 + 1] = hit[j * 2 + 1]; hit[j * 2] = x; hit[j * 2 + 1] = y; }
    for (let i = 0; i < n; i++) { const k = i % m; out[i * 2] = (hit[k * 2] + Math.random() * 2 - 400) / 800 * PW; out[i * 2 + 1] = (225 - hit[k * 2 + 1] - Math.random() * 2) / 800 * PW; } return out;
  }

  const WALLS = [
    { name: 'Dusk', top: '#070b1d', low: '#5a4a74', sun: '#ff9a72', far: '#4d466f', near: '#070a16', a: '#ffe3bd', b: '#ff8f73', aurora: 0 },
    { name: 'Aurora', top: '#03100f', low: '#123b43', sun: '#2c8f88', far: '#17434b', near: '#020809', a: '#e6fff4', b: '#5fe0b4', aurora: 1 },
    { name: 'Lavender', top: '#0c0a16', low: '#6c6394', sun: '#c9b8ff', far: '#544c78', near: '#0a0813', a: '#f5f0ff', b: '#a994f5', aurora: 0.12 }
  ];
  /* Where the computer screen sits on the page while its desktop is open, in CSS pixels. Wide pages show the whole monitor;
   narrow ones (phones) are filled by the screen. The same numbers go to the stylesheet, for the dock and windows. */
window.Glass = (function () {
  let key = '', g = null;
  return function () {
    const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight; if (key === W + 'x' + H) return g; key = W + 'x' + H;
    const framed = W > 760 && W / H > 1.2, h = framed ? Math.min(H - 24 - 62, (W - 72) * 9 / 16) : H, w = framed ? h * 16 / 9 : W, x = (W - w) / 2, y = framed ? 24 + (H - 86 - h) * 0.45 : 0;
    g = { framed, x, y, w, h }; const s = document.documentElement.style; for (const [k, v] of [['--gx', x], ['--gy', y], ['--gw', w], ['--gb', H - y - h]]) s.setProperty(k, v.toFixed(1) + 'px'); return g;
  };
})(); window.Glass(); addEventListener('resize', window.Glass);
window.Walls = WALLS;

  window.makeSwarm = function (T, renderer, phone) {
    const gl2 = renderer.capabilities.isWebGL2, SIDE = phone ? 128 : 160, N = SIDE * SIDE, type = gl2 && renderer.extensions.get('EXT_color_buffer_float') ? T.FloatType : T.HalfFloatType;
    const group = new T.Group(), keys = ['top', 'low', 'sun', 'far', 'near', 'a', 'b'], col = {}, goal = {}; keys.forEach(k => { col[k] = new T.Color(WALLS[0][k]); goal[k] = new T.Color(WALLS[0][k]); });
    const U = { t: { value: 0 }, on: { value: 0 }, m: { value: new T.Vector2() }, aurora: { value: 0 } }; keys.forEach(k => { U[k] = { value: col[k] }; });
    /* wallpaper */
    const wall = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.ShaderMaterial({
      uniforms: U, extensions: { derivatives: true }, vertexShader: 'varying vec2 P; void main(){ P = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `
        varying vec2 P; uniform float t, on, aurora; uniform vec2 m; uniform vec3 top, low, sun, far, near;
        float h1(float n){ return fract(sin(n) * 43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n1(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); }
        float ridge(float x){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * (1. - abs(2. * n1(x) - 1.)); x = x * 2.07 + 11.3; a *= .5; } return s; }
        void main(){
          vec2 p = P; vec3 c = mix(low, top, smoothstep(-.22, .5, p.y));
          vec2 q = p - vec2(.52, -.02) - m * .02; float d = length(q); c += sun * (exp(-d * d * 7.) * .34 + exp(-d * d * 60.) * .18); float w = fwidth(d); c = mix(c, mix(sun, vec3(1.), .55), (1. - smoothstep(.088 - w, .088 + w, d)) * (1. - aurora * .8));
          vec2 g = p * 34. - m * .25, id = floor(g), f = fract(g) - .5; float r = h2(id); vec2 o = (vec2(h2(id + 3.), h2(id + 7.)) - .5) * .7; float sr = .035 + .05 * h2(id + 5.); float sd = length(f - o), sw = 34. * fwidth(p.y) + .002;
          c += step(.8, r) * (1. - smoothstep(sr - sw, sr + sw, sd)) * smoothstep(-.02, .4, p.y) * (.4 + .32 * sin(t * (.4 + r) + r * 40.)) * .9;
          if (aurora > .01) for (int i = 0; i < 3; i++) { float k = float(i), y = .16 + k * .1 + .09 * sin(p.x * (1.7 + k * .6) + t * .11 + k * 2.) + .07 * (n1(p.x * 3.1 + t * .08 + k * 9.) - .5); float a = p.y - y; c += aurora * mix(vec3(.05, .55, .38), vec3(.28, .2, .62), smoothstep(0., .3, a)) * smoothstep(-.02, .03, a) * exp(-max(a, 0.) * 6.5) * (.45 + .4 * n1(p.x * 26. + t * .35 + k * 5.)); }
          for (int i = 0; i < 5; i++) { float k = float(i) / 4.; float y = mix(-.02, -.6, k) + mix(.33, .2, k) * (ridge(p.x * mix(1.05, 1.9, k) + float(i) * 17.3 + m.x * mix(.012, .07, k)) - .45) + m.y * mix(.004, .022, k);
            float e = p.y - y, a = fwidth(e); vec3 rc = mix(far, near, pow(k, .7)); rc = mix(rc, mix(low, sun, .16), .62 * (1. - k) * smoothstep(0., .34, -e)); c = mix(c, rc, 1. - smoothstep(-a, a, e)); }
          c *= 1. - .42 * smoothstep(.55, 1.25, length(p * vec2(.86, 1.25))); c += (h2(gl_FragCoord.xy) - .5) / 255.;
          gl_FragColor = vec4(max(c, 0.) * on, 1.);
          #include <encodings_fragment>
        }` })); group.add(wall);

    /* the swarm: position and speed live in a texture and are moved on by a shader each frame */
    const rt = () => new T.WebGLRenderTarget(SIDE, SIDE, { type, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, stencilBuffer: false });
    let A = rt(), B = rt(); const start = new Float32Array(N * 4), aim = new Float32Array(N * 4); for (let i = 0; i < N; i++) { start[i * 4] = (Math.random() - 0.5) * PW * 1.2; start[i * 4 + 1] = (Math.random() - 0.5) * PH * 1.2; }
    const tex = a => { const t = new T.DataTexture(a, SIDE, SIDE, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t; }, seedT = tex(start), aimT = tex(aim);
    const S = { pos: { value: seedT }, aim: { value: aimT }, dt: { value: 0 }, t: U.t, mouse: { value: new T.Vector2(9, 9) }, push: { value: 0 }, fit: { value: new T.Vector3(0, 0, 1) }, wide: { value: PW }, burst: { value: 0 } };
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: S, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `
        precision highp float; varying vec2 u; uniform sampler2D pos, aim; uniform float dt, t, push, wide, burst; uniform vec2 mouse; uniform vec3 fit;
        float n(vec2 p){ return sin(p.x * 1.7 + sin(p.y * 1.3 + t * .21)) + sin(p.y * 1.9 + sin(p.x * 1.1 - t * .17)) + .5 * sin((p.x + p.y) * 3.1 + t * .3); }
        vec2 curl(vec2 p){ float e = .05; return vec2(n(p + vec2(0., e)) - n(p - vec2(0., e)), n(p - vec2(e, 0.)) - n(p + vec2(e, 0.))) / (2. * e); }
        void main(){
          vec4 s = texture2D(pos, u), a = texture2D(aim, u); vec2 p = s.xy, v = s.zw, f; float free = step(.5, a.w), r = a.z;
          vec2 goal = a.xy * fit.z + fit.xy; vec2 flow = curl(p * 2.6 + r * .6);
          f = mix((goal - p) * (15. + 16. * r) + flow * (.05 + burst * 3.2), flow * .16 - v * .4, free);
          vec2 d = p - mouse; float l = length(d) + 1e-4; f += d / l * exp(-l * l * 90.) * push * (7. + 5. * r); f += vec2(-d.y, d.x) / l * exp(-l * l * 60.) * push * 2.4;
          v = (v + f * dt) * exp(-mix(6.4, 1.6, free) * dt); p += v * dt;
          vec2 b = vec2(wide * .56, ${(PH * 0.56).toFixed(3)}); if (free > .5) p = mod(p + b, 2. * b) - b;
          gl_FragColor = vec4(p, v);
        }` })); quad.frustumCulled = false; const sim = new T.Scene(), eye = new T.Camera(); sim.add(quad);
    const uv = new Float32Array(N * 3); for (let i = 0; i < N; i++) uv.set([(i % SIDE + 0.5) / SIDE, (((i / SIDE) | 0) + 0.5) / SIDE, 0], i * 3);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(uv, 3)); const D = { pos: S.pos, aim: S.aim, on: U.on, a: U.a, b: U.b, px: { value: 1 }, size: { value: 1 }, t: U.t };
    const dots = new T.Points(geo, new T.ShaderMaterial({ uniforms: D, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `
        uniform sampler2D pos, aim; uniform float px, size, t; uniform vec3 a, b; varying vec3 c; varying float al;
        void main(){ vec4 s = texture2D(pos, position.xy), g = texture2D(aim, position.xy); float sp = clamp(length(s.zw) * 1.1, 0., 1.), free = step(.5, g.w);
          vec4 mv = modelViewMatrix * vec4(s.xy, .004 + .05 * g.z * g.z * (1. - free * .4), 1.); gl_Position = projectionMatrix * mv; float w = mix(.0046, .0074, g.z * g.z) * size * mix(1., .8, free); float P = w * px / -mv.z; gl_PointSize = max(P, 1.4); vec2 inside = 1. - smoothstep(vec2(${(PW / 2 - 0.02).toFixed(3)}, ${(PH / 2 - 0.02).toFixed(3)}), vec2(${(PW / 2).toFixed(3)}, ${(PH / 2).toFixed(3)}), abs(s.xy)); al = inside.x * inside.y * min(1., P * P / 2.) * mix(.62, .3 + .2 * sin(t * .8 + g.z * 50.), free); c = mix(a, b, clamp(sp + g.z * .28, 0., 1.)); }`,
      fragmentShader: `varying vec3 c; varying float al; uniform float on; void main(){ float r = length(gl_PointCoord - .5); float k = smoothstep(.5, .22, r); if (k < .01) discard; gl_FragColor = vec4(c, k * al * on);
        #include <encodings_fragment>
        }` })); dots.frustumCulled = false; dots.raycast = () => {}; group.add(dots);
    let kind = '', tall = false, burst = 0, pull = 0, first = true, aur = 0, area = 9000; const fitTo = new T.Vector3(0, 0, 1), mGoal = new T.Vector2(), push = { x: 9, y: 9, s: 0 };
    return {
      group, wall, PW, PH, count: N,
      shape(k, isTall) { if (k === kind && isTall === tall) return; kind = k; tall = isTall; const p = points(k, N, isTall); area = p.area; for (let i = 0; i < N; i++) { const free = i % 6 === 0; aim[i * 4] = p[i * 2]; aim[i * 4 + 1] = p[i * 2 + 1]; aim[i * 4 + 2] = (i * 0.754877) % 1; aim[i * 4 + 3] = free ? 1 : 0; } aimT.needsUpdate = true; burst = first ? 0.2 : 1; first = false; pull = 0; },
      // where the shape sits on the screen, and how big
      place(x, y, s, vw) { fitTo.set(x, y, s); pull = 0; S.wide.value = Math.min(PW, vw || PW); D.size.value = Math.max(0.34, Math.min(1.1, Math.sqrt(area / 17000) * s * 1.04)) * (phone ? 1.25 : 1); },
      pointer(x, y, speed) { if (push.x > 8) { push.x = x; push.y = y; } push.x = x; push.y = y; push.s = Math.min(1, push.s + speed); },
      wallpaper(i) { const w = WALLS[i]; keys.forEach(k => goal[k].set(w[k])); aur = w.aurora; },
      colour: col, level(v) { U.on.value = v; },
      step(dt, px, calm) {
        const k = 1 - Math.exp(-2.4 * dt); keys.forEach(n => col[n].lerp(goal[n], calm ? 1 : k)); U.aurora.value += (aur - U.aurora.value) * (calm ? 1 : k); if (!calm) U.t.value += dt; D.px.value = px;
        mGoal.set(push.x > 8 ? 0 : push.x, push.x > 8 ? 0 : push.y); U.m.value.lerp(mGoal, calm ? 0 : k); S.fit.value.lerp(fitTo, calm ? 1 : 1 - Math.exp(-5 * dt)); S.mouse.value.set(push.x, push.y); S.push.value = push.s; push.s *= Math.exp(-3.2 * dt); burst *= calm ? 0 : Math.exp(-3.4 * dt); S.burst.value = burst;
        const old = renderer.getRenderTarget(), runs = calm && pull++ < 3 ? 90 : 1; S.dt.value = calm ? 0.02 : Math.min(dt, 0.033);
        for (let i = 0; i < runs; i++) { renderer.setRenderTarget(A); renderer.render(sim, eye); S.pos.value = A.texture; const q = A; A = B; B = q; } renderer.setRenderTarget(old);
      }
    };
  };

  /* ---------- the version without WebGL ---------- */
  window.ridgeArt = function () {
    const ridge = (n, base, amp) => { let d = ''; for (let x = 0; x <= 1600; x += 8) d += (x ? 'L' : 'M') + x + ' ' + (base - amp * (1.02 - 0.6 * Math.abs(Math.sin(x * 0.0041 + n * 2.3 + 0.5)) - 0.25 * Math.abs(Math.sin(x * 0.0113 + n * 4.1)) - 0.11 * Math.abs(Math.sin(x * 0.031 + n)) - 0.05 * Math.abs(Math.sin(x * 0.09 + n * 3)))).toFixed(1); return `<path class="r${n}" d="${d}V900H0Z"/>`; };
    return `<svg class="ridges" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="1210" cy="520" r="52"/>${ridge(0, 640, 260)}${ridge(1, 740, 230)}${ridge(2, 830, 180)}${ridge(3, 890, 110)}</svg>`;
  };
  window.flatSwarm = function (cv) {
    const N = 2600, g = cv.getContext('2d'), p = new Float32Array(N * 4); let aim = null, last = 0, kind = '', tall = false, w = 0, h = 0, mx = -9999, my = 0, fit = [0, 0, 1]; for (let i = 0; i < N; i++) { p[i * 4] = Math.random() * 1600; p[i * 4 + 1] = Math.random() * 900; }
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
    return {
      shape(k, t) { if (k !== kind || t !== tall) { kind = k; tall = t; aim = points(k, N, t); } }, place(x, y, s) { fit = [x, y, s]; },
      step(calm) {
        const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!W || !aim) return; if (W !== w || H !== h) { w = W; h = H; cv.width = W * d; cv.height = H * d; } const u = Math.max(W / PW, H / PH); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#ffe3bd';
        // slow machines take several steps a frame, so the shape still forms in about a second
        const now = performance.now(), runs = calm ? 1 : Math.max(1, Math.min(8, Math.round((now - last) / 16.7))); last = now;
        for (let q = 1; q < runs; q++) for (let i = 0; i < N; i++) { const j = i * 4, e = 0.012 * (0.6 + i % 7 / 7); p[j + 2] = (p[j + 2] + (W / 2 + (aim[i * 2] * fit[2] + fit[0]) * u - p[j]) * e) * 0.87; p[j + 3] = (p[j + 3] + (H / 2 - (aim[i * 2 + 1] * fit[2] + fit[1]) * u - p[j + 1]) * e) * 0.87; p[j] += p[j + 2]; p[j + 1] += p[j + 3]; }
        for (let i = 0; i < N; i++) { const j = i * 4, tx = W / 2 + (aim[i * 2] * fit[2] + fit[0]) * u, ty = H / 2 - (aim[i * 2 + 1] * fit[2] + fit[1]) * u; if (calm) { p[j] = tx; p[j + 1] = ty; } else { const dx = p[j] - mx, dy = p[j + 1] - my, q = Math.exp(-(dx * dx + dy * dy) / 3600) * 3.4, l = Math.hypot(dx, dy) + 0.01; p[j + 2] = (p[j + 2] + (tx - p[j]) * 0.012 * (0.6 + i % 7 / 7) + dx / l * q) * 0.87; p[j + 3] = (p[j + 3] + (ty - p[j + 1]) * 0.012 * (0.6 + i % 7 / 7) + dy / l * q) * 0.87; p[j] += p[j + 2]; p[j + 1] += p[j + 3]; } g.globalAlpha = 0.55 + (i % 5) * 0.1; g.beginPath(); g.arc(p[j], p[j + 1], 1.1 + (i % 4) * 0.35, 0, 7); g.fill(); }
      }
    };
  };
})();
