/* The music player. One sound at a time, and it keeps going while the visitor scrolls or opens other things.
   Songs are Apple Music's own 30-second previews, streamed from Apple. The beat is generated in the browser. */
window.Music = (function () {
  const C = window.CONTENT, R = window.Room, songs = C.songs, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const audio = new Audio(); audio.preload = 'none'; audio.loop = true; audio.volume = 0.7;
  let now = 0, on = false, used = false, trouble = '', ui = null; const renewed = new Set();

  /* ---------- lo-fi beat ---------- */
  const beat = (() => {
    let ctx, out, timer, step = 0, next = 0, live = false;
    const chords = [[57, 60, 64, 67], [50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64]], hz = n => 440 * 2 ** ((n - 69) / 12);
    const tone = (n, t, d, v, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz(n); o.detune.value = Math.random() * 10 - 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); };
    const noise = (t, d, v, f) => { const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'highpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(out); s.start(t); };
    const kick = t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g).connect(out); o.start(t); o.stop(t + 0.32); };
    const run = () => { if (next < ctx.currentTime) next = ctx.currentTime + 0.05; while (next < ctx.currentTime + 1.2) { const s = step % 16, ch = chords[(step >> 4) % 4], t = next + (s % 2 ? 0.035 : 0); if (s === 0) { ch.forEach((n, i) => tone(n, t + i * 0.02, 2.6, 0.07, 'triangle')); tone(ch[0] - 12, t, 1.2, 0.2, 'sine'); } if (s === 10) tone(ch[0] - 12, t, 0.6, 0.16, 'sine'); if (s === 0 || s === 7 || s === 10) kick(t); if (s === 4 || s === 12) noise(t, 0.16, 0.22, 1400); if (s % 2 === 0) noise(t, 0.04, 0.06, 7000); if (s % 3 === 2 && Math.random() < 0.5) tone(ch[(Math.random() * 4) | 0] + 12, t, 0.7, 0.045, 'sine'); step++; next += 0.19; } };
    return {
      play() { if (live) return; live = true; if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; out = ctx.createGain(); out.gain.value = 0.7; out.connect(f).connect(ctx.destination); } ctx.resume(); next = ctx.currentTime + 0.05; run(); timer = setInterval(run, 60); },
      stop() { if (!live) return; live = false; clearInterval(timer); ctx.suspend(); }
    };
  })();

  /* ---------- playing ---------- */
  function play(i = now) {
    const s = songs[i]; now = i; on = true; used = true; trouble = '';
    if (s.beat) { audio.pause(); beat.play(); }
    else {
      beat.stop(); if (audio.dataset.id !== String(s.id)) { audio.dataset.id = s.id; audio.src = s.preview; }
      const p = audio.play(); if (p) p.catch(e => { if (now === i && e.name === 'NotAllowedError') { on = false; trouble = 'Press play to start the music.'; draw(); } });
    }
    if (navigator.mediaSession && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist, artwork: s.art ? [{ src: s.art, sizes: '300x300' }] : [] }); }
    draw();
  }
  function pause() { on = false; audio.pause(); beat.stop(); draw(); }
  const toggle = () => on ? pause() : play();
  audio.addEventListener('pause', () => { if (on && !songs[now].beat && audio.paused && !audio.ended && !audio.error) { on = false; draw(); } });
  // preview addresses can change over time: ask Apple for the current one, once, before giving up
  audio.addEventListener('error', () => {
    const i = now, s = songs[i]; if (s.beat || audio.dataset.id !== String(s.id)) return; const fail = () => { if (now !== i) return; on = false; trouble = 'This preview is not loading. The full song is on Apple Music.'; draw(); };
    if (renewed.has(s.id)) return fail(); renewed.add(s.id);
    // Apple's lookup does not reliably allow fetch(), so use its callback form
    const k = 'song' + s.id, j = document.createElement('script'), end = () => { delete window[k]; j.remove(); }; j.onerror = () => { end(); fail(); };
    window[k] = d => { end(); const u = d.results && d.results[0] && d.results[0].previewUrl; if (!u) return fail(); s.preview = u; audio.dataset.id = ''; if (now === i && on) play(i); };
    j.src = 'https://itunes.apple.com/lookup?id=' + encodeURIComponent(s.id) + '&callback=' + k; document.head.append(j);
  });
  if (navigator.mediaSession) for (const [k, f] of [['play', () => play()], ['pause', pause]]) try { navigator.mediaSession.setActionHandler(k, f); } catch (e) {}
  // starting the Apple Music playlist below the songs stops ours, so two never overlap
  addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (on && a && a.id === 'applelist') pause(); }, 0));

  // fetch the first song quietly once the room is up, so it starts the moment someone asks for it
  addEventListener('load', () => setTimeout(() => { const s = songs[0], c = navigator.connection; if (used || s.beat || (c && c.saveData)) return; audio.dataset.id = s.id; audio.preload = 'auto'; audio.src = s.preview; }, 3500));

  /* ---------- the control that stays on screen ---------- */
  const icon = p => p ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.8v14.4L19.5 12z"/></svg>';
  const pill = document.createElement('div'); pill.id = 'tune'; pill.innerHTML = '<button class="tname"><i></i><span></span></button><button class="tplay"></button>';
  const name = pill.querySelector('.tname'), knob = pill.querySelector('.tplay'); knob.onclick = toggle;
  function draw() {
    const s = songs[now]; pill.classList.toggle('on', on); pill.classList.toggle('used', used);
    name.querySelector('span').textContent = used ? s.title : 'My music'; name.setAttribute('aria-label', used ? 'Choose a song. Current: ' + s.title : 'Play my music');
    knob.innerHTML = icon(on); knob.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on'); if (R) R.spin(on);
    if (!ui || !ui.querySelector('#mplay')) return;
    ui.querySelectorAll('[data-song]').forEach((b, i) => { b.setAttribute('aria-pressed', i === now && used); b.classList.toggle('live', i === now && on); });
    ui.querySelector('#mplay').textContent = on ? 'Turn it off' : 'Play'; ui.querySelector('#mnote').textContent = trouble; const l = ui.querySelector('#mfull'); l.hidden = !s.link; if (s.link) l.href = s.link;
  }

  /* ---------- the panel ---------- */
  function open(el) {
    ui = el;
    el.innerHTML = `<p>What I am listening to. Pick one and keep exploring, it plays along until you turn it off.</p>
      <div class="songs">${songs.map((s, i) => `<button data-song="${i}">${s.art ? `<img src="${esc(s.art)}" width="56" height="56" alt="">` : '<i class="vinyl"></i>'}<span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span><em aria-hidden="true"><u></u><u></u><u></u></em></button>`).join('')}</div>
      <p id="mnote" aria-live="polite"></p><div class="row"><button class="btn go" id="mplay"></button><a class="btn" id="mfull" target="_blank" rel="noopener">Full song on Apple Music</a></div>
      <p class="soft note">Songs play as 30-second previews from Apple Music, on repeat.</p>${C.appleMusicEmbed ? '<button class="btn" id="mlist">Show my whole playlist</button>' : ''}`;
    el.querySelectorAll('[data-song]').forEach(b => b.onclick = () => { const i = +b.dataset.song; i === now && on ? pause() : play(i); });
    el.querySelector('#mplay').onclick = toggle;
    const l = el.querySelector('#mlist'); if (l) l.onclick = () => { const f = document.createElement('iframe'); f.id = 'applelist'; f.title = 'Apple Music playlist'; f.allow = 'autoplay *; encrypted-media *;'; f.setAttribute('sandbox', 'allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'); f.src = C.appleMusicEmbed; l.replaceWith(f); };
    draw();
  }
  draw();
  return { open, pill, name, play, pause, toggle, start() { if (!on) play(); }, state: () => ({ now, on, trouble, time: audio.currentTime, paused: audio.paused, title: songs[now].title }) };
})();
