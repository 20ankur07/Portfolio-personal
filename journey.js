/* The scroll journey: scrolling flies the camera from the computer to each thing in the room and back.
   Every stop has a rest (rest, in screens) where its caption shows, then a flight to the next one (fly).
   Works with either room, which only has to draw it: Room.travel(from, to, how far, scroll position). */
window.Journey = (function () {
  const R = window.Room, C = window.CONTENT, M = window.Music, trip = document.getElementById('trip'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!R) return null;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), J = C.journey, btn = (act, text, main) => `<button class="btn${main ? ' go' : ''}" data-act="${act}">${esc(text)}</button>`;
  const word = (s, more) => `<h2>${esc(s.title)}</h2><p>${esc(s.text)}</p>${more || ''}`;
  const stops = [
    { view: 'hero', shape: 'name', name: 'Start', rest: 0.25, fly: 0.8 },
    ...J.work.map((w, i) => ({ view: 'desk', shape: 'n:' + w.big, name: i ? '' : 'Work', rest: 0.5, fly: i < J.work.length - 1 ? 0.35 : 0.8, pick: 'case:' + w.id, html: word(w, `<div class="row">${btn('case:' + w.id, 'See the project', true)}</div>`) })),
    { view: 'home', name: 'Room', rest: 1.6, fly: 0.8, html: word(J.room, `<div class="row">${btn('desk', 'Open the computer')}</div>`) },
    { view: 'music', name: 'Music', rest: 0.6, fly: 0.8, pick: 'music', html: word(J.music, `<div class="row"><button class="btn go" data-act="play"></button>${btn('music', 'All songs')}</div>`) },
    { view: 'skills', name: 'Skills', rest: 1, fly: 0.8, pick: 'skills', html: `<h2 class="kg"></h2><p>${esc(J.skills.text)}</p><ul class="tags">${C.skills.map(s => `<li style="--c:${s.color}">${esc(s.name)}</li>`).join('')}</ul><div class="row">${btn('skills', 'What each plate means', true)}</div>` },
    { view: 'away', name: 'Travel', rest: 0.6, fly: 0.8, pick: 'away', html: word(C.travel, `<button class="prints" data-act="away" aria-label="Open the travel photos">${C.travel.photos.map(p => `<img src="photos/${p.file}?v=12" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}">`).join('')}</button>`) },
    { view: 'garage', name: 'Garage', rest: 1.4, fly: 0.8, pick: 'garage', html: word(J.garage, `<div class="row">${btn('drive', 'Drive it', true)}${btn('garage', 'Build your own')}</div>`) },
    { view: 'desk', shape: 'contact', name: 'Contact', rest: 0.3, fly: 0, html: word(J.contact, `<div class="row"><a class="btn go" href="mailto:${esc(C.email)}">Email me</a><a class="btn" href="${esc(C.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${esc(C.resume)}" target="_blank" rel="noopener">Resume</a>${btn('desk', 'Open the computer')}</div>`) }
  ];
  let y = 0; stops.forEach(s => { s.from = y; y += s.rest; s.to = y; y += s.fly; }); const long = y;

  const stage = trip.querySelector('.stage'), caps = stops.map((s, i) => { if (!i) return document.getElementById('hello'); const e = document.createElement('section'); e.className = s.view === 'home' ? 'cap room' : s.view === 'desk' ? 'cap onglass' : 'cap'; e.innerHTML = s.html; stage.append(e); return e; });
  trip.querySelector('.run').style.height = long * 100 + '%';
  const scrim = document.createElement('div'); scrim.className = 'scrim'; stage.prepend(scrim);
  const rail = document.createElement('nav'); rail.id = 'rail'; rail.setAttribute('aria-label', 'Jump to'); stage.append(rail);
  const named = stops.map((s, i) => i).filter(i => stops[i].name); rail.innerHTML = named.map(i => `<button data-to="${i}"><span>${stops[i].name}</span><i></i></button>`).join('');
  const playBtn = trip.querySelector('[data-act=play]'), kg = trip.querySelector('.kg'), tags = [...trip.querySelectorAll('.tags li')];

  const ROOM = stops.findIndex(s => s.view === 'home'), spots = document.getElementById('spots'); let over = () => {}, drag = null;
  let on = false, open = -1, last = 0, act = () => {}, loaded = -1, keep = 0;
  const H = () => trip.clientHeight || 1, middle = i => i ? (stops[i].from + stops[i].to) / 2 : 0;
  function to(i, now) { const top = middle(i) * H(); if (on) trip.scrollTo({ top, behavior: now || calm ? 'auto' : 'smooth' }); else keep = middle(i); }
  rail.addEventListener('click', e => { const b = e.target.closest('[data-to]'); if (b) to(+b.dataset.to); });
  // a sideways drag looks around the room, or turns the car
  trip.addEventListener('pointerdown', e => { const v = open >= 0 && stops[open].view; drag = (v === 'home' || v === 'garage') && !e.target.closest('a,button') ? { x: e.clientX, y: e.clientY, sx: e.clientX, v, far: false } : null; });
  addEventListener('pointermove', e => { if (!drag || drag.done) return; if (!drag.far && Math.abs(e.clientX - drag.sx) < 7) return; if (!drag.far) { drag.far = true; drag.x = e.clientX; drag.y = e.clientY; trip.classList.add('drag'); } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; if (drag.v === 'home') R.turn(dx, dy); else window.Drive.nudge(dx / Math.min(innerWidth, 900) * 5); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (drag) drag.done = true; trip.classList.remove('drag'); });
  spots.addEventListener('wheel', e => { if (!e.ctrlKey) trip.scrollTop += e.deltaY * (e.deltaMode ? 30 : 1); }, { passive: true });
  trip.addEventListener('click', e => {
    if (drag && drag.far) { drag = null; return; }
    const b = e.target.closest('[data-act]'); if (b) { if (b.dataset.act === 'play') M.toggle(); else act(b.dataset.act, b); return; } if (e.target.closest('a,button')) return;
    const s = stops[Math.max(0, open)], k = R.pickAt(e); if (s.view === 'home') { if (k === 'lamp') R.lamp(); else if (R.anchors[k]) act(k === 'work' ? 'desk' : k, trip); return; } if (!open && k === 'work') act('desk', trip); else if (s.pick && s.view !== 'desk' && k === s.view) act(s.pick, trip);
  });
  let looked = 0; trip.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || performance.now() - looked < 80) return; looked = performance.now(); const k = e.target.closest('a,button') ? null : R.pickAt(e), s = stops[Math.max(0, open)]; if (s.view === 'home') { over(k); trip.classList.toggle('hot', !!k && k !== 'chair'); return; } trip.classList.toggle('hot', open ? !!s.pick && s.view !== 'desk' && k === s.view : k === 'work'); });

  function tick() {
    if (!on) return; const p = Math.max(0, Math.min(long, trip.scrollTop / H())); let i = stops.length - 1; while (i && p < stops[i].from) i--;
    const s = stops[i], n = stops[Math.min(i + 1, stops.length - 1)]; let t = s.fly ? Math.max(0, Math.min(1, (p - s.to) / s.fly)) : 0; if (calm) t = t < 0.5 ? 0 : 1;
    R.travel(s.view, n.view, t * t * (3 - 2 * t), p);
    // the caption leaves early in the flight and the next one arrives late, so nothing covers the move
    const same = s.view === n.view, near = t < 0.5 ? i : i + 1, now = same ? near : t < 0.22 ? i : t > 0.72 ? i + 1 : -1;
    if (near !== tick.near) { tick.near = near; const k = stops[near]; if (k.view === 'desk') innerWidth > 760 ? R.stage(0.72, 0.46, 0.54, 0.84) : R.stage(0.5, 0.29, 1, 0.42); if (k.shape) R.shape(k.shape); let r = near; while (!stops[r].name) r--; rail.querySelectorAll('button').forEach(b => +b.dataset.to === r ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
    if (now !== open) { open = now; caps.forEach((c, k) => { c.classList.toggle('on', k === now); c.classList.toggle('gone', now >= 0 ? k < now : k <= i); c.inert = k !== now; }); document.body.dataset.stop = now; look(now === ROOM); const glass = now > 0 && stops[now].view === 'desk'; scrim.classList.toggle('on', glass); document.body.classList.toggle('onglass', glass); }
    // the room turns while you scroll through it, and the 911 comes together piece by piece
    const q = v => Math.max(0, Math.min(1, v)), rm = stops[ROOM]; R.orbit(calm ? 0 : -0.5 + 0.85 * q((p - rm.from) / rm.rest));
    const g = n.view === 'garage' ? 1 : s.view === 'garage' ? 1 - q((p - s.from) / s.rest / 0.45) : 0; R.apart(calm ? 0 : g * g * (3 - 2 * g));
    trip.style.setProperty('--p', p / long);
    if (s.view === 'skills' || n.view === 'skills') { const k = s.view === 'skills' ? Math.max(0, Math.min(tags.length, Math.floor((p - s.from) / s.rest * (tags.length + 1.2)))) : 0; if (k !== loaded) load(k); }
    if (s.view === 'garage' && p !== last && window.Drive) window.Drive.nudge((p - last) * 1.1);
    last = p; const label = M.state().on ? 'Pause' : 'Play ' + M.state().title; if (playBtn.textContent !== label) playBtn.textContent = label;
  }
  function look(v) { document.body.classList.toggle('look', v); spots.inert = !v; }
  function load(k) { loaded = k; C.skills.forEach((_, i) => R.plate(i, i < k)); tags.forEach((t, i) => t.classList.toggle('on', i < k)); kg.textContent = 20 + 2 * C.skills.slice(0, k).reduce((a, s) => a + s.kg, 0) + ' kg'; }
  addEventListener('resize', () => { if (on) { trip.scrollTop = keep * H(); tick.near = -1; } });
  trip.addEventListener('scroll', () => { if (on) keep = trip.scrollTop / H(); }, { passive: true });
  kg.textContent = '20 kg';
  return {
    tick, to, wire(f, g) { act = f; over = g; }, work: 1, room: ROOM,
    // leaving and coming back lands on the same stop
    show(v) { if (v === on) return; if (!v) { keep = trip.scrollTop / H(); look(false); document.body.classList.remove('onglass'); R.apart(0); } on = v; if (v) { loaded = -1; tick.near = -1; open = -2; trip.scrollTop = keep * H(); last = keep; tick(); trip.focus({ preventScroll: true }); } },
    state: () => ({ on, open, p: trip.scrollTop / H(), long, stops: stops.map(s => [s.view, s.from, s.to]) })
  };
})();
