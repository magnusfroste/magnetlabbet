'use strict';
// Station 2 – Osynliga linjer. Two bar magnets to drag and turn; a grid of compass needles and flowing
// field lines show the field live. N–S attract, N–N and S–S repel. Earth is a magnet too: compasses
// point north, and the solar wind is guided to the poles where it makes the aurora.

const S_FALT = {
  id: 'falt', title: 'Osynliga linjer', sub: 'magnetfält, kompass och norrsken', max: 5,
  label: 'Två stavmagneter med röd nordände och blå sydände. Små kompassnålar och fältlinjer visar magnetfältet runt dem.',
  intro: '<b>Utforska:</b> Dra i mitten av en magnet för att flytta den. Dra i en ände för att vrida den. Se hur kompassnålarna vrider sig!',
  controls: `<div class="seg" id="falt-scene" role="group" aria-label="Vad vill du se?"></div>
    <div class="row"><button class="toggle" type="button" id="falt-grid">Kompassnålar</button><button class="toggle" type="button" id="falt-lines">Fältlinjer</button></div>`,
  more: 'Fältlinjerna går ut från nordpolen och in i sydpolen. Lika poler stöter bort varandra, olika poler drar till sig varandra. En kompassnåls nordände dras mot en magnetisk sydpol – därför är jordens magnetiska pol i norr egentligen en <b>sydpol</b>.',
  start: startFalt,
};

function startFalt() {
  const L = life(); const W = 640; const H = 440; const LEN = 150; const TH = 40; const D = LEN / 2 - 14;
  const EARTH = { x: 410, y: 220, r: 86 };
  let scene = 'magnets'; let showGrid = true; let showLines = true; let frozen = false; let hideCompass = false;
  let mags = []; let comp = { x: 320, y: 380 }; let held = null; let grab = null; let lines = []; let dirty = true;
  let parts = []; const aurora = [0, 0]; let spawn = 0;
  const two = () => { mags = [{ x: 190, y: 200, a: 0, vx: 0, vy: 0 }, { x: 450, y: 200, a: 0, vx: 0, vy: 0 }]; comp = { x: 320, y: 370 }; dirty = true; };
  two();
  const charges = () => {
    if (scene === 'earth') return [{ x: EARTH.x, y: EARTH.y - 30, q: -1 }, { x: EARTH.x, y: EARTH.y + 30, q: 1 }];
    const c = []; for (const m of mags) { const dx = Math.cos(m.a) * D; const dy = Math.sin(m.a) * D; c.push({ x: m.x + dx, y: m.y + dy, q: 1, m }, { x: m.x - dx, y: m.y - dy, q: -1, m }); }
    return c;
  };
  const field = (cs) => (x, y) => { let bx = 0; let by = 0; for (const c of cs) { const dx = x - c.x; const dy = y - c.y; const r2 = dx * dx + dy * dy + 30; const k = c.q / (r2 * Math.sqrt(r2)); bx += k * dx; by += k * dy; } return [bx, by]; };
  const inside = (x, y, pad = 4) => {
    if (scene === 'earth') return Math.hypot(x - EARTH.x, y - EARTH.y) < EARTH.r + pad;
    return mags.some((m) => { const c = Math.cos(-m.a); const s = Math.sin(-m.a); const lx = (x - m.x) * c - (y - m.y) * s; const ly = (x - m.x) * s + (y - m.y) * c; return Math.abs(lx) < LEN / 2 + pad && Math.abs(ly) < TH / 2 + pad; });
  };
  const retrace = () => {
    const cs = charges(); const B = field(cs); lines = [];
    const out = (x, y) => x < -500 || x > W + 500 || y < -500 || y > H + 500;
    if (scene === 'earth') {
      for (const c of cs.filter((k) => k.q > 0)) for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU;
        lines.push(trace(B, c.x + Math.cos(a) * 7, c.y + Math.sin(a) * 7, 1, (x, y) => out(x, y) || Math.hypot(x - cs[0].x, y - cs[0].y) < 9, 4, 700)); }
    } else {
      // start on the N half of each magnet: its end face and both sides
      const starts = [[-0.5, 1], [-0.25, 1], [0, 1], [0.25, 1], [0.5, 1], [0.12, 0], [0.3, 0], [0.12, 2], [0.3, 2]];
      for (const m of mags) {
        const ex = Math.cos(m.a); const ey = Math.sin(m.a);
        for (const [f, side] of starts) {
          const lx = side === 1 ? LEN / 2 + 2 : LEN * f + 8; const ly = side === 1 ? f * (TH - 6) : (side === 0 ? -1 : 1) * (TH / 2 + 2);
          lines.push(trace(B, m.x + ex * lx - ey * ly, m.y + ey * lx + ex * ly, 1, (x, y) => out(x, y) || cs.some((k) => k.q < 0 && Math.hypot(x - k.x, y - k.y) < 9) || inside(x, y, -3), 4, 900));
        }
      }
    }
    dirty = false;
  };
  $('falt-scene').classList.add('wide');
  const sc = seg('falt-scene', ['magnets', 'earth'], scene, (v) => { scene = v; dirty = true; parts = []; }, (v) => (v === 'magnets' ? 'Två magneter' : 'Jorden och norrsken'));
  toggle('falt-grid', showGrid, (v) => { showGrid = v; });
  toggle('falt-lines', showLines, (v) => { showLines = v; });

  const physics = (dt) => {
    if (frozen || scene !== 'magnets' || mags.length < 2) return;
    const [A, Bm] = mags; const cs = charges();
    const force = (m) => { let fx = 0; let fy = 0; for (const a of cs) { if (a.m !== m) continue; for (const b of cs) { if (b.m === m) continue;
      const dx = a.x - b.x; const dy = a.y - b.y; const r2 = dx * dx + dy * dy + 80; const k = 5e5 * a.q * b.q / (r2 * Math.sqrt(r2)); fx += k * dx; fy += k * dy; } } return [fx, fy]; };
    for (const m of mags) {
      if (m === held) { m.vx = m.vy = 0; continue; }
      const [fx, fy] = force(m); m.vx = (m.vx + clamp(fx, -2500, 2500) * dt) * 0.9; m.vy = (m.vy + clamp(fy, -2500, 2500) * dt) * 0.9;
      m.x += m.vx * dt; m.y += m.vy * dt;
      const ex = Math.abs(Math.cos(m.a)) * LEN / 2 + Math.abs(Math.sin(m.a)) * TH / 2; const ey = Math.abs(Math.sin(m.a)) * LEN / 2 + Math.abs(Math.cos(m.a)) * TH / 2;
      if (m.x < ex) { m.x = ex; m.vx = 0; } if (m.x > W - ex) { m.x = W - ex; m.vx = 0; } if (m.y < ey) { m.y = ey; m.vy = 0; } if (m.y > H - ey) { m.y = H - ey; m.vy = 0; }
      if (Math.abs(m.vx) + Math.abs(m.vy) > 2) dirty = true;
    }
    // keep them from overlapping: poles meet end to end, bodies do not pass through each other
    const cs2 = charges();
    for (const a of cs2.filter((c) => c.m === A)) for (const b of cs2.filter((c) => c.m === Bm)) {
      const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1;
      if (d < 30) { const push = (30 - d); const mv = held === A ? Bm : held === Bm ? A : null;
        if (mv) { const s = mv === Bm ? 1 : -1; mv.x += s * dx / d * push; mv.y += s * dy / d * push; } else { A.x -= dx / d * push / 2; A.y -= dy / d * push / 2; Bm.x += dx / d * push / 2; Bm.y += dy / d * push / 2; }
        for (const m of mags) { m.vx *= 0.3; m.vy *= 0.3; } if (d < 29 && !held) clinkSoon(); dirty = true; }
    }
    const dx = Bm.x - A.x; const dy = Bm.y - A.y; const d = Math.hypot(dx, dy) || 1;
    if (d < TH + 4) { const push = TH + 4 - d; const mv = held === A ? Bm : held === Bm ? A : Bm; const s = mv === Bm ? 1 : -1; mv.x += s * dx / d * push; mv.y += s * dy / d * push; dirty = true; }
  };
  let lastClink = 0; const clinkSoon = () => { const now = performance.now(); if (now - lastClink > 600) { lastClink = now; clink(); } };

  const aurorae = (ctx, dt, t) => {
    spawn += dt * 22;
    while (spawn > 1) { spawn--; parts.push({ x: 92, y: rnd(110, 330), vx: rnd(110, 150), vy: rnd(-8, 8), tr: [] }); }
    const B = field(charges());
    for (const p of parts) {
      const dx = p.x - EARTH.x; const dy = p.y - EARTH.y; const d = Math.hypot(dx, dy);
      if (d < 240) { const [bx, by] = B(p.x, p.y); const m = Math.hypot(bx, by) || 1; const s = p.y < EARTH.y ? 1 : -1; const sp = Math.hypot(p.vx, p.vy);
        const k = clamp((240 - d) / 240, 0, 1) * 0.16; p.vx = lerp(p.vx, s * bx / m * sp, k); p.vy = lerp(p.vy, s * by / m * sp, k); }
      p.tr.push([p.x, p.y]); if (p.tr.length > 7) p.tr.shift();
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.hypot(p.x - EARTH.x, p.y - EARTH.y) < EARTH.r + 3) { p.dead = true; const k = p.y < EARTH.y ? 0 : 1; aurora[k] = Math.min(1, aurora[k] + 0.07); }
      if (p.x > W + 20 || p.y < -20 || p.y > H + 20) p.dead = true;
    }
    parts = parts.filter((p) => !p.dead);
    for (const k of [0, 1]) aurora[k] = Math.max(0, aurora[k] - dt * 0.18);
    ctx.lineWidth = 2;
    for (const p of parts) { ctx.strokeStyle = 'rgba(255,170,40,.45)'; polyline(ctx, p.tr.concat([[p.x, p.y]])); ctx.stroke(); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, TAU); ctx.fill(); }
    // the aurora: curtains of light round each pole
    for (const k of [0, 1]) {
      const a0 = k ? Math.PI / 2 : -Math.PI / 2; const lv = aurora[k]; if (lv < 0.02) continue;
      for (let i = -7; i <= 7; i++) {
        const a = a0 + i * 0.075; const fl = RM ? 0.8 : 0.6 + 0.4 * Math.sin(t * 5 + i * 1.7);
        const x1 = EARTH.x + Math.cos(a) * (EARTH.r + 3); const y1 = EARTH.y + Math.sin(a) * (EARTH.r + 3);
        const x2 = EARTH.x + Math.cos(a) * (EARTH.r + 18 + 6 * fl); const y2 = EARTH.y + Math.sin(a) * (EARTH.r + 18 + 6 * fl);
        const g = ctx.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, `rgba(60,230,140,${0.9 * lv * fl})`); g.addColorStop(1, `rgba(160,90,230,${0.35 * lv * fl})`);
        ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      if (lv > 0.3) pill(ctx, 'Norrsken', EARTH.x + 150, k ? EARTH.y + 120 : EARTH.y - 120, 14, '#e9fbf1', '#16613c');
    }
  };
  const earth = (ctx) => {
    const g = ctx.createRadialGradient(EARTH.x - 30, EARTH.y - 30, 10, EARTH.x, EARTH.y, EARTH.r); g.addColorStop(0, '#6fb6f2'); g.addColorStop(1, '#2565b8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(EARTH.x, EARTH.y, EARTH.r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(EARTH.x, EARTH.y, EARTH.r, 0, TAU); ctx.clip(); ctx.fillStyle = '#5bb36a';
    for (const [x, y, rx, ry, a] of [[-30, -25, 30, 22, 0.4], [20, -40, 26, 16, -0.3], [32, 10, 22, 30, 0.2], [-38, 30, 18, 26, -0.4]]) { ctx.beginPath(); ctx.ellipse(EARTH.x + x, EARTH.y + y, rx, ry, a, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(EARTH.x, EARTH.y - EARTH.r + 6, 40, 14, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(EARTH.x, EARTH.y + EARTH.r - 6, 42, 14, 0, 0, TAU); ctx.fill(); ctx.restore();
    text(ctx, 'Nordpolen', EARTH.x, EARTH.y - EARTH.r - 30, 15, COL.ink, 'center', 700); text(ctx, 'Sydpolen', EARTH.x, EARTH.y + EARTH.r + 30, 15, COL.ink, 'center', 700);
    // a compass on Earth: its north end points north
    compass(ctx, EARTH.x - 40, EARTH.y - 18, 20, -Math.PI / 2, hideCompass);
  };
  const sun = (ctx, t) => {
    const g = ctx.createRadialGradient(0, 220, 20, 0, 220, 150); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.45, '#ffc93c'); g.addColorStop(0.5, 'rgba(255,190,60,.55)'); g.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 220, 150, 0, TAU); ctx.fill(); void t;
    text(ctx, 'Solen', 40, 390, 16, '#8a5a00', 'center', 800); text(ctx, 'laddade partiklar →', 150, 72, 14, '#8a5a00', 'center', 700);
  };

  stage($('falt-cv'), W, H, {
    down(p) {
      if (scene !== 'magnets' || frozen) return false;
      if (!hideCompass && Math.hypot(p.x - comp.x, p.y - comp.y) < 34) { held = comp; grab = { kind: 'comp', dx: comp.x - p.x, dy: comp.y - p.y }; return true; }
      for (const m of [...mags].reverse()) {
        const c = Math.cos(-m.a); const s = Math.sin(-m.a); const lx = (p.x - m.x) * c - (p.y - m.y) * s; const ly = (p.x - m.x) * s + (p.y - m.y) * c;
        if (Math.abs(lx) < LEN / 2 + 14 && Math.abs(ly) < TH / 2 + 18) {
          held = m; G.audio();
          grab = Math.abs(lx) > LEN * 0.22 ? { kind: 'turn', off: Math.atan2(p.y - m.y, p.x - m.x) - m.a } : { kind: 'move', dx: m.x - p.x, dy: m.y - p.y };
          return true;
        }
      }
      return false;
    },
    move(p) {
      if (!held) return;
      if (grab.kind === 'comp') { comp.x = clamp(p.x + grab.dx, 26, W - 26); comp.y = clamp(p.y + grab.dy, 26, H - 26); return; }
      if (grab.kind === 'turn') held.a = Math.atan2(p.y - held.y, p.x - held.x) - grab.off;
      else { held.x = clamp(p.x + grab.dx, 40, W - 40); held.y = clamp(p.y + grab.dy, 24, H - 24); }
      dirty = true;
    },
    up() { held = null; grab = null; },
    draw(ctx, dt, t) {
      physics(dt); if (dirty) retrace();
      const cs = charges(); const B = field(cs);
      if (scene === 'earth') sun(ctx, t);
      if (showGrid && !hideCompass) {
        const step = scene === 'earth' ? 40 : 32;
        for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
          if (inside(x, y, 6) || (scene === 'earth' && x < 150)) continue;
          const [bx, by] = B(x, y); const m = Math.hypot(bx, by);
          needle(ctx, x, y, Math.atan2(by, bx), step * 0.36, clamp(0.2 + 0.25 * Math.log10(m / 2e-6 + 1e-9), 0.15, 0.95));
        }
      }
      if (showLines && !hideCompass) {
        ctx.lineWidth = 2; ctx.strokeStyle = scene === 'earth' ? 'rgba(40,80,170,.35)' : 'rgba(40,60,120,.42)';
        ctx.setLineDash([7, 9]); ctx.lineDashOffset = RM ? 0 : -t * 26;
        for (const pts of lines) { polyline(ctx, pts); ctx.stroke(); }
        ctx.setLineDash([]);
      }
      if (scene === 'earth') { aurorae(ctx, dt, t); earth(ctx); return; }
      for (const m of mags) barMagnet(ctx, m.x, m.y, m.a, LEN, TH, m === held ? 0.8 : 0);
      if (mags.length) {
        const [bx, by] = B(comp.x, comp.y); compass(ctx, comp.x, comp.y, 26, Math.atan2(by, bx), hideCompass);
        if (hideCompass) { ctx.strokeStyle = COL.n; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(comp.x, comp.y, 34, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      }
    },
  });

  const DIRS = [['→ Åt höger', 0], ['↓ Nedåt', Math.PI / 2], ['← Åt vänster', Math.PI], ['↑ Uppåt', -Math.PI / 2]];
  const pairTask = (pa, pb) => {
    const same = pa === pb;
    return {
      q: `Den vänstra magnetens <b>${pa}</b> är vänd mot den högra magnetens <b>${pb}</b>. Vad händer när du släpper dem?`,
      answers: same ? ['De stöter bort varandra', 'De drar till sig varandra'] : ['De drar till sig varandra', 'De stöter bort varandra'],
      why: same ? `${pa} och ${pb} är lika poler – de stöter bort varandra.` : 'N och S är olika poler – de drar till sig varandra.',
      setup() { scene = 'magnets'; sc.set('magnets'); frozen = true; hideCompass = true; mags = [{ x: 215, y: 210, a: pa === 'N' ? 0 : Math.PI, vx: 0, vy: 0 }, { x: 425, y: 210, a: pb === 'N' ? Math.PI : 0, vx: 0, vy: 0 }]; comp = { x: 320, y: 380 }; dirty = true; },
      after() { frozen = false; hideCompass = false; },
    };
  };
  const compassTask = () => {
    const a = pick([0, Math.PI, Math.PI / 2, -Math.PI / 2]); const where = pick(['n', 's', 'side']);
    const ex = Math.cos(a); const ey = Math.sin(a);
    const pos = where === 'n' ? [320 + ex * 150, 220 + ey * 150] : where === 's' ? [320 - ex * 150, 220 - ey * 150] : [320 - ey * 95, 220 + ex * 95];
    const m = { x: 320, y: 220, a, vx: 0, vy: 0 };
    const cs = [{ x: m.x + ex * D, y: m.y + ey * D, q: 1 }, { x: m.x - ex * D, y: m.y - ey * D, q: -1 }];
    const [bx, by] = field(cs)(pos[0], pos[1]); const ang = Math.atan2(by, bx);
    const best = DIRS.reduce((b, d) => (Math.cos(ang - d[1]) > Math.cos(ang - b[1]) ? d : b));
    return {
      q: 'Var pekar kompassnålens <b>röda</b> ände (nordände) där frågetecknet står?',
      answers: [best[0], ...DIRS.filter((d) => d !== best).map((d) => d[0])],
      why: where === 'side' ? 'Bredvid magneten går fältet från N-änden mot S-änden.' : where === 'n' ? 'Fältet går ut från N – nålen pekar bort från magnetens N.' : 'Fältet går in i S – nålen pekar mot magnetens S.',
      setup() { scene = 'magnets'; sc.set('magnets'); frozen = true; hideCompass = true; mags = [m]; comp = { x: pos[0], y: pos[1] }; dirty = true; },
      after() { hideCompass = false; },
    };
  };
  const earthTask = pick([
    { q: 'Jorden är en magnet. Vart pekar kompassnålens nordände?', answers: ['Mot norr', 'Mot söder', 'Mot solen', 'Rakt ner i marken'], why: 'Kompassens nordände pekar mot norr – det är därför vi kan hitta vägen med en kompass.' },
    { q: 'Norrsken syns nära polerna. Vad styr dit partiklarna från solen?', answers: ['Jordens magnetfält', 'Vinden', 'Månen', 'Molnen'], why: 'Laddade partiklar från solen styrs av jordens magnetfält mot polerna och får luften att lysa.' },
  ]);
  earthTask.setup = () => { scene = 'earth'; sc.set('earth'); hideCompass = true; dirty = true; parts = []; };
  earthTask.after = () => { hideCompass = false; };

  $('falt-start').onclick = () => {
    const pairs = shuffle([['N', 'S'], ['N', 'N'], ['S', 'S'], ['S', 'N']]).slice(0, 2);
    challenge('falt', L, [pairTask(...pairs[0]), compassTask(), pairTask(...pairs[1]), compassTask(), earthTask], (t) => {
      $('falt-controls').hidden = !!t;
      if (!t) { frozen = false; hideCompass = false; scene = 'magnets'; sc.set('magnets'); two(); }
    });
  };
  explorePhase('falt'); $('falt-controls').hidden = false;
}
