'use strict';
// Shared by the stations: a canvas stage that scales a fixed drawing box to the screen and turns
// pointer events into its coordinates, a challenge round, segmented buttons, small synthesized
// sounds and drawing helpers. core.js (stars, quiz, result) stays as it is.
const TAU = Math.PI * 2;
const RM = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const COL = { n: '#d8323f', s: '#2a5bd7', ink: '#1d2333', soft: '#6b7385', steel: '#a3abb8', iron: '#7d8696',
  copper: '#c7702c', paper: '#fdfcf9', line: '#ebe6dc', glow: '#ffd54a', right: '#1f8a6f', wrong: '#c0502a' };
const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

// stage(canvas, W, H, { draw(ctx, dt, t), down(p) -> true to follow the pointer, move(p), up(p), back(ctx, st) })
function stage(canvas, W, H, h) {
  const ctx = canvas.getContext('2d');
  const ac = new AbortController();
  const on = (type, f) => canvas.addEventListener(type, f, { signal: ac.signal });
  const st = { W, H, s: 1, ox: 0, oy: 0, cw: 0, ch: 0, t: 0, ctx };
  let dpr = 1; let raf = 0; let last = 0; let active = null;
  const fit = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); st.cw = r.width; st.ch = r.height;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    st.s = Math.min(r.width / W, r.height / H); st.ox = (r.width - W * st.s) / 2; st.oy = (r.height - H * st.s) / 2;
  };
  canvas.parentElement.style.aspectRatio = `${W} / ${H}`;
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - st.ox) / st.s, y: (e.clientY - r.top - st.oy) / st.s }; };
  on('pointerdown', (e) => {
    if (active !== null) return;
    if (h.down && h.down(pt(e), e)) { active = e.pointerId; try { canvas.setPointerCapture(e.pointerId); } catch { /* old browsers */ } e.preventDefault(); }
  });
  on('pointermove', (e) => { if (active === e.pointerId) h.move?.(pt(e), e); });
  const end = (e) => { if (active !== e.pointerId) return; active = null; h.up?.(pt(e), e); };
  on('pointerup', end); on('pointercancel', end);
  const frame = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; st.t += dt;
    if (canvas.width) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (h.back) h.back(ctx, st); else { ctx.fillStyle = COL.paper; ctx.fillRect(0, 0, st.cw, st.ch); }
      ctx.setTransform(dpr * st.s, 0, 0, dpr * st.s, dpr * st.ox, dpr * st.oy);
      h.draw(ctx, dt, st.t);
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  G.cleanups.push(() => { cancelAnimationFrame(raf); ro.disconnect(); ac.abort(); });
  st.dragging = () => active !== null;
  return st;
}

// A station's life: false once the child has left it, so late timers never touch the next screen.
function life() { const l = { alive: true }; G.cleanups.push(() => { l.alive = false; }); return l; }
function later(l, ms, f) { const id = setTimeout(() => { if (l.alive) f(); }, ms); G.cleanups.push(() => clearTimeout(id)); }

const starsFor = (got, max) => (got === max ? '⭐⭐⭐' : got >= max * 0.6 ? '⭐⭐' : got > 0 ? '⭐' : '');

// The two phases of a station: explore first, then a challenge round of tasks.
// A task is { q, answers: [right, ...wrong], why, setup?, after? } (buttons)
// or { q, run({ done(why?), miss(text) }), why, setup? } (something to do on the stage).
function explorePhase(sid) {
  $(sid).classList.remove('challenge'); $(sid + '-task').hidden = true; $(sid + '-explore').hidden = false; $(sid + '-explore-end').hidden = false;
  $(sid + '-count').textContent = ''; $(sid + '-choices').innerHTML = '';
}
function challenge(sid, l, tasks, onTask) {
  const n = tasks.length; let i = 0; let got = 0; let missed = false; let solved = false;
  const q = $(sid + '-q'); const box = $(sid + '-choices'); const fb = $(sid + '-fb'); const nx = $(sid + '-next');
  $(sid).classList.add('challenge'); $(sid + '-explore').hidden = true; $(sid + '-explore-end').hidden = true; $(sid + '-task').hidden = false;
  const ok = (why) => {
    if (!l.alive || solved) return; solved = true; if (!missed) got++;
    G.feedback(fb, true, `Rätt! ${why || ''}`);
    nx.hidden = false; nx.textContent = i < n - 1 ? 'Nästa uppgift ›' : 'Se resultatet ›'; nx.focus({ preventScroll: true });
  };
  const miss = (text) => { if (!l.alive || solved) return; missed = true; sk('hint'); G.feedback(fb, false, text); };
  const show = () => {
    const t = tasks[i]; missed = false; solved = false;
    $(sid + '-count').textContent = `${i + 1}/${n}`; fb.textContent = ''; fb.className = 'feedback'; nx.hidden = true; box.innerHTML = '';
    q.innerHTML = t.q; onTask?.(t); t.setup?.();
    if (t.answers) {
      box.classList.toggle('two', t.answers.length === 2);
      G.choices(box, t.answers, (first) => { if (!first) missed = true; ok(t.why); t.after?.(); },
        () => { missed = true; G.feedback(fb, false, t.miss || 'Nästan – prova ett annat svar!'); });
    } else { box.classList.remove('two'); t.run({ done: (why) => ok(why || t.why), miss }); }
  };
  nx.onclick = () => {
    if (++i < n) { show(); return; }
    onTask?.(null); $(sid + '-count').textContent = ''; q.textContent = 'Utmaningen är klar!'; fb.textContent = ''; fb.className = 'feedback'; nx.hidden = true; box.classList.remove('two');
    G.finish(sid, got, n, box, `rätt på första försöket. ${starsFor(got, n)}`);
  };
  show();
}

// Segmented buttons: seg('elm-turns', [10, 20, …], value, (v) => …, (v) => label)
function seg(id, values, value, onPick, label = String) {
  const box = $(id); box.innerHTML = '';
  const set = (v) => { value = v; for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(v))); };
  for (const v of values) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.v = String(v); b.textContent = label(v);
    b.onclick = () => { G.audio(); set(v); tick(); onPick(v); }; box.append(b);
  }
  set(value); return { set, get: () => value };
}
function toggle(id, value, onFlip, labels) {
  const b = $(id); const set = (v) => { value = v; b.setAttribute('aria-pressed', String(v)); if (labels) b.innerHTML = labels[v ? 1 : 0]; };
  b.onclick = () => { G.audio(); set(!value); tick(); onFlip(value); }; set(value);
  return { set, get: () => value };
}
function slider(id, onInput) { const el = $(id); el.oninput = () => onInput(Number(el.value)); return el; }

// Sounds: short effects made in the browser, nothing to download. Silent when the child turned sound off.
let SOUND = true;
function soundOn() { return SOUND; }
const tick = () => G.tone(1200, 0.05, 0.04, 'square');
const clink = () => G.tone(rnd(1500, 2100), 0.06, 0.06, 'triangle');
const thud = () => G.tone(110, 0.16, 0.18, 'sine');
function zap() {
  const ctx = SOUND && G.audio(); if (!ctx) return;
  const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime;
  o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.3);
}
// A continuous hum (a motor, a generator): set(level 0–1, frequency) every frame, stopped when leaving.
function hum() {
  let o = null; let g = null; let ctx = null;
  const h = {
    set(level, freq) {
      if (!SOUND || level < 0.01) { if (g) g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); return; }
      ctx = G.audio(); if (!ctx) return;
      if (!o) {
        o = ctx.createOscillator(); o.type = 'sawtooth'; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
        g = ctx.createGain(); g.gain.value = 0; o.connect(f).connect(g).connect(ctx.destination); o.start();
      }
      g.gain.setTargetAtTime(0.045 * clamp(level, 0, 1), ctx.currentTime, 0.06); o.frequency.setTargetAtTime(freq, ctx.currentTime, 0.06);
    },
    stop() { if (o) { try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); o.stop(ctx.currentTime + 0.2); } catch { /* already stopped */ } o = null; } },
  };
  G.cleanups.push(() => h.stop());
  return h;
}

// Drawing helpers
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function text(ctx, s, x, y, size = 16, color = COL.ink, align = 'center', weight = 600) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function pill(ctx, s, x, y, size = 15, bg = '#fff', color = COL.ink) {
  ctx.font = `700 ${size}px ${FONT}`; const w = ctx.measureText(s).width + size * 1.2; const h = size * 1.9;
  ctx.save(); ctx.shadowColor = '#0002'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.restore();
  text(ctx, s, x, y + 1, size, color, 'center', 700);
}
// A bar magnet centred at (x, y), its N end pointing along angle a
function barMagnet(ctx, x, y, a, len, th, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  if (glow) { ctx.shadowColor = `rgba(255,213,74,${glow})`; ctx.shadowBlur = 18; }
  rr(ctx, -len / 2, -th / 2, len, th, th * 0.22); ctx.fillStyle = COL.s; ctx.fill(); ctx.shadowBlur = 0;
  ctx.save(); rr(ctx, -len / 2, -th / 2, len, th, th * 0.22); ctx.clip(); ctx.fillStyle = COL.n; ctx.fillRect(0, -th / 2, len / 2, th);
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-len / 2, -th / 2, len, th * 0.28); ctx.restore();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.25)'; rr(ctx, -len / 2, -th / 2, len, th, th * 0.22); ctx.stroke();
  const fs = Math.round(th * 0.55);
  ctx.save(); ctx.translate(len / 2 - th * 0.55, 0); ctx.rotate(-a); text(ctx, 'N', 0, 1, fs, '#fff', 'center', 800); ctx.restore();
  ctx.save(); ctx.translate(-len / 2 + th * 0.55, 0); ctx.rotate(-a); text(ctx, 'S', 0, 1, fs, '#fff', 'center', 800); ctx.restore();
  ctx.restore();
}
// A compass needle at (x, y), its red north end pointing along angle a
function needle(ctx, x, y, a, L, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, -L * 0.28); ctx.lineTo(0, L * 0.28); ctx.closePath(); ctx.fillStyle = COL.n; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(0, -L * 0.28); ctx.lineTo(0, L * 0.28); ctx.closePath(); ctx.fillStyle = '#9aa3b4'; ctx.fill();
  ctx.restore();
}
function compass(ctx, x, y, r, a, hidden = false) {
  ctx.save(); ctx.shadowColor = '#0003'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = '#c9ced8'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  if (hidden) text(ctx, '?', x, y + 1, r, COL.soft, 'center', 800);
  else needle(ctx, x, y, a, r * 0.8);
  ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fillStyle = COL.ink; ctx.fill();
}
// Field-line tracer: B(x, y) -> [bx, by]; from each start point, steps along the field until stop()
function trace(B, x, y, dir, stop, step = 4, max = 420) {
  const pts = [[x, y]];
  for (let k = 0; k < max; k++) {
    let [bx, by] = B(x, y); let m = Math.hypot(bx, by); if (!m) break;
    const mx = x + dir * step * bx / m / 2; const my = y + dir * step * by / m / 2;
    [bx, by] = B(mx, my); m = Math.hypot(bx, by); if (!m) break;
    x += dir * step * bx / m; y += dir * step * by / m; pts.push([x, y]);
    if (stop(x, y)) break;
  }
  return pts;
}
function polyline(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); }
