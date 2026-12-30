/* A 911 Turbo S, lofted from cross-sections in metres. Windows, lamps, vents and shut lines are
   worked out per pixel in the shader, so they stay sharp however close the camera gets. */
window.buildCar = function (T, renderer, car) {
  const S = 0.205, LEN = 4.535, MID = LEN / 2, FW = 1.0, RW = 3.45, R = 0.35;
  const table = pts => L => { let i = 0; while (i < pts.length - 2 && L > pts[i + 1][0]) i++; const p = k => pts[Math.max(0, Math.min(pts.length - 1, k))], a = p(i), b = p(i + 1), t = Math.max(0, Math.min(1, (L - a[0]) / (b[0] - a[0]))), h = b[0] - a[0], ma = (b[1] - p(i - 1)[1]) / (b[0] - p(i - 1)[0] || 1) * h, mb = (p(i + 2)[1] - a[1]) / (p(i + 2)[0] - a[0] || 1) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * ma + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * mb; };
  const bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));

  function loft(rows, cols, point) {
    const pos = [], aux = [], idx = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const [L, x, y, c] = point(i / rows, j / cols * Math.PI); pos.push(x * S, y * S, (MID - L) * S); aux.push(L, c); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aux', new T.Float32BufferAttribute(aux, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

  /* body */
  const top = table([[0, 0.56], [0.25, 0.64], [0.6, 0.71], [1.0, 0.77], [1.4, 0.85], [1.9, 0.89], [2.6, 0.905], [3.3, 0.94], [3.8, 0.9], [4.15, 0.85], [4.38, 0.82], [LEN, 0.79]]);
  const wide = table([[0, 0.8], [0.25, 0.86], [0.6, 0.9], [1.0, 0.925], [1.5, 0.905], [2.1, 0.89], [2.7, 0.9], [3.1, 0.945], [3.5, 0.955], [3.95, 0.93], [4.3, 0.88], [LEN, 0.84]]);
  const body = loft(150, 72, (u, th) => {
    const L = LEN * (0.5 - 0.5 * Math.cos(u * Math.PI)), nose = Math.sqrt(1 - (1 - Math.min(1, L / 0.42)) ** 2), tail = Math.sqrt(1 - (1 - Math.min(1, (LEN - L) / 0.2)) ** 2), rnd = Math.min(0.28 + 0.72 * nose, 0.5 + 0.5 * tail) * (L <= 0 || L >= LEN ? 0.0 : 1);
    const b = 0.17 + 0.13 * Math.max(0, (L - 3.9) / 0.63), h = top(L), mid = 0.42, c = Math.cos(th), s = Math.sin(th);
    let x = wide(L) * pw(c, 0.4), y = b + (h - b) * Math.pow(s, 0.62); const f = (y - b) / (h - b); x *= 1 - 0.07 * (1 - f) ** 3 - 0.02 * f;
    y += (0.075 * bump(Math.abs(x), 0.68, 0.17) * bump(L, 0.78, 0.42) + 0.035 * bump(Math.abs(x), 0.74, 0.16) * bump(L, 3.45, 0.55)) * Math.pow(s, 0.4);
    return [L, x * (0.35 + 0.65 * rnd) * (rnd ? 1 : 0), mid + (y - mid) * rnd, Math.abs(c)];
  });
  /* cabin */
  const roof = table([[1.28, 0.84], [1.5, 0.98], [1.8, 1.135], [2.1, 1.25], [2.4, 1.3], [2.8, 1.275], [3.2, 1.19], [3.6, 1.06], [3.95, 0.935], [4.15, 0.86]]);
  const cabW = table([[1.28, 0.63], [1.6, 0.71], [2.3, 0.735], [2.9, 0.715], [3.4, 0.63], [3.8, 0.53], [4.15, 0.42]]);
  const cabin = loft(90, 60, (u, th) => { const L = 1.28 + 2.87 * u, b = 0.78, h = Math.max(b + 0.02, roof(L)), c = Math.cos(th), s = Math.sin(th), f = Math.pow(s, 0.6); return [L, cabW(L) * pw(c, 0.5) * (1 - 0.27 * f * Math.min(1, (h - b) / 0.4)), b + (h - b) * f, Math.abs(c)]; });

  /* a soft studio for the paint to reflect */
  const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256; const e = ec.getContext('2d'), q = e.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#5c7f8c'); q.addColorStop(0.47, '#1d3942'); q.addColorStop(0.53, '#2a1a10'); q.addColorStop(1, '#0c0705'); e.fillStyle = q; e.fillRect(0, 0, 512, 256);
  e.filter = 'blur(3px)'; e.fillStyle = '#fff'; e.fillRect(40, 34, 120, 26); e.fillRect(300, 26, 150, 22); e.fillStyle = '#ffd3a1'; e.fillRect(210, 78, 46, 34); e.fillStyle = '#9fc6ff'; e.fillRect(440, 84, 60, 26);
  const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding; const pm = new T.PMREMGenerator(renderer), env = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose();

  const paint = new T.Color('#f7b500'), uni = { paint: { value: paint } };
  const lib = `
    varying vec3 vM; varying vec2 vA; uniform vec3 paint;
    float ed(float d){ float w = max(fwidth(d), 1e-5); return 1. - smoothstep(-w, w, d); }
    float bx(vec2 p, vec2 c, vec2 h, float r){ vec2 k = abs(p - c) - h + r; return length(max(k, 0.)) + min(max(k.x, k.y), 0.) - r; }`;
  function skin(code) {
    const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: 0.32, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04, envMap: env, envMapIntensity: 1.5 }); m.extensions = { derivatives: true }; m.side = T.DoubleSide; m.customProgramCacheKey = () => code;
    m.onBeforeCompile = s => {
      s.uniforms.paint = uni.paint;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying vec3 vM; varying vec2 vA;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvM = position / ${S}; vA = aux;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + lib)
        .replace('#include <color_fragment>', `float L = vA.x, C = vA.y, X = abs(vM.x), Y = vM.y; float black = 0., glassy = 0.; vec3 lit = vec3(0.); vec3 base = paint;\n${code}\nif (!gl_FrontFacing) { black = 1.; lit = vec3(0.); } base = mix(base, vec3(.006,.007,.008), black); base = mix(base, vec3(.004,.007,.009), glassy); diffuseColor.rgb = base;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, .6, black), .05, glassy);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lit;');
    };
    return m;
  }
  const bodyM = skin(`
    float dF = length(vec2(L - ${FW.toFixed(2)}, Y - ${R})), dR = length(vec2(L - ${RW}, Y - ${R}));
    if (X > .4 && (dF < .4 || dR < .41)) discard;
    black = max(black, ed(Y - .215));
    if (L < .6) { black = max(black, ed(bx(vec2(X, Y), vec2(.55, .345), vec2(.2, .07), .05))); black = max(black, ed(bx(vec2(X, Y), vec2(0., .29), vec2(.27, .035), .03))); }
    if (X > .55) { black = max(black, ed(bx(vec2(L + (Y - .62) * .4, Y), vec2(2.9, .62), vec2(.05, .15), .04)));
      float door = min(abs(L - 1.55 - .05 * sin(Y * 6.)), abs(L - 2.62 - (Y - .6) * .25)); if (Y > .3 && Y < .86) black = max(black, .85 * ed(door - .005)); if (L > 1.55 && L < 2.66) black = max(black, .85 * ed(abs(Y - .3) - .005));
      black = max(black, .8 * ed(bx(vec2(L, Y), vec2(2.42, .735), vec2(.085, .014), .012))); }
    if (Y > .66 && L < 1.4 && L > .45) { float hood = abs(X - (.40 + .13 * (L - .6))); if (L > .56) black = max(black, .7 * ed(hood - .004)); if (X < .42) black = max(black, .7 * ed(abs(L - .56 - .1 * X * X) - .004)); }
    if (L > 3.68 && L < 4.22 && Y > .7) { float gr = ed(bx(vec2(X, L), vec2(0., 3.95), vec2(.42, .2), .05)); black = max(black, gr * ed(abs(fract(L * 17.) - .5) - .3)); }
    if (L < 1. && Y > .5) { vec2 k = vec2((X - .665) / .125, (L - .55) / .19); float r = length(k); float in1 = ed(r - 1.); black = max(black, ed(abs(r - 1.) - .06)); base = mix(base, vec3(.35,.4,.43), in1);
      vec2 d4 = abs(k) - vec2(.36); float dots = ed(length(d4) - .2); lit += in1 * (vec3(.12,.13,.14) + dots * vec3(3.4,3.3,3.)); }
    if (L > 4.1) { float bar = ed(bx(vec2(X, Y), vec2(0., .69), vec2(.83, .02), .018)); black = max(black, ed(bx(vec2(X, Y), vec2(0., .69), vec2(.86, .038), .03))); lit += bar * vec3(2.6,.06,.03);
      black = max(black, ed(bx(vec2(X, Y), vec2(0., .37), vec2(.6, .11), .05))); }`);
  const cabM = skin(`
    float H = 1.3 - .17 * pow(abs(L - 2.42), 1.9);
    float side = ed(.755 - C) * ed(.925 - Y) * ed(L - 3.3 + (Y - .95) * .9) * ed(1.5 + (Y - .92) * 1.55 - L);
    glassy = max(glassy, side);
    glassy = max(glassy, ed(C - .67) * ed(L - 2.1 + C * C * .12) * ed(1.37 - L));
    glassy = max(glassy, ed(C - .62) * ed(3.02 + C * C * .1 - L) * ed(L - 3.66 + C * C * .3));
    black = max(black, side * ed(abs(L - 2.66) - .02));
    if (L > 3.7) black = max(black, ed(bx(vec2(X, L), vec2(0., 3.95), vec2(.36, .17), .05)) * ed(abs(fract(L * 17.) - .5) - .3));`);
  const mesh = (g, m, p = car) => { const o = new T.Mesh(g, m); o.raycast = () => {}; p.add(o); return o; };
  mesh(body, bodyM); mesh(cabin, cabM);

  /* parts */
  const dark = new T.MeshStandardMaterial({ color: '#0c0e10', roughness: 0.6, envMap: env, envMapIntensity: 0.5 }), rubber = new T.MeshStandardMaterial({ color: '#0d0f10', roughness: 0.85 }), alloy = new T.MeshStandardMaterial({ color: '#3a3e42', roughness: 0.25, metalness: 0.95, envMap: env, envMapIntensity: 2.2 }), bright = new T.MeshStandardMaterial({ color: '#c8cdd0', roughness: 0.22, metalness: 1, envMap: env, envMapIntensity: 1.6 });
  const solid = new T.MeshPhysicalMaterial({ color: paint, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04, envMap: env, envMapIntensity: 1.5 });
  const put = (o, x, y, L) => { o.position.set(x * S, y * S, (MID - L) * S); return o; }, rbox = (w, h, d, r) => new T.RoundedBoxGeometry(w * S, h * S, d * S, 4, r * S), cyl = (r, w, n = 48) => new T.CylinderGeometry(r * S, r * S, w * S, n).rotateZ(Math.PI / 2);
  put(mesh(rbox(1.3, 0.34, 4.0, 0.05), dark), 0, 0.36, 2.3);
  put(mesh(rbox(1.5, 0.09, 0.5, 0.04), dark), 0, 0.225, 0.42);
  const wheels = [], tyre = new T.LatheGeometry([[0.262, -0.12], [0.31, -0.135], [0.338, -0.12], [R, -0.085], [R, 0.085], [0.338, 0.12], [0.31, 0.135], [0.262, 0.12]].map(p => new T.Vector2(p[0] * S, p[1] * S)), 64).rotateZ(Math.PI / 2);
  const barrel = new T.CylinderGeometry(0.266 * S, 0.266 * S, 0.22 * S, 64, 1, true).rotateZ(Math.PI / 2), lip = new T.TorusGeometry(0.258 * S, 0.011 * S, 12, 72).rotateY(Math.PI / 2);
  // order matters: rear then front on each side, front wheels steer
  for (const sx of [-1, 1]) for (const L of [RW, FW]) {
    put(mesh(cyl(0.3, 0.2), dark), sx * 0.5, R, L); const w = new T.Group(); put(w, sx * 0.79, R, L); car.add(w); mesh(tyre, rubber, w);
    const inner = alloy.clone(); inner.side = T.DoubleSide; inner.color.set('#22262a'); mesh(barrel, inner, w); mesh(lip, bright, w).position.x = sx * 0.112 * S; mesh(cyl(0.2, 0.02), bright, w).position.x = sx * 0.02 * S;
    for (let i = 0; i < 5; i++) for (const o of [-0.15, 0.15]) { const a = new T.Group(); a.rotation.x = i * 1.2566 + o; const sp = mesh(rbox(0.026, 0.225, 0.03, 0.01), alloy, a); sp.position.set(sx * 0.1 * S, 0.147 * S, 0); w.add(a); }
    mesh(cyl(0.05, 0.05, 6), bright, w).position.x = sx * 0.108 * S; const cal = put(mesh(rbox(0.05, 0.2, 0.09, 0.02), new T.MeshStandardMaterial({ color: '#e8b400', roughness: 0.4 })), sx * 0.835, R, L + 0.17); cal.renderOrder = 1; wheels.push(w);
  }
  for (const sx of [-1, 1]) {
    const m = put(mesh(new T.SphereGeometry(0.1 * S, 24, 16), solid), sx * 0.93, 0.965, 1.83); m.scale.set(1, 0.68, 0.62); put(mesh(rbox(0.16, 0.025, 0.05, 0.01), dark), sx * 0.83, 0.92, 1.82);
    for (const k of [0.42, 0.6]) { const p = put(mesh(new T.CylinderGeometry(0.052 * S, 0.052 * S, 0.1 * S, 32).rotateX(Math.PI / 2), bright), sx * k, 0.3, 4.5); p.scale.x = 1.35; const hole = put(mesh(new T.CylinderGeometry(0.042 * S, 0.042 * S, 0.102 * S, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#050607' })), sx * k, 0.3, 4.5); hole.scale.x = 1.35; }
  }
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 128; const p = pc.getContext('2d'); p.fillStyle = '#f4f4ee'; p.fillRect(0, 0, 512, 128); p.strokeStyle = p.fillStyle = '#111'; p.lineWidth = 8; p.strokeRect(6, 6, 500, 116); p.font = '800 92px "Arial Narrow",Arial,sans-serif'; p.textAlign = 'center'; p.fillText('ANKUR', 256, 97);
  const pt = new T.CanvasTexture(pc); pt.encoding = T.sRGBEncoding; pt.anisotropy = 8; const plate = put(mesh(new T.PlaneGeometry(0.5 * S, 0.12 * S), new T.MeshStandardMaterial({ map: pt, roughness: 0.6 })), 0, 0.46, 4.565); plate.rotation.y = Math.PI;
  /* the wing that rises */
  const wing = new T.Group(); car.add(wing); mesh(rbox(1.36, 0.03, 0.27, 0.014), solid, wing).rotation.x = 0.05; for (const sx of [-1, 1]) { const st = mesh(rbox(0.03, 0.18, 0.09, 0.012), dark, wing); st.position.set(sx * 0.36 * S, -0.09 * S, 0); }
  const setWing = k => { wing.position.set(0, (0.895 + 0.115 * k) * S, (MID - 4.26 - 0.05 * k) * S); wing.rotation.x = 0.09 * k; }; setWing(0);
  return { wheels, radius: R * S, wing: setWing, paint(hex) { paint.set(hex); solid.color.set(hex); } };
};
