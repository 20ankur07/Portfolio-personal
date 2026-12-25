/* The 911: turns on the rug like a showroom car, or gets driven through the career stops.
   Works with either room, which only has to draw it: Room.car(x, z, angle) and Room.stop(pos). */
window.Drive = (function () {
  const R = window.Room, STOPS = window.CONTENT.stops, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!R) return null;
  const at = [[-1.9, -2.2], [1.3, -2.1], [3.7, -0.4], [1.0, 3.2], [-1.9, 3.1]];
  // things to bump into: circles [x, z, radius] and boxes [x1, x2, z1, z2]
  const circles = [[-2.95, -1.75, 0.5], [2.0, 2.7, 0.62], [2.95, 2.7, 0.62], [3.9, 2.7, 0.62], [2.2, 1.5, 0.4], [3.7, 1.5, 0.4], [4.35, -2.2, 0.42], [-4.2, 3.05, 0.6]];
  const boxes = [[-5, -3.3, -1.5, 2.3], [-4.5, -1.5, -4, -3.05], [-0.5, 4.4, -4, -2.8]];
  const car = { x: -0.5, z: 0.7, a: 0.95, v: 0 }, keys = new Set();
  let above = false, driving = false, next = 0, began = 0, last = performance.now(), ui = null, ctx = null, push = 0;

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
    Object.assign(car, { x: -2.3, z: -0.4, a: 2.9, v: 0 }); next = 0; began = 0; keys.clear(); R.stop(at[0]);
    say('Find the glowing marker', 'Drive into it to start. Arrow keys, WASD or the buttons.'); dots();
  }
  const dots = () => ui.querySelectorAll('.dots i').forEach((d, i) => d.className = i < next ? 'done' : i === next ? 'now' : '');

  const PAINTS = [['Yellow', '#f7b500'], ['Red', '#c8141a'], ['Blue', '#1450a8'], ['Green', '#1f6b45'], ['Silver', '#b9bfc4'], ['White', '#eceae4'], ['Black', '#101215']]; let hex = PAINTS[0][1];
  const SETS = { rims: [['Black', '#0b0c0d'], ['Silver', '#b4b9bd'], ['Gold', '#b08a45']], calipers: [['Red', '#b01217'], ['Yellow', '#f2b705'], ['Green', '#8fd400']] }, chosen = { rims: 0, calipers: 0 };
  const set = (k, label) => `<div><b>${label}</b><span class="swatch" role="group" aria-label="${label}">${SETS[k].map((p, i) => `<button data-set="${k}" data-i="${i}" aria-label="${p[0]}" aria-pressed="${i === chosen[k]}" style="--c:${p[1]}"></button>`).join('')}</span></div>`;
  const swatches = () => `<span class="swatch" role="group" aria-label="Paint colour">${PAINTS.map(p => `<button data-hex="${p[1]}" aria-label="${p[0]}" style="--c:${p[1]}"></button>`).join('')}</span>`;
  function colour(h) { hex = h; R.colour(h); document.querySelectorAll('[data-hex]').forEach(b => b.setAttribute('aria-pressed', b.dataset.hex === h)); }

  function tick() {
    const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05); last = now;
    // on show: a slow turn, plus whatever spin the visitor gives it
    if (!driving) { push *= Math.exp(-2.2 * dt); car.a += ((calm ? 0 : 0.22) + push) * dt; R.car(-0.5, 0.7, car.a, 0); return; }
    const gas = (keys.has('up') ? 1 : 0) - (keys.has('down') ? 1 : 0), turn = (keys.has('left') ? 1 : 0) - (keys.has('right') ? 1 : 0);
    if (gas && !began) began = now;
    car.v += gas * 5 * dt; if (!gas) car.v *= Math.exp(-2.6 * dt); car.v = Math.max(-1.5, Math.min(3, car.v));
    car.a += turn * 2.9 * dt * Math.max(-1, Math.min(1, car.v / 1.1));
    const nx = car.x + Math.sin(car.a) * car.v * dt, nz = car.z + Math.cos(car.a) * car.v * dt;
    if (!blocked(nx, nz)) { car.x = nx; car.z = nz; } else if (!blocked(nx, car.z)) { car.x = nx; car.v *= 0.94; } else if (!blocked(car.x, nz)) { car.z = nz; car.v *= 0.94; } else car.v *= -0.4;
    R.car(car.x, car.z, car.a, turn * 0.45);
    // the arrow points at the next marker, as seen from the camera
    const way = ui.querySelector('#way'); way.hidden = next >= at.length; if (!way.hidden) { const h = Math.atan2(at[next][0] - car.x, at[next][1] - car.z); way.style.rotate = (above || R.lite ? Math.PI - h : car.a - h) + 'rad'; }
    if (next < at.length && Math.hypot(car.x - at[next][0], car.z - at[next][1]) < 0.55) {
      const s = STOPS[next++]; R.stop(at[next] || null); dots();
      say(s.when + ': ' + s.title, s.text + (next === at.length ? ` That is the whole route, in ${Math.round((now - began) / 1000)} seconds.` : ''));
      if (next === at.length) ui.querySelector('#again').textContent = 'Drive it again';
    }
  }

  return {
    tick, nudge(d) { car.a += d; push = Math.max(-5, Math.min(5, push * 0.6 + d * 14)); },
    // the realistic model, in Sketchfab's viewer. Loaded only when asked for, and the room rests meanwhile
    real() {
      const S = window.CONTENT.showroom, d = document.createElement('dialog'); d.id = 'showroom'; d.setAttribute('aria-label', S.name);
      d.innerHTML = `<div class="bar"><h2>${S.name}</h2><button class="btn">Close</button></div><iframe title="${S.name}, 3D model" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen src="https://sketchfab.com/models/${S.id}/embed?autostart=1&ui_theme=dark&dnt=1"></iframe><p>Drag to turn it, scroll to zoom. <a href="${S.link}" target="_blank" rel="noopener">${S.name}</a> by <a href="${S.authorLink}" target="_blank" rel="noopener">${S.author}</a> on <a href="https://sketchfab.com" target="_blank" rel="noopener">Sketchfab</a></p>`;
      d.querySelector('button').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; d.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); });
      d.addEventListener('close', () => { d.remove(); R.pause(false); }); document.body.append(d); d.showModal(); R.pause(true);
    },
    show(el, drive) {
      const K = window.CONTENT.carCredit, link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
      el.innerHTML = `${R.lite ? '' : `<div class="build"><div><b>Paint</b>${swatches()}</div>${set('rims', 'Rims') + set('calipers', 'Brakes')}</div>`}<div class="row"><button class="btn go" id="godrive">Drive it</button>${R.lite ? '' : '<button class="btn" id="doors">Open the doors</button>'}${R.lite ? '' : '<button class="btn" id="wing">Raise the wing</button><button class="btn" id="apart">Take it apart</button>'}<button class="btn" id="real">See a Carrera GTS</button></div><p class="soft note">Drag to turn it. 3D model: ${link(K.link, K.name)} by ${K.author}, ${link(K.licenceLink, K.licence)}, simplified.</p>`; el.querySelector('#real').onclick = this.real; if (R.fetchCar) R.fetchCar();
      const flip = (id, f, a, b) => { const q = el.querySelector(id); if (!q) return; let v = false; q.setAttribute('aria-pressed', false); q.onclick = () => { v = !v; f(v ? 1 : 0); q.textContent = v ? b : a; q.setAttribute('aria-pressed', v); }; };
      flip('#doors', R.doors, 'Open the doors', 'Close the doors'); flip('#wing', R.wing, 'Raise the wing', 'Lower the wing'); flip('#apart', R.apart, 'Take it apart', 'Put it together');
      el.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set, i = +b.dataset.i; chosen[k] = i; R[k](SETS[k][i][1]); el.querySelectorAll(`[data-set=${k}]`).forEach(o => o.setAttribute('aria-pressed', +o.dataset.i === i)); });
      el.querySelectorAll('[data-hex]').forEach(b => b.onclick = () => colour(b.dataset.hex)); colour(hex); el.querySelector('#godrive').onclick = drive;
    },
    open(el) {
      ui = el; driving = true; above = false; R.above(false); R.wing(1); if (R.fetchCar) R.fetchCar();
      el.innerHTML = `<div class="drive"><div aria-live="polite"><i id="way" aria-hidden="true"></i><b id="stopname"></b><p id="stoptext"></p><div class="dots">${at.map(() => '<i></i>').join('')}</div></div>
        <div class="pad"><button data-k="up" aria-label="Accelerate">&#9650;</button><button data-k="left" aria-label="Steer left">&#9664;</button><button data-k="down" aria-label="Brake and reverse">&#9660;</button><button data-k="right" aria-label="Steer right">&#9654;</button></div></div>
        <div class="row"><button class="btn" id="again">Start over</button><button class="btn" id="horn">Horn</button>${R.lite ? '' : '<button class="btn" id="cam">View from above</button>'}</div>`; const cam = el.querySelector('#cam'); if (cam) cam.onclick = () => { above = !above; R.above(above); cam.textContent = above ? 'View from behind' : 'View from above'; };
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
    close() { driving = false; keys.clear(); R.stop(null); R.wing(0); R.doors(0); R.apart(0); Object.assign(car, { x: -0.5, z: 0.7, v: 0 }); },
    state: () => Object.assign({ next, driving }, car), at
  };
})();
