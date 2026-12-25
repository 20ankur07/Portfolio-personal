/* The computer: its desktop, windows and dock, the hotspots in the room, and the fast version.
   The address after # says what is open: nothing is the computer in its room, desk is the desktop, room is the whole room. */
(function () {
  const C = window.CONTENT, R = window.Room, M = window.Music, $ = s => document.querySelector(s), body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const panel = $('#panel'), pbody = $('#pbody'), title = $('#ptitle'), fast = $('#fast'), spots = $('#spots'), dock = $('#dock'), wide = () => innerWidth > 760;
  const links = `<div class="row"><a class="btn go" href="mailto:${esc(C.email)}">${esc(C.email)}</a><a class="btn" href="${esc(C.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${esc(C.github)}" target="_blank" rel="noopener">GitHub</a><a class="btn" href="${esc(C.resume)}" target="_blank" rel="noopener">Resume</a></div>`;
  const aboutHTML = `<img class="portrait" src="photos/suit.jpg?v=12" width="570" height="760" alt="${esc(C.name)} in a dark suit, smiling"><p>${esc(C.about.text)}</p><dl>${C.about.items.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}<dt>Off the clock</dt><dd>${esc(C.about.offTheClock)}</dd></dl>`;
  const credit = (k => `<p class="soft note">3D car: <a href="${k.link}" target="_blank" rel="noopener">${esc(k.name)}</a> by ${esc(k.author)}, <a href="${k.licenceLink}" target="_blank" rel="noopener">${esc(k.licence)}</a>, simplified.</p>`)(C.carCredit);
  $('#role').textContent = C.name + ', ' + C.role.toLowerCase(); $('#hello h1').textContent = C.tagline;

  /* ---------- windows ---------- */
  // at: where it opens. desk = on the computer, both = on the computer or at the object in the room, room = always at the object
  const loaded = new Set(), things = {
    work: { label: 'Work', title: 'Work', at: 'desk', wide: true, open: openWork, icon: '<rect x="3" y="7.5" width="18" height="12" rx="2.2"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 12.8h18"/>' },
    about: { label: 'About', title: 'About me', at: 'desk', open() { pbody.innerHTML = aboutHTML + links; }, icon: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4.2 3.6-6 7.500-6s6.900 1.800 7.500 6"/>' },
    skills: { label: 'Skills', title: 'Load the bar', at: 'room', icon: '<path d="M7 12h10M7 6.500v11M17 6.500v11M3.800 9v6M20.200 9v6"/>', open() {
      pbody.innerHTML = `<p>Each plate is something I bring. Load them and see what it adds up to.</p><p><span id="load"></span></p><div class="plates">${C.skills.map((s, i) => `<button data-i="${i}" style="--c:${s.color}"><i></i><b>${esc(s.name)}, ${s.kg} kg a side</b><small>${esc(s.proof)}</small></button>`).join('')}</div><div class="row"><button class="btn go" id="lift">Lift it</button><button class="btn" id="all">Load everything</button></div>`;
      const show = () => { pbody.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', loaded.has(+b.dataset.i))); $('#load').textContent = 20 + 2 * [...loaded].reduce((a, i) => a + C.skills[i].kg, 0) + ' kg'; $('#all').textContent = loaded.size === C.skills.length ? 'Clear the bar' : 'Load everything'; };
      const put = (i, on) => { on ? loaded.add(i) : loaded.delete(i); if (R) R.plate(i, on); };
      pbody.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; put(i, !loaded.has(i)); show(); });
      $('#all').onclick = () => { const on = loaded.size < C.skills.length; C.skills.forEach((_, i) => { if (loaded.has(i) !== on) put(i, on); }); show(); };
      $('#lift').onclick = () => R && R.lift(); show();
    } },
    music: { label: 'Music', title: 'Music', at: 'both', open() { M.open(pbody); }, icon: '<path d="M9 18V5.500l11-2V16"/><circle cx="6.300" cy="18" r="2.700"/><circle cx="17.300" cy="16" r="2.700"/>' },
    away: { label: 'Travel', title: C.travel.title, at: 'both', open() { pbody.innerHTML = `<p>${esc(C.travel.text)}</p><div class="album">${C.travel.photos.map(p => `<img src="photos/${p.file}?v=12" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}">`).join('')}</div>`; }, icon: '<path d="M2.500 19.500 9 8l4 6.500 2.500-3.500 6 8.500z"/><circle cx="17.500" cy="6" r="1.800"/>' },
    garage: { label: 'Garage', title: 'The dream car', at: 'room', open() { window.Drive.show(pbody, () => go('drive')); }, icon: '<path d="M2.500 16.500v-3.300l3.700-1.400C8 8.700 10 7.500 13 7.500c3.200 0 5 1.700 6.500 3.700l2 1.300v4H20M9.500 16.500h6"/><circle cx="7" cy="16.500" r="2.200"/><circle cx="17.800" cy="16.500" r="2.200"/>' },
    drive: { title: 'Five stops, one career', at: 'room', slim: true, open() { window.Drive.open(pbody); } },
    contact: { label: 'Contact', title: 'Say hello', at: 'desk', open() { pbody.innerHTML = `<p>I am looking for AI product manager, technical product manager and associate product manager roles.</p>${links}`; }, icon: '<rect x="3" y="5.500" width="18" height="13.500" rx="2.200"/><path d="m3.800 7.300 8.200 6.200 8.200-6.200"/>' }
  };

  /* ---------- work: projects on the left, the open one on the right ---------- */
  let want = -1;
  function openWork() {
    pbody.innerHTML = `<div class="wk"><nav aria-label="Projects">${C.cases.map((c, i) => `${i && C.cases[i - 1].group === c.group ? '' : `<h3>${esc(c.group)}</h3>`}<button data-c="${i}"><b>${esc(c.title)}</b><small>${c.summary ? '' : esc(c.big + ' ' + c.label)}</small></button>`).join('')}</nav><article class="case"></article></div>`;
    pbody.querySelectorAll('[data-c]').forEach(b => b.onclick = () => showCase(+b.dataset.c, true)); if (want >= 0) { const i = want; want = -1; showCase(i); } else if (wide()) showCase(0);
  }
  function showCase(i, asked) {
    const c = C.cases[i], n = (i + 1) % C.cases.length, wk = $('.wk'), el = $('.case'); if (!el) return; wk.classList.add('one');
    pbody.querySelectorAll('[data-c]').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    el.innerHTML = `<button class="btn back">All projects</button><h3 tabindex="-1">${esc(c.title)}</h3><p class="soft">${esc(c.where)}</p>${c.summary ? '' : `<div class="fig"><strong>${esc(c.big)}</strong><span>${esc(c.label)}</span></div>`}${c.demo ? '<div id="clip"></div><p class="soft note">Rebuilt from my live dashboard. Headline numbers are real. Names, records and deck scores are samples.</p>' : ''}${c.summary ? `<p>${esc(c.summary)}</p>` : `<h4>Problem</h4><p>${esc(c.problem)}</p><h4>What I did</h4><p>${esc(c.did)}</p><h4>Result</h4><p>${esc(c.result)}</p>`}${c.demo ? '<div id="demo"></div>' : ''}<div class="row"><button class="btn go" id="nextc">Next: ${esc(C.cases[n].title)}</button></div>`;
    el.scrollTop = 0; pbody.scrollTop = 0; if (asked) el.querySelector('h3').focus({ preventScroll: true });
    if (c.demo) { window.Clips.mount($('#clip'), c.demo); demos[c.demo]($('#demo')); }
    $('#nextc').onclick = () => showCase(n, true); el.querySelector('.back').onclick = () => { wk.classList.remove('one'); el.innerHTML = ''; pbody.scrollTop = 0; form('work'); };
    form(c.summary ? 'work' : 'n:' + c.big);
  }
  /* ---------- try-it demos, sample data only ---------- */
  const demos = {
    deck(el) {
      // name, full marks, pass mark (from the rulebook), starting score of the sample deck
      const P = [['Market', 9, 6, 7], ['Unit economics', 8, 6, 3], ['Financials', 9, 6, 4], ['About the company', 8, 6, 7], ['Founder background', 10, 7, 8], ['Funding ask', 8, 6, 6], ['Problem statement', 8, 6, 7]], v = P.map(p => p[3]);
      el.innerHTML = `<h4>Try it: screen a deck</h4><p>Drag the scores. A deck is ready only when all 7 reach their pass mark, however high the total is.</p><div class="scores">${P.map((p, i) => `<label><span>${p[0]}</span><input type="range" data-p="${i}" min="0" max="${p[1]}" value="${p[3]}" style="--mark:${p[2] / p[1]}"><b></b></label>`).join('')}</div><div id="verdict" aria-live="polite"></div><p class="soft note">Sample deck, scored with the real parameters and pass marks.</p>`;
      const draw = () => {
        const miss = P.filter((p, i) => v[i] < p[2]), ok = !miss.length, sum = v.reduce((a, b) => a + b, 0);
        el.querySelectorAll('[data-p]').forEach((r, i) => { r.nextElementSibling.textContent = v[i] + '/' + P[i][1]; r.parentNode.classList.toggle('ok', v[i] >= P[i][2]); });
        el.querySelector('#verdict').innerHTML = ok ? `<p><b>${sum} of 60. Ready for the team to evaluate.</b></p>` : `<p><b>${sum} of 60. Needs info, so the founder gets an email.</b></p><blockquote>Thanks for sharing your deck. Before we can review it, please add more on: ${miss.map(m => m[0].toLowerCase()).join(', ')}.</blockquote>`;
      };
      el.querySelectorAll('[data-p]').forEach(r => r.oninput = () => { v[+r.dataset.p] = +r.value; draw(); }); draw();
    },
    audit(el) {
      const rows = [['Investor name', 'A. Sharma', 'A. Sharma'], ['Commitment', 'INR 25,00,000', 'INR 2,50,000'], ['Fund', 'Fund II', 'Fund II'], ['Signed on', '14 Mar 2025', '14 May 2025'], ['Nominee', 'R. Sharma', 'R. Sharma'], ['Bank account', 'ends 4471', 'ends 4417']], bad = rows.filter(r => r[1] !== r[2]).length, t0 = performance.now(); let found = 0, misses = 0;
      el.innerHTML = `<h4>Try it: beat the audit tool</h4><p>Tap the ${bad} rows where the CRM does not match the signed agreement.</p><div class="rows"><div class="hd"><span>Agreement</span><span>CRM</span></div>${rows.map((r, i) => `<button data-r="${i}"><small>${r[0]}</small><span>${r[1]}</span><span>${r[2]}</span></button>`).join('')}</div><div id="verdict" aria-live="polite"><p>0 of ${bad} found.</p></div><button class="btn" id="run">Run the audit for me</button><p class="soft note">Made-up sample record.</p>`;
      const end = byTool => { el.querySelector('#run').remove(); el.querySelector('#verdict').innerHTML = `<p><b>${byTool ? 'All ' + bad + ' flagged.' : 'All ' + bad + ' found in ' + Math.max(2, Math.round((performance.now() - t0) / 1000)) + ' seconds' + (misses ? ', with ' + misses + ' false alarm' + (misses > 1 ? 's' : '') : '') + '.'}</b> That was one record. The real tool has been through 2,600+.</p>`; };
      const hit = b => { b.classList.add('bad'); b.disabled = true; found++; el.querySelector('#verdict').innerHTML = `<p>${found} of ${bad} found.</p>`; };
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = rows[b.dataset.r]; if (r[1] !== r[2]) { hit(b); if (found === bad) end(false); } else { misses++; b.classList.add('fine'); b.disabled = true; el.querySelector('#verdict').innerHTML = `<p>${r[0]} matches. ${found} of ${bad} found.</p>`; } });
      el.querySelector('#run').onclick = () => { el.querySelectorAll('[data-r]').forEach(b => { const r = rows[b.dataset.r]; if (r[1] !== r[2] && !b.disabled) hit(b); b.disabled = true; }); end(true); };
    }
  };

  /* ---------- fast version ---------- */
  fast.innerHTML = `<div class="wrap"><div class="row" style="margin:0"><button class="btn go" id="toroom">Open the 3D version</button><a class="btn" href="${esc(C.resume)}" target="_blank" rel="noopener">Resume</a></div>
    <img class="portrait" src="photos/suit.jpg?v=12" width="570" height="760" alt="${esc(C.name)} in a dark suit, smiling"><h1 tabindex="-1">${esc(C.name)}</h1><p class="lead">${esc(C.role)}. ${esc(C.about.text)}</p>${links.replace(/<a class="btn" href="[^"]*pdf"[^>]*>Resume<\/a>/, '')}
    <h2>Work</h2>${C.cases.map((c, i) => `${i && C.cases[i - 1].group === c.group ? '' : `<h3 class="grp">${esc(c.group)}</h3>`}<article><strong>${c.summary ? '' : esc(c.big)}</strong><div><h3>${esc(c.title)}</h3>${c.summary ? `<p>${esc(c.summary)}</p>` : `<p>${esc(c.problem)}</p><p>${esc(c.did)}</p><p><b>${esc(c.result)}</b></p>`}</div></article>`).join('')}
    <h2>Skills</h2><dl>${C.skills.map(s => `<dt>${esc(s.name)}</dt><dd>${esc(s.proof)}</dd>`).join('')}</dl><h2>Experience and education</h2><dl>${C.about.items.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>${credit}</div>`;
  if (R) $('#toroom').onclick = () => go(base); else $('#toroom').remove();

  /* ---------- the wallpaper follows what is open ---------- */
  let cur = null, view = 'hero', from = null, base = '', formed = 'name', wallAt = 0;
  function form(k) { formed = k; if (R) R.shape(k); }
  // give the particles the largest part of the desktop that the window leaves free
  function room() {
    if (!R || view !== 'desk') return; const g = window.Glass(), H = innerHeight;
    if (panel.hidden) return R.stage(0.5, 0.42, 1, 0.84); if (!wide()) { const t = panel.offsetTop / H; return R.stage(0.5, (t + 0.08) / 2, 1, t - 0.08); }
    const l = (panel.offsetLeft + shift.x - g.x) / g.w, r = 1 - l - panel.offsetWidth / g.w; l >= r ? R.stage(l / 2, 0.44, l, 0.84) : R.stage(1 - r / 2, 0.44, r, 0.84);
  }
  const wallBtn = $('#wall'), setWall = i => { wallAt = i; if (R) R.wallpaper(i); body.dataset.wall = i; wallBtn.querySelector('span').textContent = window.Walls[i].name; };
  wallBtn.onclick = () => setWall((wallAt + 1) % window.Walls.length);

  /* ---------- windows can be dragged by their title bar ---------- */
  const shift = { x: 0, y: 0 }, bar = panel.querySelector('.bar'); let grab = null;
  const move = (x, y) => { shift.x = x; shift.y = y; panel.style.translate = `${x}px ${y}px`; };
  bar.addEventListener('pointerdown', e => { if (e.target.closest('button') || !wide() || view !== 'desk') return; grab = { x: e.clientX - shift.x, y: e.clientY - shift.y }; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove', e => { if (!grab) return; const L = panel.offsetLeft, T = panel.offsetTop, w = panel.offsetWidth, g = window.Glass(); move(Math.max(g.x + 12 - L, Math.min(g.x + g.w - w - L - 12, e.clientX - grab.x)), Math.max(g.y + 62 - T, Math.min(g.y + g.h - T - 110, e.clientY - grab.y))); room(); });
  for (const n of ['pointerup', 'pointercancel']) bar.addEventListener(n, () => { grab = null; });
  addEventListener('resize', () => { move(0, 0); room(); });

  /* ---------- moving between places ---------- */
  const places = { '': 'hero', desk: 'desk', room: 'hero' }, viewBtn = $('#viewBtn'); let moved = 0, begun = false; const btn = {}, J = window.Journey;
  // the song has to start inside the click itself, or browsers block the sound
  function go(k) { if (k === 'music') M.start(); if (location.hash.slice(1) === k) route(); else location.hash = k; }
  function route() {
    let k = location.hash.slice(1); if (!R && !k) k = 'fast'; if (k !== 'fast' && !things[k] && !(k in places)) k = '';
    const t = things[k], open3d = k !== 'fast', was = view; moved = performance.now();
        // something opened from the scroll journey returns to it. A direct link to a window returns to the desktop
    if (k === 'room' && !cur && J) J.to(J.room, true);
    if (k in places) base = k; else if (t && base === '' && !begun) base = 'desk'; begun = begun || k === '';
    view = !open3d ? view : !t ? places[k] : t.at === 'room' || (t.at === 'both' && base !== 'desk') ? k : 'desk';
    fast.hidden = open3d; if (R) R.pause(!open3d);
    const place = !open3d ? 'fast' : view === 'hero' || view === 'desk' ? view : 'object'; body.dataset.place = place;
    $('header').inert = $('#scene').inert = !open3d; $('#trip').inert = place !== 'hero'; dock.inert = place !== 'desk';
    if (open3d) $('nav').prepend(M.pill); else { body.append(M.pill); fast.scrollTop = 0; fast.querySelector('h1').focus({ preventScroll: true }); }
    if ((cur === 'drive' || cur === 'garage') && window.Drive) window.Drive.close();
    body.classList.toggle('in', !!t); panel.hidden = !t; if (R && open3d) R.focus(view);
    if (J) J.show(place === 'hero'); if (R && place !== 'hero') C.skills.forEach((_, i) => R.plate(i, loaded.has(i)));
    if (t) {
      panel.className = (t.slim ? 'slim' : '') + (view === 'desk' ? ' win' : '') + (t.wide ? ' big' : ''); move(0, 0); title.textContent = t.title; pbody.innerHTML = ''; pbody.scrollTop = 0; form(k); t.open(); title.focus({ preventScroll: true });
      const tw = $('#dock [data-app="' + k + '"]'); if (view === 'desk' && tw && !calm && panel.animate) { const a = tw.getBoundingClientRect(), b = panel.getBoundingClientRect(); panel.animate([{ opacity: 0, transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y - b.y - b.height / 2}px) scale(.12)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); }
    } else { pbody.innerHTML = ''; if (place !== 'hero') form('name'); if (open3d) (cur && from && from.isConnected && !from.closest('[inert]') ? from : place === 'desk' ? dock : place === 'hero' ? $('#trip') : body).focus({ preventScroll: true }); }
    dock.querySelectorAll('button').forEach(b => b.classList.toggle('open', b.dataset.app === k)); cur = t ? k : null; room();
  }
  addEventListener('hashchange', route);
  addEventListener('keydown', e => { if (e.key !== 'Escape' || document.fullscreenElement) return; if (cur === 'drive') go('garage'); else if (cur || !fast.hidden) go(base); else if (base) { if (base === 'room' && J) J.to(0, true); go(''); } });
  // scrolling on the desktop rejoins the journey: down at the work, up at the start
  addEventListener('wheel', e => { if (e.ctrlKey || cur || !J || !fast.hidden || view !== 'desk' || performance.now() - moved < 1100 || Math.abs(e.deltaY) < 8) return; J.to(e.deltaY > 0 ? J.work : 0); go(''); }, { passive: true });
  if (J) J.wire((a, el) => { from = el; if (a.startsWith('case:')) { want = C.cases.findIndex(c => c.id === a.slice(5)); go('work'); } else go(a); }, k => { for (const n in btn) btn[n].classList.toggle('on', n === k); });
  $('#close').onclick = () => go(cur === 'drive' ? 'garage' : base); $('#home').onclick = () => { if (J) J.to(0); go(''); };
  $('#enter').onclick = () => go('desk'); $('#look').onclick = () => go('room'); viewBtn.onclick = () => go('room');
  M.name.onclick = e => { from = e.currentTarget; if (cur === 'music') M.start(); else if (fast.hidden) go('music'); else M.toggle(); };
  $('#fastBtn').onclick = e => { from = e.currentTarget; go('fast'); };

  /* ---------- dock ---------- */
  const apps = ['work', 'about', 'skills', 'music', 'away', 'garage', 'contact'];
  dock.innerHTML = apps.map(k => `<button data-app="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${things[k].icon}</svg><span>${things[k].label}</span></button>`).join('');
  dock.querySelectorAll('button').forEach(b => {
    const k = b.dataset.app; b.onclick = () => { from = b; go(cur === k ? base : k); };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && R && !cur) R.shape(k); }); b.addEventListener('focus', () => { if (R && !cur && b.matches(':focus-visible')) R.shape(k); });
  });
  dock.addEventListener('focusout', () => { if (R && !cur && view === 'desk') R.shape(formed); });
  // icons grow towards the cursor
  dock.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm) return; dock.querySelectorAll('button').forEach(b => { const d = (e.clientX - (b.offsetLeft + dock.offsetLeft + b.offsetWidth / 2)) / 90; b.style.setProperty('--s', (1 + 0.38 * Math.exp(-d * d)).toFixed(3)); }); });
  dock.addEventListener('pointerleave', () => { dock.querySelectorAll('button').forEach(b => b.style.removeProperty('--s')); if (R && view === 'desk') R.shape(formed); });

  if (R && R.lite) { const n = document.createElement('p'); n.id = 'lightnote'; n.textContent = 'Light version, because ' + R.why + '. '; const b = document.createElement('button'); b.textContent = 'Try full 3D'; b.onclick = () => { try { sessionStorage.removeItem('light'); } catch (e) {} location.reload(); }; n.append(b); $('header').after(n); }
  if (R) {
    const open = k => k === 'work' ? go('desk') : go(k);
    for (const k in R.anchors) { const b = document.createElement('button'); b.innerHTML = `<i></i><span>${k === 'work' ? 'Computer' : things[k].label}</span>`; b.onclick = () => { from = b; open(k); }; spots.append(b); btn[k] = b; }
    R.onPick(k => { if (k === 'lamp') return R.lamp(); if (cur === k) return; from = btn[k]; open(k); });
    R.onHover(k => { for (const n in btn) btn[n].classList.toggle('on', n === k); }); if (R.onSpin) R.onSpin(d => window.Drive.nudge(d));
    body.classList.add('boot'); let up = false;
    R.onFrame(() => {
      if (!up) { up = true; requestAnimationFrame(() => body.classList.add('up')); } if (R.ready()) body.classList.remove('boot');
      if (J) J.tick(); if (window.Drive) window.Drive.tick(); if (!body.classList.contains('look')) return;
      for (const k in btn) { const p = R.project(k), w = btn[k].offsetWidth; btn[k].style.transform = `translate(${Math.max(4, Math.min(p.W - w - 8, p.x - 22)).toFixed(1)}px,${(p.y - 22).toFixed(1)}px)`; }
    });
    const begin = () => { setWall(0); route(); R.start(); };
    // canvas text needs the web fonts first, but never wait long for them
    Promise.race([Promise.all(['900 40px "Darker Grotesque"', '800 40px "Darker Grotesque"', '600 40px Figtree', '700 40px Figtree'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).then(() => R.repaint()).catch(() => {}).then(begin);
  } else { body.classList.add('up'); route(); }
})();
