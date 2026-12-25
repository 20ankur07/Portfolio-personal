/* The dashboard clips. Drawn live on a canvas at the screen's own resolution, so they are sharp at any size.
   Headline figures come from the real dashboards. Every name and row is a made-up sample. */
window.Clips = (function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, F = 'Figtree,"Segoe UI",sans-serif', LEN = 17;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => 1 - Math.pow(1 - clamp(v), 3), inOut = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const num = v => Math.round(v).toLocaleString('en-US');
  let g, T;
  const at = (t0, d = 0.7) => ease((T - t0) / d);
  function rr(x, y, w, h, r, fill, line) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); } }
  function tx(s, x, y, size, color, weight = 400, align = 'left', font = F) { g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); return g.measureText(s).width; }
  const show = (k, fn, dy = 26) => { if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(0, (1 - k) * dy); fn(); g.restore(); };
  // camera keys: [time, page y]
  function scrollY(keys) { let y = keys[0][1]; for (let i = 1; i < keys.length; i++) y += (keys[i][1] - keys[i - 1][1]) * inOut((T - keys[i][0]) / 1.2); return y; }
  function pointer(keys, clicks) {
    let i = 0; while (i < keys.length - 1 && T > keys[i + 1][0]) i++; if (T < keys[0][0]) return; const a = keys[i], b = keys[i + 1] || a, k = b === a ? 0 : inOut((T - a[0]) / (b[0] - a[0])), x = a[1] + (b[1] - a[1]) * k, y = a[2] + (b[2] - a[2]) * k;
    for (const c of clicks) { const q = (T - c) / 0.5; if (q > 0 && q < 1) { g.globalAlpha = 1 - q; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8 + q * 34, 0, 7); g.stroke(); g.globalAlpha = 1; } }
    g.save(); g.translate(x, y); g.scale(1.5, 1.5); g.beginPath(); for (const p of [[0, 0], [0, 19], [4.6, 15], [7.8, 22], [11, 20.6], [7.9, 13.8], [14, 13.4]]) g.lineTo(...p); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#111'; g.lineWidth = 1.4; g.stroke(); g.restore();
  }
  function caption(W, H, list) {
    let i = list.length - 1; while (i > 0 && T < list[i][0]) i--; const k = at(list[i][0], 0.5), s = W < 1000 ? 27 : 34, q = g.createLinearGradient(0, H - 190, 0, H); q.addColorStop(0, 'rgba(8,10,12,0)'); q.addColorStop(0.62, 'rgba(8,10,12,.96)'); g.fillStyle = q; g.fillRect(0, H - 190, W, 190);
    show(k, () => tx(list[i][1], W / 2, H - 38, s, '#fff', 600, 'center'), 16);
  }

  /* ---------- 1: the document audit ---------- */
  const A = { card: '#181b22', line: '#343945', soft: '#99a0ad', red: '#ff6b6b', green: '#4ade80', violet: '#8b7dff', white: '#f7f8fa' };
  const FUNDS = [['Fund A', 2387, 2374, 13, 546, 1862], ['Fund B', 834, 663, 171, 158, 615], ['Fund C', 343, 223, 120, 55, 185]];
  const FIELDS = [['Investor name', 'Sample Investor 2', 'Sample Investor 2'], ['Commitment', 'INR 25,00,000', 'INR 2,50,000'], ['Agreement date', '14 Mar 2025', '14 May 2025'], ['Fund', 'Fund B', 'Fund B']];
  function audit(W, H, N) {
    const M = N ? 34 : 70, cols = N ? 2 : 6, gap = N ? 18 : 22, tw = (W - 2 * M - gap * (cols - 1)) / cols, th = N ? 160 : 196, ty = N ? 236 : 330, my = ty + Math.ceil(6 / cols) * (th + gap) + 16, ly = my + (N ? 520 : 560);
    g.fillStyle = '#0f1013'; g.fillRect(0, 0, W, H); g.save(); g.translate(0, -scrollY([[0, 0], [4.3, my - 40], [8.8, ly - 40]]));
    show(at(0.1), () => {
      rr(M, 44, 232, 40, 20, '#1b1f28', A.line); g.fillStyle = '#f5a524'; g.beginPath(); g.arc(M + 22, 64, 5, 0, 7); g.fill(); tx('Audit in progress', M + 38, 71, 19, '#c9ced8', 600);
      if (!N) { rr(M + 246, 44, 236, 40, 20, null, A.line); tx('Dropbox to Salesforce', M + 268, 71, 19, '#c9ced8', 600); }
      if (N) { tx('Investor', M, 144, 50, A.white, 700); tx('Document Audit', M, 198, 50, A.white, 700); } else { tx('Investor Document Audit', M, 172, 62, A.white, 700); tx('Automated reconciliation between investor documents and CRM records.', M, 224, 26, A.soft); }
    });
    const rk = at(0.6, 1.9), rx = W - M - (N ? 62 : 104), ry = N ? 134 : 156, R = N ? 54 : 92; g.lineWidth = N ? 11 : 18; g.lineCap = 'round'; g.strokeStyle = '#2b2550'; g.beginPath(); g.arc(rx, ry, R, 0, 7); g.stroke(); g.strokeStyle = A.violet; g.beginPath(); g.arc(rx, ry, R, -1.571, -1.571 + 6.283 * 0.73 * rk); g.stroke();
    tx(Math.round(73 * rk) + '%', rx, ry + (N ? 9 : 10), N ? 30 : 46, A.white, 700, 'center'); if (!N) tx('match rate', rx, ry + 38, 19, A.soft, 500, 'center');
    [['CAs in scope', 3564, A.white, 'Files in Dropbox'], ['Audited', 2662, A.white, 'Across three funds'], ['Fully correct', 338, A.green, 'No gaps at all'], ['With gaps', 2324, A.red, 'To fix or review'], ['Field issues', 4267, A.red, 'Differ from the CRM'], ['Blocked files', 304, A.red, 'Too large to read yet']].forEach(([l, v, c, s], i) => {
      const x = M + (i % cols) * (tw + gap), y = ty + Math.floor(i / cols) * (th + gap); show(at(0.7 + i * 0.13), () => { rr(x, y, tw, th, 20, A.card, A.line); tx(l, x + 24, y + 42, 20, A.soft, 600); tx(num(v * at(0.9 + i * 0.13, 1.6)), x + 24, y + (N ? 98 : 110), N ? 48 : 54, c, 700); tx(s, x + 24, y + (N ? 133 : 154), N ? 18 : 19, A.soft); });
    });
    // coverage map
    show(at(4.6), () => { rr(M, my, W - 2 * M, N ? 480 : 520, 22, A.card, A.line); tx('Coverage by fund', M + 30, my + 54, 30, A.white, 700); tx('Contribution agreements, by audit readiness', M + 30, my + 88, N ? 19 : 21, A.soft); });
    const cs = N ? [[1, 'Files', 0], [2, 'Ready', 1], [5, 'Audited', 1]] : [[1, 'CA files', 0], [2, 'Ready to audit', 1], [3, 'Over 5 MB', 2], [4, 'Folder missing CA no.', 2], [5, 'Audited', 1]], x0 = M + (N ? 122 : 210), cw = (W - M - 24 - x0) / cs.length;
    cs.forEach(([, l], j) => show(at(4.9 + j * 0.1), () => tx(l, x0 + cw * (j + 0.5), my + 134, 19, A.soft, 600, 'center')));
    FUNDS.forEach((f, i) => { const y = my + 152 + i * (N ? 104 : 116), h = N ? 92 : 104; show(at(5 + i * 0.25), () => tx(f[0], M + 30, y + h / 2 + 8, 23, A.white, 700)); cs.forEach(([k, , tone], j) => show(at(5.1 + i * 0.25 + j * 0.12, 0.6), () => { rr(x0 + j * cw + 5, y, cw - 10, h, 14, ['#1e222b', '#10291c', '#2d1216'][tone], ['#3b414e', '#1f5a39', '#652830'][tone]); tx(num(f[k] * at(5.1 + i * 0.25 + j * 0.12, 1.2)), x0 + (j + 0.5) * cw, y + h / 2 + 11, 32, [A.white, A.green, A.red][tone], 700, 'center'); })); });
    // reconciliation
    show(at(9.1), () => { tx('Investor reconciliation', M, ly + 34, 32, A.white, 700); tx(N ? 'Documents against Salesforce' : 'Each document compared field by field with Salesforce', M, ly + 70, 22, A.soft); });
    const open = inOut((T - 11.3) / 0.7), eh = 4 * 62 + 66; let y = ly + 100;
    ['Sample Investor 1', 'Sample Investor 2', 'Sample Investor 3', 'Sample Investor 4'].forEach((n, i) => {
      const bad = i === 1 || i === 3, h = 92 + (i === 1 ? open * eh : 0), y1 = y; y += h + 14;
      show(at(9.3 + i * 0.14), () => {
        rr(M, y1, W - 2 * M, h, 18, A.card, i === 1 && open > 0 ? '#5a53a8' : A.line); tx(n, M + 28, y1 + 42, 25, A.white, 700); tx(['Fund A', 'Fund B', 'Fund A', 'Fund C'][i] + ', standard', M + 28, y1 + 71, 19, A.soft);
        const s = bad ? '2 to fix' : 'Fully correct', w = bad ? 118 : 158; rr(W - M - 24 - w, y1 + 26, w, 40, 20, bad ? '#2d1216' : '#10291c', bad ? '#652830' : '#1f5a39'); tx(s, W - M - 24 - w / 2, y1 + 53, 20, bad ? A.red : A.green, 600, 'center');
        if (i === 1 && open > 0.02) { g.save(); g.beginPath(); g.rect(M, y1 + 88, W - 2 * M, h - 92); g.clip(); const c1 = M + (N ? 190 : 400), c2 = M + (N ? 412 : 880); tx('Signed agreement', c1, y1 + 124, 19, A.soft, 600); tx('CRM record', c2, y1 + 124, 19, A.soft, 600);
          FIELDS.forEach((r, j) => { const fy = y1 + 140 + j * 62, off = r[1] !== r[2], k = off ? at(12.5 + j * 0.45, 0.45) : 0; if (k) { g.globalAlpha = k; rr(M + 14, fy + 3, W - 2 * M - 28, 56, 12, '#3a1519', '#a33c46'); g.globalAlpha = 1; } tx(r[0], M + 28, fy + 39, N ? 19 : 22, A.soft, 600); tx(r[1], c1, fy + 39, N ? 20 : 24, A.white, 500); tx(r[2], c2, fy + 39, N ? 20 : 24, k > 0.5 ? A.red : A.white, k > 0.5 ? 700 : 500); });
          g.restore(); }
      });
    });
    g.restore(); pointer([[9.6, W * 0.75, H * 0.8], [11, M + 190, 100 + 40 + 92 + 14 + 52], [11.9, M + 190, 298], [12.8, W * (N ? 0.86 : 0.78), 470]], [11.15]);
    caption(W, H, [[0, '2,662 agreements audited'], [4.6, 'Three funds, one view'], [9.1, 'Open any investor'], [12.4, 'Every mismatch, side by side']]);
  }

  /* ---------- 2: the pitch deck screening ---------- */
  const D = { card: '#1f1f1c', line: '#383833', soft: '#a5a398', red: '#f0786c', green: '#5fbf86', white: '#f4f2ea' }, SERIF = 'Georgia,"Times New Roman",serif';
  const PAR = [['Market', 9, 6], ['Unit econ.', 8, 6], ['Financials', 9, 6], ['Company', 8, 6], ['Founders', 10, 7], ['Funding ask', 8, 6], ['Problem', 8, 6]];
  const DECKS = [['Sample Startup 1', [7, 3, 4, 7, 8, 6, 7]], ['Sample Startup 2', [9, 6, 8, 7, 9, 7, 8]], ['Sample Startup 3', [5, 2, 0, 6, 4, 3, 6]], ['Sample Startup 4', [8, 4, 6, 8, 9, 6, 7]]];
  const MAIL = ['Hi, thank you for sharing your deck.', 'Before our team can review it,', 'please add more on:', '', 'Unit economics', 'Financials and projections'];
  function deck(W, H, N) {
    const M = N ? 34 : 70, cols = N ? 2 : 4, tw = (W - 2 * M) / cols, th = 176, ty = N ? 206 : 250, by = ty + Math.ceil(4 / cols) * th + 40;
    g.fillStyle = '#151513'; g.fillRect(0, 0, W, H); g.save(); g.translate(0, -scrollY([[0, 0], [3.9, by - 40]]));
    show(at(0.1), () => { tx('Deal screening', M, 74, 21, D.soft, 600); tx('Startup deck evaluation', M, N ? 130 : 140, N ? 46 : 60, D.white, 400, 'left', SERIF); tx(N ? 'Read from Dropbox, four times a day.' : 'New decks are picked up from Dropbox and scored four times a day.', M, N ? 172 : 192, N ? 22 : 26, D.soft); });
    show(at(0.6), () => rr(M, ty, W - 2 * M, th * Math.ceil(4 / cols), 18, D.card, D.line));
    [['Decks evaluated', 14, D.white, 'On a 60-point rubric'], ['Ready', 1, D.green, 'All 7 at pass mark'], ['Needs info', 13, D.red, 'Something is missing'], ['Weakest area', 'Unit economics', D.white, 'Below the mark in 13']].forEach(([l, v, c, s], i) => { const x = M + (i % cols) * tw + 28, y = ty + Math.floor(i / cols) * th; show(at(0.8 + i * 0.16), () => { tx(l, x, y + 44, 20, D.soft, 600); tx(typeof v === 'number' ? num(v * at(1 + i * 0.16, 1.2)) : v, x, y + 102, typeof v === 'number' ? 54 : N ? 32 : 36, c, 400, 'left', SERIF); tx(s, x, y + 144, 20, D.soft); }); });
    const rh = N ? 158 : 104, tb = by + (N ? 84 : 134);
    show(at(4.2), () => { rr(M, by, W - 2 * M, (N ? 96 : 148) + DECKS.length * rh, 18, D.card, D.line); tx('Decks', M + 28, by + 50, 30, D.white, 700); if (N) tx('Pass mark on every line', W - M - 28, by + 48, 19, D.soft, 400, 'right'); });
    const px = M + 560, pw = (W - M - 20 - px) / 7; if (!N) show(at(4.5), () => { tx('Startup', M + 28, by + 106, 19, D.soft, 600); tx('Status', M + 270, by + 106, 19, D.soft, 600); tx('Score', M + 440, by + 106, 19, D.soft, 600); PAR.forEach((p, j) => tx(p[0], px + pw * (j + 0.5), by + 106, 18, D.soft, 600, 'center')); });
    DECKS.forEach(([name, s], i) => {
      const t0 = 5 + i * 1.15, y = tb + i * rh, ok = s.every((v, j) => v >= PAR[j][2]);
      show(at(t0 - 0.3, 0.5), () => {
        g.fillStyle = D.line; g.fillRect(M, y, W - 2 * M, 1.5); tx(name, M + 28, y + (N ? 46 : 60), 25, D.white, 700);
        let sum = 0; s.forEach((v, j) => { const q = at(t0 + j * 0.11, 0.35); sum += v * q; const pass = v >= PAR[j][2], x = N ? M + 28 + j * ((W - 2 * M - 56) / 6.6) : px + pw * (j + 0.5) - 26, cy = y + (N ? 96 : 52); show(q, () => { g.beginPath(); g.arc(x + 6, cy, 7, 0, 7); if (pass) { g.fillStyle = D.green; g.fill(); } else { g.strokeStyle = D.red; g.lineWidth = 2.5; g.stroke(); } tx(N ? String(v) : v + '/' + PAR[j][1], x + 22, cy + 8, 22, pass ? '#c9c7bb' : D.red, 600); if (N) tx(['Mkt', 'Unit', 'Fin', 'Co', 'Team', 'Ask', 'Prob'][j], x, cy + 38, 17, D.soft); }, 12); });
        tx(num(sum) + (N ? '' : '/60'), N ? W - M - 176 : M + 440, y + (N ? 46 : 60), 25, D.white, 700, N ? 'right' : 'left');
        show(at(t0 + 0.9, 0.4), () => { const w = ok ? 92 : 132, x = N ? W - M - 24 - w : M + 270; rr(x, y + (N ? 18 : 32), w, 40, 20, null, ok ? D.green : D.red); tx(ok ? 'Ready' : 'Needs info', x + w / 2, y + (N ? 45 : 59), 20, ok ? D.green : D.red, 600, 'center'); }, 0);
      });
    });
    g.restore();
    const m = at(11.4, 0.8); if (m > 0) {
      g.fillStyle = `rgba(8,8,7,${0.72 * m})`; g.fillRect(0, 0, W, H); const w = N ? W - 60 : 860, x = (W - w) / 2, y = 130 + (1 - m) * 500; g.save(); g.globalAlpha = m; rr(x, y, w, 540, 24, '#f7f3e8');
      tx('To: founder of Sample Startup 1', x + 40, y + 60, 23, '#6b6a60', 500); tx('Your deck needs two more things', x + 40, y + 108, N ? 32 : 38, '#1a1a17', 700); g.fillStyle = '#d9d4c4'; g.fillRect(x + 40, y + 134, w - 80, 1.5);
      let left = Math.floor(Math.max(0, T - 12.1) * 46); MAIL.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; const b = i > 3; if (b && s) { g.fillStyle = '#d9584a'; g.beginPath(); g.arc(x + 48, y + 180 + i * 44 - 8, 6, 0, 7); g.fill(); } tx(s, x + (b ? 68 : 40), y + 180 + i * 44, N ? 24 : 27, '#1a1a17', b ? 700 : 400); });
      show(at(15, 0.4), () => { rr(x + 40, y + 456, 262, 52, 26, '#1f7a4d'); tx('Sent automatically', x + 171, y + 490, 23, '#fff', 700, 'center'); }, 10); g.restore();
    }
    caption(W, H, [[0, 'Decks arrive. The rulebook takes over.'], [4.4, '7 parameters, each with its own pass mark'], [11.3, 'The founder hears back automatically']]);
  }

  const kinds = { audit: { draw: audit, name: 'Document audit', alt: 'Animated clip of the document audit dashboard: 3,564 agreements in scope, 2,662 audited, 4,267 field issues found, then one sample record compared field by field.' }, deck: { draw: deck, name: 'Pitch deck screening', alt: 'Animated clip of the pitch deck screening dashboard: decks scored on 7 parameters, then an email to the founder listing what is missing.' } };

  /* ---------- player ---------- */
  function mount(el, kind, active) {
    el.classList.add('clip');
    el.innerHTML = `<div class="cview"><canvas role="img"></canvas></div><div class="cbar"><button class="cplay"></button><input type="range" min="0" max="${LEN}" step="0.05" value="0" aria-label="Position in the clip"><button class="cfull">Full screen</button></div>`;
    const box = el.querySelector('.cview'), cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), bar = el.querySelector('input'), pb = el.querySelector('.cplay'), fb = el.querySelector('.cfull'); let t = calm ? 3.6 : 0, on = !calm, last = 0, dirty = true, w = 0, h = 0, seen = '', css = '';
    const label = () => { pb.textContent = on ? 'Pause' : 'Play'; }, setKind = k => { kind = k; cv.setAttribute('aria-label', kinds[k].alt); t = calm ? 3.6 : 0; on = !calm; dirty = true; label(); };
    function paint() {
      const r = box.getBoundingClientRect(), v = window.View(), dpr = devicePixelRatio || 1, full = document.fullscreenElement === el, narrow = r.width < 640 && r.height > r.width * 0.9, W = narrow ? 720 : 1600, H = 900; if (!r.width) return;
      // zoomed in: the canvas covers only the visible part, drawn at the screen's own resolution
      let x0 = 0, y0 = 0, cw = r.width, ch = r.height;
      if (v.z > 1) { x0 = Math.max(0, v.x - r.left); y0 = Math.max(0, v.y - r.top); cw = Math.min(r.width, v.x + innerWidth / v.z - r.left) - x0; ch = Math.min(r.height, v.y + innerHeight / v.z - r.top) - y0; if (cw < 1 || ch < 1) return; }
      const d = Math.min(dpr * v.z, Math.sqrt(9e6 / (cw * ch))), st = v.z > 1 ? `left:${x0}px;top:${y0}px;width:${cw}px;height:${ch}px` : ''; if (st !== css) cv.style.cssText = css = st;
      const pw = Math.round(cw * d), ph = Math.round(ch * d); if (pw !== w || ph !== h) { cv.width = w = pw; cv.height = h = ph; }
      const fw = r.width * d, fh = r.height * d, s = Math.min(fw / W, fh / H); g = ctx; T = t; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = kind === 'audit' ? '#0f1013' : '#151513'; g.fillRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (fw - W * s) / 2 - x0 * d, (full ? (fh - H * s) / 2 : 0) - y0 * d);
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); kinds[kind].draw(W, H, narrow); g.restore();
    }
    function loop(now) {
      if (!el.isConnected) return; requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden || (active && !active())) return;
      const vk = window.View().key + devicePixelRatio; if (vk !== seen) { seen = vk; dirty = true; }
      if (on) { t += dt; if (t > LEN) t = 0; bar.value = t; dirty = true; } if (dirty) { dirty = false; paint(); }
    }
    pb.onclick = () => { on = !on; label(); }; cv.onclick = pb.onclick; bar.oninput = () => { t = +bar.value; on = false; dirty = true; label(); };
    if (el.requestFullscreen) fb.onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen(); else fb.remove();
    el.addEventListener('fullscreenchange', () => { fb.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; dirty = true; });
    new ResizeObserver(() => { dirty = true; }).observe(box); document.fonts.ready.then(() => { dirty = true; });
    setKind(kind); requestAnimationFrame(loop); return { set: setKind, restart() { if (!calm) { t = 0; on = true; label(); } }, seek(v) { t = v; on = false; dirty = true; label(); } };
  }
  return { mount, kinds };
})();
