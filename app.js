/* Panels, buttons and the fast version. The 3D part is in room.js. */
(function () {
  const C = window.CONTENT, R = window.Room, $ = s => document.querySelector(s), body = document.body;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const panel = $('#panel'), pbody = $('#pbody'), title = $('#ptitle'), fast = $('#fast'), spots = $('#spots');
  const links = `<div class="row"><a class="btn go" href="mailto:${esc(C.email)}">${esc(C.email)}</a><a class="btn" href="${esc(C.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${esc(C.github)}" target="_blank" rel="noopener">GitHub</a><a class="btn" href="${esc(C.resume)}" target="_blank" rel="noopener">Resume</a></div>`;
  const aboutHTML = `<img class="portrait" src="photos/suit.jpg" width="450" height="600" alt="${esc(C.name)} in a dark suit, smiling"><p>${esc(C.about.text)}</p><dl>${C.about.items.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`;
  $('#role').textContent = C.role; $('#intro').textContent = C.intro;

  /* ---------- lo-fi beat, made in the browser ---------- */
  const beat = (() => {
    let ctx, out, timer, step = 0, next = 0, on = false;
    const chords = [[57, 60, 64, 67], [50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64]], hz = n => 440 * 2 ** ((n - 69) / 12);
    const tone = (n, t, d, v, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz(n); o.detune.value = Math.random() * 10 - 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); };
    const noise = (t, d, v, f) => { const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'highpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(out); s.start(t); };
    const kick = t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g).connect(out); o.start(t); o.stop(t + 0.32); };
    const run = () => { while (next < ctx.currentTime + 0.2) { const s = step % 16, ch = chords[(step >> 4) % 4], t = next + (s % 2 ? 0.035 : 0); if (s === 0) { ch.forEach((n, i) => tone(n, t + i * 0.02, 2.6, 0.07, 'triangle')); tone(ch[0] - 12, t, 1.2, 0.2, 'sine'); } if (s === 10) tone(ch[0] - 12, t, 0.6, 0.16, 'sine'); if (s === 0 || s === 7 || s === 10) kick(t); if (s === 4 || s === 12) noise(t, 0.16, 0.22, 1400); if (s % 2 === 0) noise(t, 0.04, 0.06, 7000); if (s % 3 === 2 && Math.random() < 0.5) tone(ch[(Math.random() * 4) | 0] + 12, t, 0.7, 0.045, 'sine'); step++; next += 0.19; } };
    return {
      get on() { return on; },
      toggle() {
        on = !on;
        if (on) { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; out = ctx.createGain(); out.gain.value = 0.7; out.connect(f).connect(ctx.destination); } ctx.resume(); next = ctx.currentTime + 0.05; timer = setInterval(run, 60); }
        else { clearInterval(timer); ctx.suspend(); }
        if (R) R.spin(on);
      }
    };
  })();

  /* ---------- panels ---------- */
  const loaded = new Set(); let turn = 0, right = 0;
  const things = {
    work: { label: 'Work', title: 'Work', open: listCases },
    trailer: { label: 'Trailer', title: 'The trailer', slim: true, open() {
      pbody.innerHTML = `<p>My work so far as a trailer. Or put one of my favourites on the big screen.</p><div class="chips">${C.films.map((f, i) => `<button data-f="${i}">${esc(f.name)}</button>`).join('')}</div><div class="row"><button class="btn go" id="replay">Play again</button><button class="btn" id="towork">See the real case studies</button></div>`;
      $('#replay').onclick = () => R && R.replay(); pbody.querySelectorAll('[data-f]').forEach(b => b.onclick = () => R && R.film(C.films[b.dataset.f])); $('#towork').onclick = () => go('work');
    } },
    drive: { label: 'Drive', title: 'Take it for a spin', slim: true, open() { window.Drive.open(pbody); } },
    skills: { label: 'Skills', title: 'Load the bar', open() {
      pbody.innerHTML = `<p>Each plate is something I bring. Load them and see what it adds up to.</p><p><span id="load"></span></p><div class="plates">${C.skills.map((s, i) => `<button data-i="${i}" style="--c:${s.color}"><i></i><b>${esc(s.name)}, ${s.kg} kg a side</b><small>${esc(s.proof)}</small></button>`).join('')}</div><div class="row"><button class="btn go" id="lift">Lift it</button><button class="btn" id="all">Load everything</button></div>`;
      const show = () => { pbody.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', loaded.has(+b.dataset.i))); $('#load').textContent = 20 + 2 * [...loaded].reduce((a, i) => a + C.skills[i].kg, 0) + ' kg'; $('#all').textContent = loaded.size === C.skills.length ? 'Clear the bar' : 'Load everything'; };
      const put = (i, on) => { on ? loaded.add(i) : loaded.delete(i); if (R) R.plate(i, on); };
      pbody.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; put(i, !loaded.has(i)); show(); });
      $('#all').onclick = () => { const on = loaded.size < C.skills.length; C.skills.forEach((_, i) => { if (loaded.has(i) !== on) put(i, on); }); show(); };
      $('#lift').onclick = () => R && R.lift(); show();
    } },
    music: { label: 'Music', title: 'On the turntable', open() {
      if (/^https:\/\/embed\.music\.apple\.com\//.test(C.appleMusicEmbed)) { if (beat.on) beat.toggle(); if (R) R.spin(true); pbody.innerHTML = `<p>What I have been playing.</p><iframe title="Apple Music playlist" allow="autoplay *; encrypted-media *;" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation" src="${esc(C.appleMusicEmbed)}"></iframe>`; return; }
      pbody.innerHTML = `<p>There is always something on. This beat is generated live in your browser, so it never plays the same way twice.</p><div class="row"><button class="btn go" id="play"></button></div>`;
      const b = $('#play'), show = () => b.textContent = beat.on ? 'Stop the record' : 'Drop the needle'; b.onclick = () => { beat.toggle(); show(); }; show();
    } },
    orb: { label: 'Ask me', title: 'Ask about me', open() {
      pbody.innerHTML = `<div id="chat" aria-live="polite"><p>Hi. Ask me something, or pick a question.</p></div><div class="chips">${C.answers.map((a, i) => `<button data-q="${i}">${esc(a.q)}</button>`).join('')}</div><form id="ask"><input id="askbox" aria-label="Your question" placeholder="Type a question" autocomplete="off" maxlength="200"><button class="btn go">Ask</button></form><p class="soft">Prepared answers, not a live AI model.</p>`;
      const chat = $('#chat'), say = (t, me) => { const p = document.createElement('p'); p.textContent = t; if (me) p.className = 'me'; chat.append(p); p.scrollIntoView({ block: 'nearest' }); };
      const reply = (q, a) => { say(q, true); if (R) R.think(); setTimeout(() => say(a), 450); };
      pbody.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const a = C.answers[b.dataset.q]; b.remove(); reply(a.q, a.a); });
      $('#ask').onsubmit = e => {
        e.preventDefault(); const q = $('#askbox').value.trim(); if (!q) return; $('#askbox').value = '';
        const words = q.toLowerCase().match(/[a-z]+/g) || []; let best = null, top = 0;
        for (const a of C.answers) { const set = a.words.split(' '), n = words.filter(w => set.includes(w)).length; if (n > top) { top = n; best = a; } }
        reply(q, best ? best.a : `I have not written an answer for that one. Email me at ${C.email} and I will answer it properly.`);
      };
    } },
    board: { label: 'Ship or cut', title: 'Ship it or cut it?', open() { turn = 0; right = 0; deal(); } },
    away: { label: 'Travel', title: C.travel.title, open() { pbody.innerHTML = `<p>${esc(C.travel.text)}</p><div class="album">${C.travel.photos.map(p => `<img src="photos/${p.file}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}">`).join('')}</div>`; } },
    about: { label: 'About', title: 'About me', open() { pbody.innerHTML = aboutHTML + links; } },
    contact: { title: 'Say hello', open() { pbody.innerHTML = `<p>I am looking for AI product manager, technical product manager and associate product manager roles.</p>${links}`; } }
  };

  function listCases() {
    if (want >= 0) { const i = want; want = -1; return showCase(i); }
    title.textContent = 'Work'; if (R) R.monitor(null);
    pbody.innerHTML = `<ul class="list">${C.cases.map((c, i) => `<li>${i && C.cases[i - 1].group === c.group ? '' : `<h3>${esc(c.group)}</h3>`}<button data-c="${i}"><b>${esc(c.title)}</b><small>${esc(c.where)}</small>${c.summary ? '' : `<strong>${esc(c.big)}</strong>`}</button></li>`).join('')}</ul>`;
    pbody.scrollTop = 0; pbody.querySelectorAll('[data-c]').forEach(b => b.onclick = () => showCase(+b.dataset.c));
  }
  const caseBody = c => c.summary ? `<p>${esc(c.summary)}</p>` : `<h4>Problem</h4><p>${esc(c.problem)}</p><h4>What I did</h4><p>${esc(c.did)}</p><h4>Result</h4><p>${esc(c.result)}</p>`;
  function showCase(i) {
    const c = C.cases[i], N = C.cases.length, n = (i + 1) % N, b = (i + N - 1) % N; if (R) R.monitor(c);
    pbody.innerHTML = `<div class="case"><h3 tabindex="-1">${esc(c.title)}</h3><p class="soft">${esc(c.where)}</p>${c.summary ? '' : `<div class="fig"><strong>${esc(c.big)}</strong><span>${esc(c.label)}</span></div>`}${c.demo ? '<button class="btn go watch" id="watch">Watch the dashboard clip</button><div id="demo"></div>' : ''}${caseBody(c)}<div class="row"><button class="btn" id="prevc" aria-label="Previous: ${esc(C.cases[b].title)}">&#8592;</button><button class="btn go" id="nextc">Next: ${esc(C.cases[n].title)}</button><button class="btn" id="allc">All work</button></div></div>`;
    pbody.scrollTop = 0; pbody.querySelector('h3').focus({ preventScroll: true }); if (c.demo) { demos[c.demo]($('#demo'), c); $('#watch').onclick = () => theatre(c.demo); } $('#nextc').onclick = () => showCase(n); $('#prevc').onclick = () => showCase(b); $('#allc').onclick = listCases;
  }
  // a clip in a large overlay; the browser handles Escape and focus
  function theatre(kind) {
    const d = document.createElement('dialog'); d.id = 'theatre'; d.setAttribute('aria-label', window.Clips.kinds[kind].name + ' clip'); d.innerHTML = '<button class="btn" id="tclose">Close</button><div></div><p class="soft">Rebuilt from my live dashboard. Headline numbers are real. Names, records and deck scores are samples.</p>'; body.append(d);
    d.addEventListener('close', () => d.remove()); d.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); }); d.onclick = e => { if (e.target === d) d.close(); }; d.querySelector('#tclose').onclick = () => d.close(); d.showModal(); window.Clips.mount(d.querySelector('div'), kind);
  }
  /* ---------- try-it demos, sample data only ---------- */
  const demos = {
    deck(el) {
      // name, full marks, pass mark (from the rulebook), starting score of the sample deck
      const P = [['Market', 9, 6, 7], ['Unit economics', 8, 6, 3], ['Financials', 9, 6, 4], ['About the company', 8, 6, 7], ['Founder background', 10, 7, 8], ['Funding ask', 8, 6, 6], ['Problem statement', 8, 6, 7]], v = P.map(p => p[3]);
      el.innerHTML = `<h4>Try it: screen a deck</h4><p>Drag the scores. A deck is ready only when all 7 reach their pass mark, however high the total is.</p><div class="scores">${P.map((p, i) => `<label><span>${p[0]}</span><input type="range" data-p="${i}" min="0" max="${p[1]}" value="${p[3]}" style="--mark:${p[2] / p[1]}"><b></b></label>`).join('')}</div><div id="verdict" aria-live="polite"></div><p class="soft note">Sample deck, scored with the real parameters and pass marks.</p>`;
      const draw = first => {
        const miss = P.filter((p, i) => v[i] < p[2]), ok = !miss.length, sum = v.reduce((a, b) => a + b, 0);
        el.querySelectorAll('[data-p]').forEach((r, i) => { r.nextElementSibling.textContent = v[i] + '/' + P[i][1]; r.parentNode.classList.toggle('ok', v[i] >= P[i][2]); });
        el.querySelector('#verdict').innerHTML = ok ? `<p><b>${sum} of 60. Ready for the team to evaluate.</b></p>` : `<p><b>${sum} of 60. Needs info, so the founder gets an email.</b></p><blockquote>Thanks for sharing your deck. Before we can review it, please add more on: ${miss.map(m => m[0].toLowerCase()).join(', ')}.</blockquote>`;
        if (R && !first) R.monitor({ big: sum + '/60', label: ok ? 'Ready for the team' : miss.length + ' below pass mark. Founder emailed.' });
      };
      el.querySelectorAll('[data-p]').forEach(r => r.oninput = () => { v[+r.dataset.p] = +r.value; draw(); }); draw(true);
    },
    audit(el, c) {
      const rows = [['Investor name', 'A. Sharma', 'A. Sharma'], ['Commitment', 'INR 25,00,000', 'INR 2,50,000'], ['Fund', 'Fund II', 'Fund II'], ['Signed on', '14 Mar 2025', '14 May 2025'], ['Nominee', 'R. Sharma', 'R. Sharma'], ['Bank account', 'ends 4471', 'ends 4417']], bad = rows.filter(r => r[1] !== r[2]).length, t0 = performance.now(); let found = 0, misses = 0;
      el.innerHTML = `<h4>Try it: beat the audit tool</h4><p>Tap the ${bad} rows where the CRM does not match the signed agreement.</p><div class="rows"><div class="hd"><span>Agreement</span><span>CRM</span></div>${rows.map((r, i) => `<button data-r="${i}"><small>${r[0]}</small><span>${r[1]}</span><span>${r[2]}</span></button>`).join('')}</div><div id="verdict" aria-live="polite"><p>0 of ${bad} found.</p></div><button class="btn" id="run">Run the audit for me</button><p class="soft note">Made-up sample record.</p>`;
      const end = byTool => { el.querySelector('#run').remove(); el.querySelector('#verdict').innerHTML = `<p><b>${byTool ? 'All ' + bad + ' flagged.' : 'All ' + bad + ' found in ' + Math.max(2, Math.round((performance.now() - t0) / 1000)) + ' seconds' + (misses ? ', with ' + misses + ' false alarm' + (misses > 1 ? 's' : '') : '') + '.'}</b> That was one record. The real tool has been through 2,600+.</p>`; if (R) R.monitor(c); };
      const hit = b => { b.classList.add('bad'); b.disabled = true; found++; if (R) R.monitor({ big: found + '/' + bad, label: 'mismatches flagged' }); el.querySelector('#verdict').innerHTML = `<p>${found} of ${bad} found.</p>`; };
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = rows[b.dataset.r]; if (r[1] !== r[2]) { hit(b); if (found === bad) end(false); } else { misses++; b.classList.add('fine'); b.disabled = true; el.querySelector('#verdict').innerHTML = `<p>${r[0]} matches. ${found} of ${bad} found.</p>`; } });
      el.querySelector('#run').onclick = () => { el.querySelectorAll('[data-r]').forEach(b => { const r = rows[b.dataset.r]; if (r[1] !== r[2] && !b.disabled) hit(b); b.disabled = true; }); end(true); };
    }
  };

  function deal() {
    const b = C.board[turn];
    if (!b) { pbody.innerHTML = `<p class="card">We agreed on ${right} of ${C.board.length}.</p><p style="margin-top:14px">${right === C.board.length ? 'We would get through a roadmap meeting quickly.' : 'The ones we disagree on would make a good first conversation.'}</p><div class="row"><button class="btn go" id="again">Play again</button><button class="btn" id="hi">Talk it through</button></div>`; $('#again').onclick = things.board.open; $('#hi').onclick = () => go('contact'); return; }
    pbody.innerHTML = `<p>You run the roadmap for an investor app. Make the call, then see mine. Card ${turn + 1} of ${C.board.length}.</p><div class="card">${esc(b.card)}</div><div class="two"><button class="btn" id="cut">Cut it</button><button class="btn go" id="ship">Ship it</button></div><div id="why" aria-live="polite"></div>`;
    const call = ship => { const ok = ship === b.ship; if (ok) right++; $('.two').remove(); $('#why').innerHTML = `<p style="margin-top:14px"><b>${ok ? 'Same call.' : 'I went the other way.'}</b> ${esc(b.why)}</p><button class="btn go" id="nx">${turn + 1 < C.board.length ? 'Next card' : 'See the score'}</button>`; $('#nx').focus(); $('#nx').onclick = () => { $('.card').classList.add(ship ? 'r' : 'l'); turn++; setTimeout(deal, 260); }; };
    $('#cut').onclick = () => call(false); $('#ship').onclick = () => call(true);
  }

  /* ---------- fast version ---------- */
  fast.innerHTML = `<div class="wrap"><div class="row" style="margin:0"><button class="btn go" id="toroom">${R ? 'Enter the 3D room' : ''}</button><a class="btn" href="${esc(C.resume)}" target="_blank" rel="noopener">Resume</a></div>
    <img class="portrait" src="photos/suit.jpg" width="450" height="600" alt="${esc(C.name)} in a dark suit, smiling"><h1 tabindex="-1">${esc(C.name)}</h1><p class="lead">${esc(C.role)}. ${esc(C.about.text)}</p>${links.replace(/<a class="btn" href="[^"]*pdf"[^>]*>Resume<\/a>/, '')}
    <h2>Work</h2>${C.cases.map((c, i) => `${i && C.cases[i - 1].group === c.group ? '' : `<h3 class="grp">${esc(c.group)}</h3>`}<article><strong>${c.summary ? '' : esc(c.big)}</strong><div><h3>${esc(c.title)}</h3>${c.summary ? `<p>${esc(c.summary)}</p>` : `<p>${esc(c.problem)}</p><p>${esc(c.did)}</p><p><b>${esc(c.result)}</b></p>`}</div></article>`).join('')}
    <h2>Skills</h2><dl>${C.skills.map(s => `<dt>${esc(s.name)}</dt><dd>${esc(s.proof)}</dd>`).join('')}</dl><h2>Experience and education</h2><dl>${C.about.items.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></div>`;
  if (R) $('#toroom').onclick = () => go(base); else $('#toroom').remove();

  /* ---------- routing: the address after # says what is open ---------- */
  let cur = null, from = null, base = '', want = -1;
  function go(k) { if (location.hash.slice(1) === k) route(); else location.hash = k; }
  function route() {
    const hash = location.hash.slice(1); let k = hash; if (!R && !k) k = 'fast'; if (k !== 'fast' && !things[k]) k = '';
    if (hash === '' || hash === 'room') base = hash;
    const room = k !== 'fast', film = room && !things[k] && base === '' && window.Story; fast.hidden = room; if (R) R.pause(!room);
    for (const s of ['header', '#spots', '#hello', '#scene']) $(s).inert = !room;
    if (!room) { fast.scrollTop = 0; fast.querySelector('h1').focus({ preventScroll: true }); }
    if (cur === 'drive' && window.Drive) window.Drive.close();
    const t = things[k]; body.classList.toggle('in', !!t); panel.hidden = !t;
    if (R) { R.focus(t ? (k === 'contact' ? 'about' : k) : null); if (cur === 'music' && k !== 'music' && !beat.on) R.spin(false); }
    if (window.Story) window.Story.show(!!film); if (!film && R) C.skills.forEach((_, i) => R.plate(i, loaded.has(i)));
    if (t) { panel.classList.toggle('slim', !!t.slim); title.textContent = t.title; pbody.innerHTML = ''; pbody.scrollTop = 0; t.open(); title.focus({ preventScroll: true }); }
    else { pbody.innerHTML = ''; if (room && cur && from) from.focus({ preventScroll: true }); }
    cur = t ? k : null;
  }
  addEventListener('hashchange', route);
  addEventListener('keydown', e => { if (e.key === 'Escape' && (cur || !fast.hidden)) go(base); });
  $('#close').onclick = () => go(base); $('#home').onclick = () => { go(''); if (window.Story) window.Story.to(0); };
  if (window.Story) window.Story.wire((k, el) => { from = el; go(k); }, (i, el) => { from = el; want = i; go('work'); });
  $('#contactBtn').onclick = e => { from = e.currentTarget; go('contact'); };
  $('#fastBtn').onclick = e => { from = e.currentTarget; go('fast'); };

  if (R && R.lite) { const n = document.createElement('p'); n.id = 'lightnote'; n.textContent = 'Light version of the room, because ' + R.why + '. '; const b = document.createElement('button'); b.textContent = 'Try full 3D'; b.onclick = () => { try { sessionStorage.removeItem('light'); } catch (e) {} location.reload(); }; n.append(b); $('header').after(n); }
  if (R) {
    const btn = {};
    for (const k in R.anchors) { const b = document.createElement('button'); b.innerHTML = `<i></i><span>${things[k].label}</span>`; b.onclick = () => { from = b; go(k); }; spots.append(b); btn[k] = b; }
    R.onPick(k => { if (k === 'lamp') return R.lamp(); if (cur === k) return; from = btn[k]; go(k); });
    R.onHover(k => { for (const n in btn) btn[n].classList.toggle('on', n === k); });
    body.classList.add('boot');
    R.onFrame(() => {
      if (R.ready()) body.classList.remove('boot'); if (!body.classList.contains('up')) requestAnimationFrame(() => body.classList.add('up'));
      if (window.Drive) window.Drive.tick();
      if (window.Story) window.Story.tick();
      if (cur || body.classList.contains('story')) return;
      for (const k in btn) { const p = R.project(k), w = btn[k].offsetWidth; btn[k].style.transform = `translate(${Math.max(4, Math.min(p.W - w - 8, p.x - 22)).toFixed(1)}px,${(p.y - 22).toFixed(1)}px)`; }
    });
    const begin = () => { route(); R.start(); };
    // canvas text needs the web fonts first, but never wait long for them
    Promise.race([Promise.all(['900 40px "Darker Grotesque"', '800 40px "Darker Grotesque"', '600 40px Figtree', '700 40px Figtree'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).then(() => R.repaint()).catch(() => {}).then(begin);
  } else route();
})();
