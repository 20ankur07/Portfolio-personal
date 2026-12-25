/* The scroll film. Native scrolling moves the camera from scene to scene; nothing is hijacked. */
window.Story = (function () {
  const C = window.CONTENT, R = window.Room; if (!R) return null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
  const root = document.createElement('div'); root.id = 'story'; root.tabIndex = -1;

  /* ---------- card art: a colour pair and a small drawing that animates on hover ---------- */
  const art = [['#ffd98a', '#2a1d05'], ['#a92f2f', '#fff3d6'], ['#1f7a80', '#f4efe6'], ['#efe5d2', '#14262b'], ['#3a63b8', '#f4efe6'], ['#ff7a66', '#2b0d08'], ['#4d3a6b', '#f4efe6']];
  const svg = s => `<svg viewBox="0 0 200 90" aria-hidden="true">${s}</svg>`, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const motif = {
    pitchdeck: svg(many(7, i => `<rect class="up" style="--i:${i}" x="${i * 28}" y="${62 - i * 9}" width="21" height="${28 + i * 9}" rx="4"/>`)),
    audit: svg(many(40, i => `<rect class="${[7, 18, 22, 33].includes(i) ? 'flag' : 'dim'}" x="${(i % 10) * 20}" y="${(i / 10 | 0) * 23}" width="15" height="17" rx="3"/>`)),
    commitments: svg('<circle class="dim ln" cx="100" cy="45" r="37" /><circle class="arc" pathLength="100" cx="100" cy="45" r="37"/>'),
    referrals: svg([200, 128, 66, 26].map((w, i) => `<rect class="grow" style="--i:${i}" x="0" y="${i * 23}" width="${w}" height="17" rx="4"/>`).join('')),
    portal: svg([[0, 0], [52, 0], [0, 46], [52, 46]].map(([x, z], i) => `<rect class="join" style="--x:${x ? -7 : 7}px;--y:${z ? -5 : 5}px" x="${50 + x}" y="${z}" width="44" height="40" rx="5"/>`).join('')),
    analytics: svg('<rect class="up dim" x="30" y="66" width="56" height="24" rx="4"/><rect class="up" x="112" y="6" width="56" height="84" rx="4"/>'),
    copilot: svg('<path class="ln" d="M10 45H70C110 45 90 12 130 12H190M70 45C110 45 90 78 130 78H190"/><circle cx="10" cy="45" r="8"/><circle cx="190" cy="12" r="8"/><circle cx="190" cy="78" r="8"/>')
  };

  /* ---------- scenes: view = camera position, side = where the words sit, len = screens of scroll ---------- */
  // mountain ridges for the travel scene, built once as vector shapes so they never blur
  const ridge = (n, base, amp, snow) => { const p = []; for (let x = 0; x <= 1600; x += 8) p.push([x, base - amp * (1.02 - 0.6 * Math.abs(Math.sin(x * 0.0041 + n * 2.3 + 0.5)) - 0.25 * Math.abs(Math.sin(x * 0.0113 + n * 4.1)) - 0.11 * Math.abs(Math.sin(x * 0.031 + n)) - 0.05 * Math.abs(Math.sin(x * 0.09 + n * 3)))]); const d = p.map(q => q[0] + ' ' + q[1].toFixed(1)).join('L'), cap = snow ? `<path class="snow" d="M${d}L${p.slice().reverse().map(([x, y], i) => x + ' ' + Math.max(y, Math.min(base - amp * 0.52 + 16 * Math.sin(i * 0.9) + 12 * Math.sin(i * 2.3), y + 90)).toFixed(1)).join('L')}Z"/>` : ''; return `<svg style="--n:${n}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 1300L${d}L1600 1300Z"/>${cap}</svg>`; };
  const peaks = `<div class="peaks" aria-hidden="true"><i></i>${ridge(0, 520, 330, 1)}${ridge(1, 640, 270, 1)}${ridge(2, 760, 190, 0)}${ridge(3, 860, 120, 0)}</div>`;
  const print = (p, i) => `<figure class="print p${i}"><img src="photos/${p.file}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></figure>`;
  const steps = a => `<div class="steps">${a.map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
  const total = 20 + 2 * C.skills.reduce((a, s) => a + s.kg, 0);
  const scenes = [
    { id: 'opening', view: 'opening', side: 'C', len: 1.7, nav: 'Opening', html: `<h1 aria-label="${esc(C.name)}">${C.name.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(l => `<b>${esc(l)}</b>`).join('')}</span>`).join(' ')}</h1><div class="under"><p>${esc(C.role)}. ${esc(C.tagline)}</p><div class="row"><button class="btn go" data-to="1">Roll film</button><button class="btn" data-go="room">Skip to the room</button></div></div>` },
    { id: 'work', view: 'work', side: 'R', len: 2.8, nav: 'Work', html: `<h2>I look for where it breaks</h2>${steps(C.film.work.map(s => s.text))}<button class="btn go" data-go="work">Open the case studies</button>` },
    { id: 'gallery', view: 'board', side: 'C', len: 1.35, nav: 'Projects', html: `<div class="ghead"><h2>Pick a story</h2><div class="gnav"><button class="btn" id="gprev" aria-label="Previous project">&#8592;</button><button class="btn" id="gnext" aria-label="Next project">&#8594;</button></div></div><div class="reel" id="reel" tabindex="0" aria-label="Projects, swipe or use the arrow keys">${C.cases.map((c, i) => `<button class="card3" data-case="${i}" style="--bg:${art[i % art.length][0]};--fg:${art[i % art.length][1]}"><span class="face"><small>${esc(c.group)}</small><span class="motif">${motif[c.id] || ''}</span><strong>${esc(c.big)}</strong><em>${esc(c.title)}</em></span></button>`).join('')}</div>` },
    { id: 'ai', view: 'orb', side: 'L', len: 3.2, nav: 'AI', html: `<h2>Thousands of documents, one rulebook</h2>${steps(C.film.ai)}<button class="btn go" data-case="1">See how it works</button>` },
    { id: 'proof', view: 'work', side: 'C', len: 1.7, nav: 'Demos', html: `<h2>See it run</h2><div class="player"><div class="tabs" role="group" aria-label="Choose a clip">${Object.keys(window.Clips.kinds).map((k, i) => `<button class="btn" data-clip="${k}" aria-pressed="${!i}">${esc(window.Clips.kinds[k].name)}</button>`).join('')}</div><div id="bigclip"></div><p class="soft">Rebuilt from my live dashboards. Headline numbers are real. Names, records and deck scores are samples.</p></div>` },
    { id: 'skills', view: 'skills', side: 'R', len: 2.8, nav: 'Skills', html: `<h2>What I bring to the bar</h2><p class="kg"><span id="kg">20</span> kg</p><div class="tags">${C.skills.map(s => `<span style="--c:${s.color}">${esc(s.name)}</span>`).join('')}</div><button class="btn go" data-go="skills">Load it yourself</button>` },
    { id: 'garage', view: 'garage', side: 'L', len: 2.2, nav: 'Dream car', html: `<h2>The dream garage</h2><p class="big">Porsche 911 Turbo S. One day at full size. For now I keep one in my room.</p>${window.Drive ? window.Drive.swatches() : ''}<button class="btn go" data-go="drive">Take it for a drive</button>` },
    { id: 'road', view: 'drive', side: 'C', len: 3.8, nav: 'Road', html: `<h2>The road so far</h2><div class="miles">${C.stops.map(s => `<div><b>${esc(s.when)}</b><p><strong>${esc(s.title)}.</strong> ${esc(s.text)}</p></div>`).join('')}</div><button class="btn go" data-go="drive">Take the wheel</button>` },
    { id: 'away', view: 'away', side: 'C', len: 2.4, nav: 'Travel', html: `${peaks}<div class="trip"><div><h2>${esc(C.travel.title)}</h2><p class="big">${esc(C.travel.text)}</p></div><div class="prints">${C.travel.photos.map(print).join('')}</div></div>` },
    { id: 'casting', view: 'trailer', side: 'L', len: 1.9, nav: 'Contact', html: `<div class="face1"><img class="me" src="photos/suit.jpg" width="450" height="600" alt="${esc(C.name)} in a dark suit, smiling"><a class="mail" href="mailto:${esc(C.email)}"><span>Say hello</span></a></div><h2>Now casting</h2><p>I am looking for AI, technical and associate product manager roles.</p><p class="addr">${esc(C.email)}</p><div class="row"><a class="btn" href="${esc(C.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${esc(C.github)}" target="_blank" rel="noopener">GitHub</a><a class="btn" href="${esc(C.resume)}" target="_blank" rel="noopener">Resume</a></div>` },
    { id: 'finale', view: 'home', side: 'C', len: 1, nav: 'Room', html: `<h2>The room is yours</h2><div class="row"><button class="btn go" data-go="room">Look around</button><button class="btn" data-to="0">Watch again</button></div>` }
  ];
  root.innerHTML = scenes.map(s => `<section class="sc ${s.id} s${s.side}" style="height:${s.len * 100}dvh" aria-label="${s.nav}"><div class="hold">${s.html}</div></section>`).join('');
  document.getElementById('spots').after(root);
  const rail = document.createElement('div'); rail.id = 'rail'; rail.setAttribute('role', 'navigation'); rail.setAttribute('aria-label', 'Scenes');
  rail.innerHTML = scenes.map((s, i) => `<button data-to="${i}"><span>${s.nav}</span><i></i></button>`).join(''); root.after(rail);
  for (const n of ['grain', 'bars']) { const d = document.createElement('div'); d.id = n; d.setAttribute('aria-hidden', 'true'); rail.after(d); }
  const ix = id => scenes.findIndex(s => s.id === id), secs = $$('.sc', root), holds = $$('.hold', root), ticks = $$('button', rail);
  let on = false, y = 0, cur = -1, geo = [], vh = 1, go = () => {}, openCase = () => {}, lastStep = {}, plates = -1, lifted = false, seen = false;

  function measure() { vh = root.clientHeight || innerHeight; geo = secs.map(s => ({ top: s.offsetTop, h: s.offsetHeight })); }
  addEventListener('resize', measure);
  const clip = window.Clips.mount($('#bigclip', root), 'audit', () => on && scenes[cur] && scenes[cur].id === 'proof');
  $$('[data-clip]', root).forEach(b => b.onclick = () => { clip.set(b.dataset.clip); $$('[data-clip]', root).forEach(o => o.setAttribute('aria-pressed', o === b)); });
  $$('[data-hex]', root).forEach(b => b.onclick = () => window.Drive.colour(b.dataset.hex));
  const to = i => root.scrollTo({ top: secs[i].offsetTop + (i ? Math.min(secs[i].offsetHeight - vh, vh * 0.12) : 0), behavior: calm ? 'auto' : 'smooth' });

  /* ---------- project reel: a native swipe scroller, bent into 3D ---------- */
  const reel = $('#reel', root), cards = $$('.card3', reel);
  function bend() { const mid = reel.scrollLeft + reel.clientWidth / 2; for (const c of cards) { const d = clamp((c.offsetLeft + c.offsetWidth / 2 - mid) / (c.offsetWidth * 1.05), -2.4, 2.4), a = Math.abs(d); c.style.transform = calm ? '' : `perspective(1100px) translateX(${-d * 11}%) translateZ(${-a * 130}px) rotateY(${-d * 24}deg)`; c.style.zIndex = 10 - Math.round(a * 3); c.classList.toggle('mid', a < 0.5); } }
  reel.addEventListener('scroll', bend, { passive: true });
  const step = d => { const i = clamp(cards.findIndex(c => c.classList.contains('mid')) + d, 0, cards.length - 1); reel.scrollTo({ left: cards[i].offsetLeft + cards[i].offsetWidth / 2 - reel.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
  $('#gprev', root).onclick = () => step(-1); $('#gnext', root).onclick = () => step(1);
  reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  if (fine && !calm) for (const c of cards) {
    const f = $('.face', c);
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, v = (e.clientY - r.top) / r.height - 0.5; f.style.transform = `rotateY(${x * 16}deg) rotateX(${-v * 13}deg) translateZ(20px)`; f.style.setProperty('--mx', (x + 0.5) * 100 + '%'); f.style.setProperty('--my', (v + 0.5) * 100 + '%'); });
    c.addEventListener('pointerleave', () => { f.style.transform = ''; });
  }

  /* ---------- magnetic buttons and the cursor ring ---------- */
  if (fine && !calm) {
    const ring = document.createElement('div'); ring.id = 'ring'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<span></span>'; document.body.append(ring);
    let tx = -99, ty = -99, x = -99, z = -99, vx = 0, vz = 0, mag = null;
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY; const t = e.target.closest ? e.target.closest('.card3,.mail,#story .btn,header button') : null;
      ring.className = t ? (t.matches('.card3') ? 'open' : 'hot') : ''; ring.firstChild.textContent = t && t.matches('.card3') ? 'Open' : '';
      const m = t && !t.matches('.card3') ? t : null; if (mag && mag !== m) mag.style.translate = ''; mag = m;
      if (m) { const r = m.getBoundingClientRect(); m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`; }
      root.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3)); root.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
    });
    const calmRing = () => { ring.className = ''; ring.firstChild.textContent = ''; if (mag) mag.style.translate = ''; mag = null; }; root.addEventListener('scroll', calmRing, { passive: true }); addEventListener('hashchange', calmRing);
    document.documentElement.addEventListener('pointerleave', () => { tx = ty = -99; });
    (function spring() { vx = (vx + (tx - x) * 0.16) * 0.68; vz = (vz + (ty - z) * 0.16) * 0.68; x += vx; z += vz; const s = Math.min(0.5, Math.hypot(vx, vz) / 90), a = Math.atan2(vz, vx); ring.style.transform = `translate(${x}px,${z}px) rotate(${a}rad) scale(${1 + s},${1 - s})`; ring.firstChild.style.transform = `rotate(${-a}rad)`; requestAnimationFrame(spring); })();
  }

  /* ---------- clicks ---------- */
  for (const el of [root, rail]) el.addEventListener('click', e => {
    const b = e.target.closest('[data-to],[data-go],[data-case]'); if (!b) return;
    if (b.dataset.to) to(+b.dataset.to); else if (b.dataset.go) go(b.dataset.go, b); else openCase(+b.dataset.case, b);
  });

  /* ---------- every frame ---------- */
  const pickStep = (i, n, q) => { const k = Math.min(n - 1, Math.floor(q * n)); if (lastStep[i] !== k) { lastStep[i] = k; $$('.steps p,.miles>div', secs[i]).forEach((p, j) => { p.className = j === k ? 'on' : j < k ? 'was' : ''; }); return k; } return -1; };
  function tick() {
    if (!on) return;
    const target = root.scrollTop; y = calm ? target : y + (target - y) * 0.16; if (Math.abs(target - y) < 0.3) y = target;
    let i = geo.length - 1; while (i > 0 && y < geo[i].top) i--;
    const g = geo[i]; if (!g) return;
    const n = Math.min(i + 1, scenes.length - 1), start = g.h - vh * 1.08, t = i === n ? 0 : smooth(clamp((y - g.top - start) / (vh * 1.0))), q = clamp((y - g.top) / Math.max(1, g.h - vh * 1.1));
    const W = document.documentElement.clientWidth, H = vh, sm = W <= 760, off = s => sm ? [0, s.side === 'C' ? (s.id === 'opening' || s.id === 'finale' ? -0.02 : 0.13) * H : H * 0.2] : [s.side === 'R' ? W * 0.235 : s.side === 'L' ? -W * 0.22 : 0, s.id === 'road' ? H * 0.12 : 0], A = off(scenes[i]), B = off(scenes[n]);
    R.travel(scenes[i].view, scenes[n].view, calm ? Math.round(t) : t, A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t);
    const near = t > 0.5 ? n : i, q1 = near === i ? q : 0, id = scenes[near].id;
    if (near !== cur) {
      cur = near; ticks.forEach((b, j) => { if (j === near) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); secs.forEach((s, j) => s.classList.toggle('live', j === near)); document.body.dataset.scene = id;
      if (id === 'proof') clip.restart(); if (id !== 'garage' && R.wing) R.wing(id === 'road' ? 1 : 0);
      if (id === 'work') lastStep[1] = -1; else R.monitor(null); if (id !== 'ai') R.morph(1); if (id !== 'road' && window.Drive) window.Drive.scrub(null); if (id === 'gallery') bend();
    }
    if (window.Drive) window.Drive.park(id === 'garage' ? q1 : scenes[n].id === 'garage' && t > 0 ? 0 : null); if (id === 'garage') R.wing(smooth(clamp((q1 - 0.3) / 0.35)));
    if (id === 'away') secs[near].style.setProperty('--s', q1.toFixed(4));
    document.body.style.setProperty('--cut', Math.sin(t * Math.PI).toFixed(3)); rail.style.setProperty('--p', clamp(y / (root.scrollHeight - vh)).toFixed(4));
    if (i === 0) holds[0].style.setProperty('--q', clamp((y - g.top) / vh).toFixed(3));
    if (id === 'work') { const k = pickStep(1, C.film.work.length, q1); if (k >= 0) R.monitor(C.film.work[k]); }
    if (id === 'ai') { pickStep(ix('ai'), 3, q1); R.morph(q1 < 0.5 ? smooth(clamp((q1 - 0.16) / 0.26)) : 1 + smooth(clamp((q1 - 0.58) / 0.24))); }
    if (id === 'skills') { const k = Math.min(C.skills.length, Math.floor(q1 * 8)); if (k !== plates) { plates = k; C.skills.forEach((_, j) => R.plate(j, j < k)); $('#kg', root).textContent = 20 + 2 * C.skills.slice(0, k).reduce((a, s) => a + s.kg, 0); $$('.tags span', secs[ix('skills')]).forEach((s, j) => s.classList.toggle('on', j < k)); } if (q1 > 0.88 && !lifted) { lifted = true; R.lift(); } if (q1 < 0.7) lifted = false; }
    if (id === 'road' && window.Drive) { window.Drive.scrub(q1); pickStep(ix('road'), C.stops.length, window.Drive.passed(q1)); }
  }
  return {
    tick, to, total, wire(a, b) { go = a; openCase = b; },
    show(v) { on = v; root.inert = !v; rail.inert = !v; document.body.classList.toggle('story', v); if (v) { plates = -1; cur = -1; lastStep = {}; measure(); if (!seen && cards[1]) { seen = true; reel.scrollLeft = cards[1].offsetLeft + cards[1].offsetWidth / 2 - reel.clientWidth / 2; } bend(); } else { R.travel(null); R.morph(1); if (window.Drive) { window.Drive.scrub(null); window.Drive.park(null); } document.body.style.setProperty('--cut', 0); } }
  };
})();
