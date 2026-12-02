'use strict';
// Station 5 – Generatorn. Turn the crank: a magnet spins inside a coil and a lamp lights; faster is
// brighter, stopping is dark. The same machine run the other way is a motor. Energy is changed, not made.

const S_GENERATOR = {
  id: 'generator', title: 'Generatorn', sub: 'veva fram ljus', max: 5,
  label: 'En generator: en vev som snurrar en magnet inuti en spole av koppartråd. Spolen är kopplad till en lampa och en mätare.',
  intro: '<b>Utforska:</b> Dra runt veven i cirklar. Snabbare – starkare ljus. Sluta – mörkt. Prova sedan att byta lampan mot ett batteri.',
  controls: '<div class="row"><button class="toggle" type="button" id="gen-mode"></button></div>',
  more: 'När magneten snurrar ändras magnetfältet genom spolen, och då uppstår en spänning – först åt ena hållet, sedan åt andra (växelström). Energi skapas inte: rörelseenergin från din arm <b>omvandlas</b> till elenergi och sedan till ljus och värme i lampan. Med ett batteri i stället för lampan blir samma maskin en motor.',
  start: startGenerator,
};

function startGenerator() {
  const L = life(); const W = 600; const H = 450; const CX = 190; const CY = 230; const LX = 470; const LY = 135;
  let phi = 0; let om = 0; let pend = 0; let lastA = null; let holding = false; let motor = false; let bright = 0; let task = null; let prog = 0;
  const hm = hum();
  const md = toggle('gen-mode', motor, (v) => { motor = v; prog = 0; }, ['🔋 Byt lampan mot ett batteri', '💡 Byt tillbaka till lampan']);

  stage($('generator-cv'), W, H, {
    down(p) { if (motor || Math.hypot(p.x - CX, p.y - CY) > 170) return false; holding = true; lastA = Math.atan2(p.y - CY, p.x - CX); G.audio(); return true; },
    move(p) { const a = Math.atan2(p.y - CY, p.x - CX); let d = a - lastA; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; pend += d; phi += d; lastA = a; },
    up() { holding = false; },
    draw(ctx, dt) {
      if (motor) { om = lerp(om, 7, 0.03); phi += om * dt; }
      else if (holding) { om = lerp(om, pend / Math.max(dt, 1e-3), 0.25); pend = 0; }
      else { om *= Math.exp(-1.3 * dt); if (Math.abs(om) < 0.05) om = 0; phi += om * dt; }
      bright = motor ? 0 : clamp((Math.abs(om) - 1) / 8, 0, 1);
      hm.set(Math.min(1, Math.abs(om) / 8), 40 + Math.abs(om) * 10);
      if (task) {
        const inZone = task.lo <= bright && bright <= task.hi; prog = clamp(prog + (inZone ? dt : -dt * 0.5), 0, task.secs);
        if (prog >= task.secs) { const tk = task; task = null; tk.done(); }
      }
      // wires
      ctx.strokeStyle = '#3a4152'; ctx.lineWidth = 3;
      polyline(ctx, [[CX + 108, CY - 24], [380, CY - 24], [380, LY + 84], [LX - 10, LY + 84], [LX - 10, LY + 72]]); ctx.stroke();
      polyline(ctx, [[CX + 108, CY + 24], [400, CY + 24], [400, LY + 98], [LX + 10, LY + 98], [LX + 10, LY + 72]]); ctx.stroke();
      polyline(ctx, [[380, CY - 24], [380, 330], [LX - 80, 330]]); ctx.stroke(); polyline(ctx, [[400, CY + 24], [400, 370], [LX - 80, 370]]); ctx.stroke();
      for (const [x, y] of [[380, CY - 24], [400, CY + 24]]) { ctx.fillStyle = '#3a4152'; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); }
      // coil
      ctx.lineWidth = 20; ctx.strokeStyle = COL.copper; ctx.beginPath(); ctx.arc(CX, CY, 100, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(90,40,10,.45)'; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * 90, CY + Math.sin(a) * 90); ctx.lineTo(CX + Math.cos(a + 0.05) * 110, CY + Math.sin(a + 0.05) * 110); ctx.stroke(); }
      text(ctx, 'spole', CX, CY + 136, 14, COL.soft, 'center', 700);
      // magnet and crank
      barMagnet(ctx, CX, CY, phi, 140, 36);
      ctx.save(); ctx.translate(CX, CY); ctx.rotate(phi + Math.PI / 2); ctx.fillStyle = '#4a5262'; rr(ctx, -7, -7, 14, 128, 7); ctx.fill();
      ctx.shadowColor = '#0004'; ctx.shadowBlur = 8; ctx.fillStyle = motor ? '#b9bfca' : '#f2b632'; ctx.beginPath(); ctx.arc(0, 122, 22, 0, TAU); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#3a4152'; ctx.beginPath(); ctx.arc(CX, CY, 10, 0, TAU); ctx.fill();
      if (!motor && Math.abs(om) < 0.3 && !holding) pill(ctx, '↻ Dra runt veven', CX, 40, 16, '#fff7d6', '#6b4a00');
      // lamp or battery
      if (!motor) {
        if (bright > 0.01) { const g = ctx.createRadialGradient(LX, LY, 10, LX, LY, 150); g.addColorStop(0, `rgba(255,214,80,${0.85 * bright})`); g.addColorStop(1, 'rgba(255,214,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(LX, LY, 150, 0, TAU); ctx.fill(); }
        ctx.fillStyle = `rgb(${Math.round(lerp(236, 255, bright))},${Math.round(lerp(240, 236, bright))},${Math.round(lerp(246, 160, bright))})`; ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(LX, LY, 46, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(LX + 22, LY + 52); ctx.lineTo(LX - 22, LY + 52); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8f98a6'; ctx.fillRect(LX - 24, LY + 52, 48, 20);
        ctx.strokeStyle = bright > 0.05 ? `rgb(255,${Math.round(lerp(150, 230, bright))},60)` : '#7a6e60'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(LX - 12, LY + 50); ctx.lineTo(LX - 12, LY + 6);
        for (let i = 0; i < 6; i++) ctx.lineTo(LX - 12 + (i + 0.5) * 4, LY + (i % 2 ? 6 : -4)); ctx.lineTo(LX + 12, LY + 6); ctx.lineTo(LX + 12, LY + 50); ctx.stroke();
        text(ctx, bright > 0.75 ? 'Starkt ljus!' : bright > 0.12 ? 'Lyser' : 'Mörkt', LX, LY - 72, 16, COL.ink, 'center', 800);
      } else {
        ctx.fillStyle = '#2f3542'; rr(ctx, LX - 60, LY - 10, 120, 50, 10); ctx.fill(); ctx.fillStyle = COL.n; rr(ctx, LX, LY - 10, 60, 50, 10); ctx.fill(); ctx.fillRect(LX, LY - 10, 20, 50);
        text(ctx, '−', LX - 30, LY + 15, 24, '#fff', 'center', 800); text(ctx, '+', LX + 30, LY + 15, 24, '#fff', 'center', 800);
        text(ctx, 'Nu är det en motor:', LX, LY - 60, 15, COL.ink, 'center', 800); text(ctx, 'el in → rörelse ut', LX, LY - 38, 15, COL.ink, 'center', 700);
      }
      // the meter: the voltage swings back and forth
      const v = motor ? 0 : clamp(om * Math.sin(phi) / 9, -1, 1);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 3; rr(ctx, LX - 80, 300, 160, 100, 16); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ebe6dc'; ctx.beginPath(); ctx.arc(LX, 385, 60, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      text(ctx, '−', LX - 58, 330, 18, COL.s, 'center', 800); text(ctx, '+', LX + 58, 330, 18, COL.n, 'center', 800); text(ctx, 'spänning', LX, 392, 13, COL.soft, 'center', 700);
      const na = -Math.PI / 2 + v * 0.95; ctx.strokeStyle = COL.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(LX, 385); ctx.lineTo(LX + Math.cos(na) * 56, 385 + Math.sin(na) * 56); ctx.stroke();
      // a light bar with the task's zone
      if (task || prog > 0) {
        const y = 22; ctx.fillStyle = '#ebe6dc'; rr(ctx, 330, y, 250, 20, 10); ctx.fill();
        if (task) { ctx.fillStyle = 'rgba(31,138,111,.25)'; ctx.fillRect(330 + 250 * task.lo, y, 250 * (task.hi - task.lo), 20); }
        ctx.fillStyle = '#f2b632'; rr(ctx, 330, y, Math.max(20, 250 * bright), 20, 10); ctx.fill();
        text(ctx, 'ljus', 316, y + 10, 13, COL.soft, 'right', 700);
        if (task) { ctx.fillStyle = COL.right; rr(ctx, 330, y + 28, 250 * prog / task.secs, 8, 4); ctx.fill(); }
      }
    },
  });

  const tasks = [
    { q: 'Få lampan att lysa <b>starkt</b> i 3 sekunder. Veva snabbt!', setup() { motor = false; md.set(false); om = 0; prog = 0; },
      run(api) { task = { lo: 0.75, hi: 1, secs: 3, done: () => api.done('Snabbare vevning ger mer el – och starkare ljus.') }; } },
    { q: 'Vad händer när du slutar veva?', answers: ['Lampan slocknar', 'Lampan lyser starkare', 'Lampan lyser lika starkt', 'Magneten laddas upp'], why: 'Ingen rörelse – ingen el. Lampan slocknar.' },
    { q: 'Få lampan att lysa <b>svagt</b> – lagom, i det gröna fältet – i 2 sekunder.', setup() { prog = 0; },
      run(api) { task = { lo: 0.12, hi: 0.5, secs: 2, done: () => api.done('Långsam vevning ger lite el och svagt ljus.') }; } },
    { q: 'Var kommer energin i lampan ifrån?', answers: ['Från rörelsen när du vevar', 'Magneten skapar den', 'Lampan skapar den själv', 'Från luften i rummet'], why: 'Energi skapas inte – rörelseenergi omvandlas till elenergi och sedan till ljus.' },
    { q: 'En motor och en generator är …', answers: ['samma sorts maskin, körd åt olika håll', 'helt olika maskiner', 'två sorters batterier', 'två sorters lampor'], why: 'El in ger rörelse (motor). Rörelse in ger el (generator).' },
  ];
  $('generator-start').onclick = () => challenge('generator', L, tasks, (t) => { $('generator-controls').hidden = !!t; if (t) { motor = false; md.set(false); } else { task = null; prog = 0; } });
  explorePhase('generator'); $('generator-controls').hidden = false;
}
