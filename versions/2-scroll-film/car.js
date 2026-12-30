/* The toy car: cruises round the rug by itself, or gets driven through the career stops.
   Works with either room, which only has to draw it: Room.car(x, z, angle) and Room.stop(pos). */
window.Drive = (function () {
  const R = window.Room, STOPS = window.CONTENT.stops, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!R) return null;
  const at = [[-1.9, -2.2], [1.3, -2.1], [3.7, -0.4], [1.0, 3.2], [-1.9, 3.1]];
  // things to bump into: circles [x, z, radius] and boxes [x1, x2, z1, z2]
  const circles = [[-0.5, 0.7, 0.95], [-2.75, 1.55, 0.6], [2.0, 2.7, 0.62], [3.9, 2.7, 0.62], [2.2, 1.5, 0.4], [3.7, 1.5, 0.4], [4.35, -2.2, 0.42], [-4.2, 3.05, 0.6]];
  const boxes = [[-5, -3.3, -1.5, 2.3], [-4.5, -1.5, -4, -3.05], [-0.5, 4.4, -4, -2.8]];
  const car = { x: -0.5, z: -0.8, a: Math.PI / 2, v: 0 }, keys = new Set();
  let driving = false, next = 0, began = 0, last = performance.now(), lap = Math.PI, ui = null, ctx = null, scrub = null, shown = -2, park = null;
  // the filmed route: curve points, with the stops at 1, 2, 3, 5 and 6
  const route = [[-2.6, -0.8], at[0], at[1], at[2], [1.15, 1.1], at[3], at[4]], stopAt = [1, 2, 3, 5, 6];
  function along(q) { const n = route.length - 1, f = Math.max(0, Math.min(0.9999, q)) * n, i = f | 0, t = f - i, p = k => route[Math.max(0, Math.min(n, k))], c = j => { const a = p(i - 1)[j], b = p(i)[j], d = p(i + 1)[j], e = p(i + 2)[j]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }; return [c(0), c(1)]; }

  const blocked = (x, z) => Math.abs(x) > 4.7 || z > 3.7 || z < -3.7 || circles.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] + 0.18) || boxes.some(b => x > b[0] - 0.18 && x < b[1] + 0.18 && z > b[2] - 0.18 && z < b[3] + 0.18);
  const names = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' };
  const name = e => names[e.key] || names[e.key.toLowerCase()];
  addEventListener('keydown', e => { if (!driving) return; const n = name(e); if (n) { keys.add(n); e.preventDefault(); } });
  addEventListener('keyup', e => { const n = name(e); if (n) keys.delete(n); });
  addEventListener('blur', () => keys.clear());

  function horn() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
    for (const f of [392, 494]) for (const t of [0, 0.17]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.045, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.13); o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.14); }
  }
  function say(big, text) { ui.querySelector('#stopname').textContent = big; ui.querySelector('#stoptext').textContent = text; }
  function reset() {
    Object.assign(car, { x: -2.6, z: -0.9, a: 2.6, v: 0 }); next = 0; began = 0; keys.clear(); R.stop(at[0]);
    say('Five stops, one career so far', 'Drive into the glowing marker to start. Arrow keys, WASD or the buttons.'); dots();
  }
  const dots = () => ui.querySelectorAll('.dots i').forEach((d, i) => d.className = i < next ? 'done' : i === next ? 'now' : '');

  const PAINTS = [['Yellow', '#f7b500'], ['Red', '#c8141a'], ['Blue', '#1450a8'], ['Silver', '#b9bfc4'], ['Black', '#101215']]; let hex = PAINTS[0][1];
  const swatches = () => `<span class="swatch" role="group" aria-label="Paint colour">${PAINTS.map(p => `<button data-hex="${p[1]}" aria-label="${p[0]}" style="--c:${p[1]}"></button>`).join('')}</span>`;
  function colour(h) { hex = h; R.colour(h); document.querySelectorAll('[data-hex]').forEach(b => b.setAttribute('aria-pressed', b.dataset.hex === h)); }

  function tick() {
    const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!driving && park !== null) { const n = along(0.012), b = along(0); car.x = b[0]; car.z = b[1]; car.a = Math.atan2(n[0] - b[0], n[1] - b[1]) - (1 - park) * 4.4; R.car(car.x, car.z, car.a, 0); return; }
    if (!driving && scrub !== null) { const p = along(scrub), n = along(Math.min(0.9999, scrub + 0.012)), b = along(Math.max(0, scrub - 0.012)); car.x = p[0]; car.z = p[1]; car.a = Math.atan2(n[0] - b[0], n[1] - b[1]); R.car(car.x, car.z, car.a, 0); const k = stopAt.findIndex(s => s / 6 > scrub + 0.015); if (k !== shown) { shown = k; R.stop(k < 0 ? null : at[k]); } return; }
    if (!driving) { if (!calm) lap += dt * 0.62; car.x = -0.5 + Math.sin(lap) * 1.58; car.z = 0.7 + Math.cos(lap) * 1.58; car.a = lap + Math.PI / 2; R.car(car.x, car.z, car.a, 0.35); return; }
    const gas = (keys.has('up') ? 1 : 0) - (keys.has('down') ? 1 : 0), turn = (keys.has('left') ? 1 : 0) - (keys.has('right') ? 1 : 0);
    if (gas && !began) began = now;
    car.v += gas * 5 * dt; if (!gas) car.v *= Math.exp(-2.6 * dt); car.v = Math.max(-1.5, Math.min(3, car.v));
    car.a += turn * 2.9 * dt * Math.max(-1, Math.min(1, car.v / 1.1));
    const nx = car.x + Math.sin(car.a) * car.v * dt, nz = car.z + Math.cos(car.a) * car.v * dt;
    if (!blocked(nx, nz)) { car.x = nx; car.z = nz; } else if (!blocked(nx, car.z)) { car.x = nx; car.v *= 0.94; } else if (!blocked(car.x, nz)) { car.z = nz; car.v *= 0.94; } else car.v *= -0.4;
    R.car(car.x, car.z, car.a, turn * 0.45);
    if (next < at.length && Math.hypot(car.x - at[next][0], car.z - at[next][1]) < 0.55) {
      const s = STOPS[next++]; R.stop(at[next] || null); dots();
      say(s.when + ': ' + s.title, s.text + (next === at.length ? ` That is the whole route, in ${Math.round((now - began) / 1000)} seconds.` : ''));
      if (next === at.length) ui.querySelector('#again').textContent = 'Drive it again';
    }
  }

  return {
    tick, park(q) { park = q; },
    scrub(q) { if (q === null && scrub !== null) { R.stop(null); shown = -2; } scrub = q; },
    passed(q) { let k = -1; stopAt.forEach((s, i) => { if (q >= s / 6 - 0.03) k = i; }); return (Math.max(0, k) + 0.5) / at.length; },
    open(el) {
      ui = el; driving = true;
      el.innerHTML = `<div class="drive"><div aria-live="polite"><b id="stopname"></b><p id="stoptext"></p><div class="dots">${at.map(() => '<i></i>').join('')}</div></div>
        <div class="pad"><button data-k="up" aria-label="Accelerate">&#9650;</button><button data-k="left" aria-label="Steer left">&#9664;</button><button data-k="down" aria-label="Brake and reverse">&#9660;</button><button data-k="right" aria-label="Steer right">&#9654;</button></div></div>
        <div class="row"><button class="btn" id="again">Start over</button><button class="btn" id="horn">Horn</button>${swatches()}</div>`;
      el.querySelectorAll('[data-hex]').forEach(b => b.onclick = () => colour(b.dataset.hex)); colour(hex);
      el.querySelectorAll('[data-k]').forEach(b => {
        const k = b.dataset.k, off = () => keys.delete(k);
        b.addEventListener('pointerdown', e => { e.preventDefault(); keys.add(k); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
        for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(n, off);
        b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); keys.add(k); } }); b.addEventListener('keyup', off);
        b.addEventListener('contextmenu', e => e.preventDefault());
      });
      el.querySelector('#again').onclick = e => { reset(); e.target.textContent = 'Start over'; }; el.querySelector('#horn').onclick = horn; reset();
    },
    swatches, colour, close() { driving = false; keys.clear(); R.stop(null); },
    state: () => Object.assign({ next, driving }, car), at
  };
})();
