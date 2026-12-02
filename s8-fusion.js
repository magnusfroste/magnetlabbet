'use strict';
// Station 8 – Fusion: a star in a magnetic cage. A tokamak seen from above: a plasma of charged particles
// at about 150 million °C – about ten times the sun's core (about 15 million °C). No wall can touch it, so
// magnetic fields hold it: the particles spiral along the field lines. Field off: they hit the wall and the
// plasma cools – nothing explodes. Steer the plasma to keep it in the middle.

const S_FUSION = {
  id: 'fusion', title: 'Fusion', sub: 'en stjärna i en magnetisk bur', max: 5,
  label: 'En fusionsreaktor, en tokamak, sedd ovanifrån: en ring med magnetspolar och en glödande plasma av laddade partiklar som snurrar runt.',
  intro: '<b>Utforska:</b> Partiklarna snurrar i spiraler längs magnetfältet. Stäng av fältet – vad händer? Styr plasman så att den håller sig mitt i ringen.',
  controls: `<label class="slider"><span>Styr plasman: <b>in</b> ← → <b>ut</b></span><input type="range" id="fus-ctl" min="-100" max="100" step="1" value="0" aria-label="Styr plasman inåt eller utåt"></label>
    <div class="row"><button class="toggle" type="button" id="fus-field"></button><button class="secondary" type="button" id="fus-restart" hidden>↻ Starta plasman igen</button></div>`,
  more: 'Vid fusion slås lätta atomkärnor (väteisotoper) ihop till helium – som i solen. Det ger energi utan koldioxid. Plasman är ungefär 150 miljoner °C, cirka tio gånger varmare än solens kärna (ungefär 15 miljoner °C). Ingen vägg tål det, så magnetfält håller plasman svävande. ITER, som byggs i södra Frankrike, är den stora internationella tokamaken – Sverige är med.',
  start: startFusion,
};

function startFusion() {
  const L = life(); const W = 600; const H = 450; const CX = 300; const CY = 196; const RIN = 64; const ROUT = 176; const R0 = 120; const N = 90;
  let field = true; let ctl = 0; let shift = 0; let parts = []; let sparks = []; let task = null; let prog = 0; let touching = false; let lastMiss = 0;
  const ph = [rnd(0, TAU), rnd(0, TAU)];
  const fill = () => { parts = Array.from({ length: N }, () => ({ phi: rnd(0, TAU), rho: rnd(-15, 15), psi: rnd(0, TAU), w: rnd(0.9, 1.3) * (Math.random() < 0.5 ? 1 : 1), g: rnd(9, 13), tr: [], free: false })); };
  fill();
  const fT = toggle('fus-field', field, (v) => { field = v; if (v && alive() < N * 0.2) restart(); }, ['🧲 Magnetfält: av', '🧲 Magnetfält: på']);
  const ctlEl = slider('fus-ctl', (v) => { ctl = v / 100; });
  const restart = () => { fill(); shift = 0; field = true; fT.set(true); $('fus-restart').hidden = true; G.tone(440, 0.07, 0.2); };
  $('fus-restart').onclick = () => { G.audio(); restart(); };
  const alive = () => parts.filter((p) => !p.dead).length;
  const hit = (x, y) => { sparks.push({ x, y, t: 0.5 }); if (sparks.length < 40 && Math.random() < 0.3) G.tone(rnd(1800, 2600), 0.02, 0.03, 'square'); };

  stage($('fusion-cv'), W, H, {
    draw(ctx, dt, t) {
      const amp = task ? 46 : 18; const drift = 0.65 * Math.sin(0.55 * t + ph[0]) + 0.35 * Math.sin(1.3 * t + ph[1]);
      shift = lerp(shift, ctl * 46 + drift * amp, Math.min(1, dt * 2));
      const live = alive();
      // vessel and coils
      ctx.fillStyle = '#dfe3ea'; ctx.beginPath(); ctx.arc(CX, CY, ROUT + 14, 0, TAU); ctx.arc(CX, CY, RIN - 14, 0, TAU, true); ctx.fill('evenodd');
      ctx.fillStyle = '#1c2133'; ctx.beginPath(); ctx.arc(CX, CY, ROUT, 0, TAU); ctx.arc(CX, CY, RIN, 0, TAU, true); ctx.fill('evenodd');
      // safe band in the middle
      ctx.strokeStyle = 'rgba(80,220,150,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
      for (const r of [R0 - 14, R0 + 14]) { ctx.beginPath(); ctx.arc(CX, CY, r, 0, TAU); ctx.stroke(); } ctx.setLineDash([]);
      // plasma glow
      if (live > 0) { const heat = live / N; const r = R0 + shift; ctx.lineWidth = 44; const a = 0.55 * heat;
        ctx.strokeStyle = `rgba(255,90,200,${a * 0.5})`; ctx.beginPath(); ctx.arc(CX, CY, r, 0, TAU); ctx.stroke();
        ctx.lineWidth = 20; ctx.strokeStyle = `rgba(255,170,230,${a})`; ctx.beginPath(); ctx.arc(CX, CY, r, 0, TAU); ctx.stroke(); }
      // particles
      for (const p of parts) {
        if (p.dead) continue;
        if (field && !p.free) {
          p.phi += p.w * dt; p.psi += p.g * dt; const rl = 6; const r = R0 + shift + p.rho + rl * Math.cos(p.psi);
          p.x = CX + Math.cos(p.phi) * r; p.y = CY + Math.sin(p.phi) * r;
          if (Math.abs(shift) > 38 && Math.random() < dt * 2.2) { p.free = true; p.vx = -Math.sin(p.phi) * 120 + Math.cos(p.phi) * Math.sign(shift) * 80; p.vy = Math.cos(p.phi) * 120 + Math.sin(p.phi) * Math.sign(shift) * 80; }
        } else {
          if (!p.free) { p.free = true; const sp = p.w * (R0 + p.rho); p.vx = -Math.sin(p.phi) * sp + rnd(-20, 20); p.vy = Math.cos(p.phi) * sp + rnd(-20, 20); }
          p.x += p.vx * dt; p.y += p.vy * dt; const d = Math.hypot(p.x - CX, p.y - CY);
          if (d > ROUT - 2 || d < RIN + 2) { p.dead = true; hit(p.x, p.y); continue; }
        }
        p.tr.push([p.x, p.y]); if (p.tr.length > 9) p.tr.shift();
        ctx.strokeStyle = 'rgba(255,200,240,.5)'; ctx.lineWidth = 1.5; polyline(ctx, p.tr); ctx.stroke();
        ctx.fillStyle = '#fff2fb'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, TAU); ctx.fill();
      }
      for (const s of sparks) { s.t -= dt; ctx.fillStyle = `rgba(255,210,80,${Math.max(0, s.t * 2)})`; ctx.beginPath(); ctx.arc(s.x, s.y, 6 * (1 - s.t), 0, TAU); ctx.fill(); }
      sparks = sparks.filter((s) => s.t > 0);
      // coils on top
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU; ctx.save(); ctx.translate(CX, CY); ctx.rotate(a);
        ctx.fillStyle = field ? '#5a8cff' : '#a3abb8'; rr(ctx, ROUT + 2, -7, 22, 14, 5); ctx.fill(); rr(ctx, RIN - 24, -6, 22, 12, 5); ctx.fill();
        ctx.fillStyle = field ? 'rgba(90,140,255,.16)' : 'rgba(150,160,180,.1)'; ctx.fillRect(RIN, -3, ROUT - RIN, 6); ctx.restore();
      }
      ctx.fillStyle = '#c9ced8'; ctx.beginPath(); ctx.arc(CX, CY, RIN - 16, 0, TAU); ctx.fill();
      text(ctx, 'tokamak', CX, CY, 13, COL.soft, 'center', 700);
      // status
      const temp = Math.round(150 * live / N);
      if (live < N * 0.2) { pill(ctx, 'Plasman svalnade. Inget exploderar – den bara slocknar.', CX, 18, 14, '#fff', COL.ink); $('fus-restart').hidden = false; }
      else if (Math.abs(shift) > 34) pill(ctx, '⚠ Plasman nuddar väggen!', CX, 18, 15, '#f8ddd2', '#8a3315');
      else if (!field) pill(ctx, 'Inget fält – partiklarna flyger rakt in i väggen', CX, 18, 14, '#fff', COL.ink);
      // the challenge: keep it in the middle
      const nowTouch = Math.abs(shift) > 36 && field;
      if (task) {
        if (Math.abs(shift) < 14 && field && live > N * 0.2) prog = Math.min(task.secs, prog + dt); else prog = Math.max(0, prog - dt * 0.3);
        if (nowTouch && !touching && performance.now() - lastMiss > 2500) { lastMiss = performance.now(); task.miss('Plasman nuddade väggen och svalnade lite. Styr tillbaka mot mitten!'); }
        if (live < N * 0.4) { fill(); }
        ctx.fillStyle = '#ebe6dc'; rr(ctx, 440, 40, 140, 14, 7); ctx.fill(); ctx.fillStyle = COL.right; rr(ctx, 440, 40, Math.max(14, 140 * prog / task.secs), 14, 7); ctx.fill();
        text(ctx, `${fmt(prog, 0)} av ${task.secs} s i mitten`, 510, 68, 13, COL.ink, 'center', 700);
        if (prog >= task.secs) { const tk = task; task = null; prog = 0; tk.done(); }
      }
      touching = nowTouch;
      // temperatures: the sun's core against the plasma
      const y = 398; text(ctx, 'Solens kärna', 18, y, 13, COL.ink, 'left', 700); ctx.fillStyle = '#ffb02e'; rr(ctx, 140, y - 7, 40, 14, 7); ctx.fill(); text(ctx, '≈ 15 miljoner °C', 188, y, 13, COL.ink, 'left', 700);
      text(ctx, 'Plasman', 18, y + 26, 13, COL.ink, 'left', 700); ctx.fillStyle = '#ff5ac8'; rr(ctx, 140, y + 19, Math.max(14, 400 * temp / 150), 14, 7); ctx.fill();
      text(ctx, `≈ ${temp} miljoner °C`, Math.max(160, 140 + 400 * temp / 150 - 6), y + 26, 13, temp > 60 ? '#fff' : COL.ink, temp > 60 ? 'right' : 'left', 700);
    },
  });

  const qs = shuffle([
    { q: 'Hur varm är plasman i en fusionsreaktor?', answers: ['Cirka 150 miljoner °C', 'Cirka 150 °C', 'Cirka 1 500 °C', 'Cirka 15 °C'], why: 'Ungefär 150 miljoner grader – tio gånger varmare än solens kärna.' },
    { q: 'Vad händer om magnetfältet stängs av?', answers: ['Plasman träffar väggen och svalnar – inget exploderar', 'Reaktorn exploderar', 'Plasman blir ännu varmare', 'Plasman flyger ut i rummet'], why: 'Plasman svalnar direkt mot väggen och reaktorn stannar.' },
    { q: 'Vad händer vid fusion?', answers: ['Lätta atomkärnor slås ihop till helium', 'Kol brinner', 'Vatten kokar', 'Järn smälter'], why: 'Väteisotoper slås ihop till helium – som i solen. Ingen koldioxid.' },
    { q: 'Var byggs den stora fusionsreaktorn ITER?', answers: ['I södra Frankrike', 'På månen', 'I Antarktis', 'Under havet'], why: 'ITER byggs i södra Frankrike av många länder tillsammans – Sverige är med.' },
    { q: 'Varför behövs magneter i en fusionsreaktor?', answers: ['Ingen vägg tål plasman – magnetfältet håller den borta från väggen', 'För att göra plasman kall', 'För att lysa upp rummet', 'För att plasman ska bli tyngre'], why: 'Laddade partiklar följer magnetfältets linjer – fältet blir en bur.' },
  ]);
  const tasks = [
    { q: 'Håll plasman <b>i mitten</b> av ringen – mellan de gröna linjerna – i 8 sekunder. Använd reglaget!', setup() { if (alive() < N * 0.5 || !field) restart(); prog = 0; ctl = 0; ctlEl.value = '0'; },
      run(api) { task = { secs: 8, done: () => api.done('Magnetfälten höll plasman borta från väggen.'), miss: api.miss }; } },
    qs[0], qs[1], qs[2], qs[3],
  ];
  $('fusion-start').onclick = () => challenge('fusion', L, tasks, (t) => { if (!t) { task = null; prog = 0; ctl = 0; ctlEl.value = '0'; if (alive() < N * 0.5) restart(); } });
  explorePhase('fusion');
}
