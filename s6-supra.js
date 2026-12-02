'use strict';
// Station 6 – Supraledaren. A YBCO puck cooled with liquid nitrogen (−196 °C, 77 K). Below about
// −180 °C (93 K) it pushes the magnetic field out and the magnet floats (Meissner effect) and stays
// where it is put (flux pinning). Warm it up and the magnet drops.

const S_SUPRA = {
  id: 'supra', title: 'Supraledaren', sub: 'en magnet som svävar', max: 5,
  label: 'En svart supraledande puck i en skål, en liten magnet ovanför och en termometer. Fältlinjer visar magnetfältet.',
  intro: '<b>Utforska:</b> Kyl pucken med flytande kväve. Vad händer med magneten? Dra magneten åt sidan när den svävar – och värm sedan upp pucken.',
  controls: `<label class="slider"><span>Temperatur <b id="supra-temp"></b></span><input type="range" id="supra-t" min="-196" max="20" step="1" value="20" aria-label="Puckens temperatur i grader Celsius"></label>
    <div class="row"><button class="secondary" type="button" id="supra-cold">❄ Häll i flytande kväve</button><button class="secondary" type="button" id="supra-warm">☀ Värm upp</button></div>`,
  more: 'Pucken är gjord av YBCO, en keramik. Under ungefär 93 K (−180 °C) blir den <b>supraledande</b>: el går igenom den helt utan motstånd, och den trycker ut magnetfältet (Meissnereffekten). Fältet som ändå tränger in låses fast – därför stannar magneten där du släpper den (flödeslåsning). Kelvin räknas från den lägsta temperatur som finns: 0 K = −273 °C. Supraledande magneter finns i magnetkameror (MR) och i fusionsreaktorer.',
  start: startSupra,
};

function startSupra() {
  const L = life(); const W = 600; const H = 450; const PX = 300; const Y0 = 318; const YS = Y0 - 12; const MW = 64; const MH = 40;
  let T = 20; let anim = null; let mx = PX; let my = YS - MH / 2; let vy = 0; let pin = { x: PX, y: YS - 78 }; let held = false; let off = 0; let offx = 0; let task = null;
  let wasSc = false; let lines = []; let lkey = '';
  const sl = $('supra-t');
  const K = () => Math.round(T + 273.15);
  const sc = () => T + 273.15 < 93;
  const show = () => { sl.value = String(Math.round(T)); $('supra-temp').textContent = `${fmt(Math.round(T))} °C (${K()} K)`.replace('-', '−'); };
  slider('supra-t', (v) => { T = v; anim = null; show(); }); show();
  $('supra-cold').onclick = () => { G.audio(); tick(); anim = -196; };
  $('supra-warm').onclick = () => { G.audio(); tick(); anim = 20; };
  const rest = YS - MH / 2;

  const field = () => {
    const cs = [{ x: mx, y: my + 12, q: 1 }, { x: mx, y: my - 12, q: -1 }];
    if (sc()) cs.push({ x: mx, y: 2 * YS - (my + 12), q: 1 }, { x: mx, y: 2 * YS - (my - 12), q: -1 });
    return { cs, B: (x, y) => { let bx = 0; let by = 0; for (const c of cs) { const dx = x - c.x; const dy = y - c.y; const r2 = dx * dx + dy * dy + 20; const k = c.q / (r2 * Math.sqrt(r2)); bx += k * dx; by += k * dy; } return [bx, by]; } };
  };
  const retrace = () => {
    const { B } = field(); lines = [];
    for (let i = 0; i < 10; i++) {
      const a = 0.35 + (i / 9) * (Math.PI - 0.7); // start downwards from the N face
      const x0 = mx + Math.cos(a) * 26; const y0 = my + MH / 2 + Math.sin(a) * 4;
      lines.push(trace(B, x0, y0, 1, (x, y) => x < -40 || x > W + 40 || y > H + 40 || y < -40 || (Math.abs(x - mx) < MW / 2 && Math.abs(y - my) < MH / 2), 4, 360));
    }
  };

  stage($('supra-cv'), W, H, {
    down(p) { if (Math.abs(p.x - mx) < MW / 2 + 16 && Math.abs(p.y - my) < MH / 2 + 16) { held = true; off = my - p.y; offx = mx - p.x; G.audio(); return true; } return false; },
    move(p) {
      if (!held) return; mx = clamp(p.x + offx, 140, 460);
      my = sc() ? clamp(p.y + off, YS - 170, YS - 46) : clamp(p.y + off, 60, rest); vy = 0;
    },
    up() { held = false; if (sc()) pin = { x: mx, y: my }; },
    draw(ctx, dt, t) {
      if (anim !== null) { T = anim < T ? Math.max(anim, T - 160 * dt) : Math.min(anim, T + 120 * dt); if (T === anim) anim = null; show(); }
      const s = sc();
      if (s && !wasSc) { if (my >= rest - 2) pin = { x: mx, y: YS - 78 }; else pin = { x: mx, y: Math.min(my, YS - 46) }; G.tone(520, 0.07, 0.25); setTimeout(() => G.tone(780, 0.07, 0.25), 120); }
      wasSc = s;
      if (!held) {
        if (s) { mx = lerp(mx, pin.x, 0.15); const wob = RM ? 0 : Math.sin(t * 2.2) * 1.2; my = lerp(my, pin.y + wob, 0.12); vy = 0; }
        else if (my < rest || vy) { vy += 1000 * dt; my += vy * dt; if (my >= rest) { my = rest; if (vy > 200) thud(); vy = vy > 200 ? -vy * 0.25 : 0; } mx = clamp(mx, PX - 70, PX + 70); }
      }
      const key = `${Math.round(mx)},${Math.round(my)},${s}`; if (key !== lkey) { lkey = key; retrace(); }
      if (task) {
        if (task.kind === 'cold' && s && Math.abs(my - pin.y) < 4 && my < rest - 20) { const tk = task; task = null; tk.done(); }
        if (task?.kind === 'warm' && !s && my >= rest - 0.5 && !vy) { const tk = task; task = null; tk.done(); }
      }
      // dish, nitrogen, puck
      const liquid = T <= -190;
      ctx.fillStyle = '#e8ecf2'; ctx.beginPath(); ctx.moveTo(130, 290); ctx.lineTo(470, 290); ctx.quadraticCurveTo(470, 392, 300, 392); ctx.quadraticCurveTo(130, 392, 130, 290); ctx.fill();
      ctx.strokeStyle = '#b9c1cd'; ctx.lineWidth = 3; ctx.stroke();
      if (liquid) { ctx.fillStyle = 'rgba(160,205,245,.75)'; ctx.beginPath(); ctx.moveTo(142, 318); ctx.lineTo(458, 318); ctx.quadraticCurveTo(456, 386, 300, 386); ctx.quadraticCurveTo(144, 386, 142, 318); ctx.fill(); }
      ctx.fillStyle = '#2a2d35'; ctx.fillRect(PX - 100, Y0, 200, 26); ctx.beginPath(); ctx.ellipse(PX, Y0 + 26, 100, 12, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = s ? '#3b4458' : '#40444f'; ctx.beginPath(); ctx.ellipse(PX, Y0, 100, 12, 0, 0, TAU); ctx.fill();
      if (s) { ctx.strokeStyle = 'rgba(140,200,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(PX, Y0, 100, 12, 0, 0, TAU); ctx.stroke(); }
      text(ctx, 'supraledare (YBCO)', PX, 408, 14, COL.soft, 'center', 700);
      if (T <= -150 && !RM) { ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 7; i++) { const x = 160 + i * 47 + Math.sin(t + i) * 8; const y = 300 - ((t * 30 + i * 23) % 70); ctx.globalAlpha = 0.5 * (1 - ((t * 30 + i * 23) % 70) / 70); ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
      // field lines (pushed out of a superconducting puck)
      ctx.strokeStyle = 'rgba(42,91,215,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ctx.lineDashOffset = RM ? 0 : -t * 22;
      for (const pts of lines) { polyline(ctx, pts); ctx.stroke(); } ctx.setLineDash([]);
      // magnet: N underneath
      ctx.save(); ctx.shadowColor = '#0003'; ctx.shadowBlur = held ? 14 : 6; ctx.fillStyle = COL.s; rr(ctx, mx - MW / 2, my - MH / 2, MW, MH, 8); ctx.fill(); ctx.restore();
      ctx.fillStyle = COL.n; ctx.save(); rr(ctx, mx - MW / 2, my - MH / 2, MW, MH, 8); ctx.clip(); ctx.fillRect(mx - MW / 2, my, MW, MH / 2); ctx.restore();
      text(ctx, 'S', mx, my - 10, 15, '#fff', 'center', 800); text(ctx, 'N', mx, my + 10, 15, '#fff', 'center', 800);
      if (s && my < rest - 12) { ctx.fillStyle = 'rgba(120,180,255,.18)'; ctx.fillRect(mx - MW / 2 + 6, my + MH / 2 + 2, MW - 12, YS - my - MH / 2 - 4); }
      // thermometer
      const tx = 545; const top = 60; const bot = 380; const yOf = (c) => lerp(bot, top, (c + 196) / 216);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 3; rr(ctx, tx - 12, top - 10, 24, bot - top + 26, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = s ? '#3d8de0' : '#e0574a'; rr(ctx, tx - 6, yOf(T), 12, bot - yOf(T) + 8, 6); ctx.fill();
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; for (const [c, lab] of [[20, '20 °C'], [-180, '−180 °C'], [-196, '−196 °C']]) { ctx.beginPath(); ctx.moveTo(tx - 18, yOf(c)); ctx.lineTo(tx - 12, yOf(c)); ctx.stroke(); text(ctx, lab, tx - 22, yOf(c), 12, COL.ink, 'right', 700); }
      text(ctx, '93 K', tx - 22, yOf(-180) - 14, 11, COL.soft, 'right', 700);
      pill(ctx, s ? '❄ Supraledande – magneten svävar' : 'Vanlig – magneten ligger still', 270, 40, 16, s ? '#e3f0ff' : '#fff', s ? '#123f7a' : COL.ink);
      if (s && !held && my < rest - 20) text(ctx, 'Låst på plats – dra den!', 270, 76, 14, COL.soft, 'center', 700);
    },
  });

  const qs = shuffle([
    { q: 'Hur kallt är flytande kväve?', answers: ['−196 °C', '0 °C', '−18 °C', '−50 °C'], why: 'Flytande kväve är −196 °C, det vill säga 77 K.' },
    { q: 'Under vilken temperatur blir pucken supraledande?', answers: ['Ungefär −180 °C (93 K)', '0 °C', '20 °C', '−18 °C'], why: 'Under ungefär 93 K, −180 °C, trycker den ut magnetfältet.' },
    { q: 'Varför svävar magneten?', answers: ['Supraledaren trycker ut magnetfältet', 'Kvävet blåser upp den', 'Magneten blir lättare när den är kall', 'Pucken är också en magnet av järn'], why: 'Det kallas Meissnereffekten. Och magneten låses fast där den är – flödeslåsning.' },
    { q: 'Var används supraledande magneter?', answers: ['I magnetkameror (MR) och fusionsreaktorer', 'I kylskåpsmagneter', 'I kompasser', 'I gem'], why: 'Supraledande magneter blir mycket starka – de finns i MR-kameror och i fusionsmagneter.' },
  ]);
  const tasks = [
    { q: 'Få magneten att <b>sväva</b>. Kyl pucken!', setup() { T = 20; anim = null; show(); my = rest; mx = PX; },
      run(api) { task = { kind: 'cold', done: () => api.done('Under −180 °C trycker pucken ut magnetfältet – magneten svävar.') }; } },
    qs[0],
    { q: 'Få magneten att <b>falla</b>. Värm pucken!', setup() { if (!sc()) { T = -196; anim = null; show(); } },
      run(api) { task = { kind: 'warm', done: () => api.done('Över −180 °C är pucken vanlig igen – magneten faller.') }; } },
    qs[1], qs[2],
  ];
  $('supra-start').onclick = () => challenge('supra', L, tasks, (t) => { if (!t) task = null; });
  explorePhase('supra');
}
