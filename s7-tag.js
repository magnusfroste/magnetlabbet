'use strict';
// Station 7 – Snabbtåget. Wheels on rails (friction) against maglev: magnets lift the train a few cm and a
// moving magnetic field pushes it. Shanghai's maglev has run 431 km/h in service; Japan's SCMaglev set the
// world record 603 km/h (2015). Below: switch the track magnets in the right order to move the train.

const S_TAG = {
  id: 'tag', title: 'Snabbtåget', sub: 'tåg som svävar', max: 5,
  label: 'Överst ett lopp mellan ett tåg på hjul och ett svävande maglevtåg. Nederst ett maglevtåg över en rad magneter i spåret.',
  intro: '<b>Utforska:</b> Kör loppet! Tryck sedan på magneterna i spåret (nederst) och flytta tåget – en magnet i taget, precis framför tåget.',
  controls: `<div class="seg" id="tag-pick" role="group" aria-label="Vilket maglevtåg?"></div>
    <div class="row"><button class="primary" type="button" id="tag-go">▶ Kör loppet</button></div>`,
  more: 'Maglev betyder magnetisk levitation – magnetisk svävning. Magneter lyfter tåget några centimeter, så inga hjul gnider mot rälsen. Magneterna i spåret slås av och på i tur och ordning: den framför tåget drar, den bakom knuffar. Det blir ett magnetfält som vandrar framåt – och tåget följer med.',
  start: startTag,
};

function startTag() {
  const L = life(); const W = 640; const H = 440; const CXS = [80, 176, 272, 368, 464, 560];
  let which = 431; let race = null; let pos = 0; let tx = CXS[0]; let target = CXS[0]; let pull = -1; let push = -1; let jig = 0; let say = null; let task = null; let resetAt = 0;
  seg('tag-pick', [431, 603], which, (v) => { which = v; race = null; }, (v) => (v === 431 ? 'Shanghai 431 km/h' : 'Rekord 603 km/h'));
  $('tag-go').onclick = () => { G.audio(); race = { t: 0, xm: 30, xw: 30, vm: 0, vw: 0, done: false }; G.tone(660, 0.08, 0.15); };
  const tell = (s, ok) => { say = { s, ok, t: 2.6 }; };
  const tap = (i) => {
    if (Math.abs(tx - target) > 1) return;
    if (i === pos + 1) { pull = i; push = pos; target = CXS[i]; pos = i; G.tone(300 + i * 80, 0.08, 0.14, 'square');
      if (pos === 5) { tell('Framme! Fältet vandrade framåt.', true); if (task) { const tk = task; task = null; tk.done(); } else resetAt = performance.now() + 2200; } return; }
    jig = 1;
    const msg = i === pos ? 'Tåget står redan över den magneten. Tryck på den framför!' : i < pos ? 'Den magneten är bakom tåget – den drar tåget bakåt. Tryck på den framför!' : 'För långt bort – den magneten når inte tåget. Ta den precis framför!';
    if (task) task.miss(msg); else { tell(msg, false); G.wrong(); }
  };

  stage($('tag-cv'), W, H, {
    down(p) { if (p.y < 300) return false; const i = CXS.findIndex((x) => Math.abs(p.x - x) < 48); if (i < 0) return false; G.audio(); tap(i); return false; },
    draw(ctx, dt, t) {
      // ---- the race ----
      ctx.fillStyle = '#eef4fb'; rr(ctx, 6, 6, W - 12, 210, 16); ctx.fill();
      for (let x = 40; x < W; x += 120) { ctx.fillStyle = '#cfe3c8'; ctx.beginPath(); ctx.ellipse(x, 120, 60, 18, 0, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#7d6a58'; for (let x = 14; x < W - 10; x += 16) ctx.fillRect(x, 102, 8, 5);
      ctx.fillStyle = '#5a5f6a'; ctx.fillRect(10, 100, W - 20, 3);
      ctx.fillStyle = '#c9ced8'; rr(ctx, 10, 196, W - 20, 12, 4); ctx.fill(); ctx.fillStyle = '#8f98a6'; ctx.fillRect(10, 194, W - 20, 4);
      ctx.strokeStyle = COL.ink; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(606, 20); ctx.lineTo(606, 210); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, 'Mål', 606, 14, 12, COL.ink, 'center', 800);
      if (race) {
        race.t += dt; const vmax = which / 431 * 120; const vwmax = 62;
        race.vm = Math.min(vmax, race.vm + 46 * dt * (which / 431)); race.vw = Math.min(vwmax, race.vw + 22 * dt);
        if (race.xm < 556) race.xm += race.vm * dt; if (race.xw < 556) race.xw += race.vw * dt;
        if (race.xm >= 556 && !race.done) { race.done = true; G.fanfare(); }
      }
      const xw = race ? race.xw : 30; const xm = race ? race.xm : 30; const kmh = race ? Math.round(race.vm / (which / 431 * 120) * which) : 0;
      // wheeled train
      ctx.fillStyle = '#4f8a6b'; rr(ctx, xw, 64, 96, 30, 8); ctx.fill(); ctx.fillStyle = '#dff1ff'; for (let k = 0; k < 4; k++) ctx.fillRect(xw + 10 + k * 21, 71, 14, 10);
      ctx.fillStyle = '#2b2f38'; for (const k of [16, 40, 60, 82]) { ctx.beginPath(); ctx.arc(xw + k, 96, 7, 0, TAU); ctx.fill(); }
      if (race && race.vw > 5 && race.xw < 556 && !RM) { ctx.fillStyle = '#ffb02e'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(xw + 6 - rnd(0, 14), 100 - rnd(0, 6), 1.8, 0, TAU); ctx.fill(); } }
      text(ctx, 'Hjul på räls – friktion', 16, 40, 14, COL.ink, 'left', 800);
      // maglev
      const hover = RM ? 0 : Math.sin(t * 3) * 1;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xm, 152 + hover); ctx.lineTo(xm + 80, 152 + hover); ctx.quadraticCurveTo(xm + 112, 158 + hover, xm + 116, 182 + hover); ctx.lineTo(xm, 182 + hover); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COL.n; ctx.fillRect(xm, 172 + hover, 112, 5); ctx.fillStyle = '#9fd1ff'; for (let k = 0; k < 4; k++) ctx.fillRect(xm + 8 + k * 20, 158 + hover, 14, 9);
      ctx.fillStyle = 'rgba(42,91,215,.35)'; ctx.fillRect(xm + 6, 184 + hover, 100, 8);
      text(ctx, 'Maglev – svävar', 16, 132, 14, COL.ink, 'left', 800);
      pill(ctx, `${kmh} km/h`, 520, 132, 15, '#fff', COL.ink);
      if (race?.done) pill(ctx, which === 431 ? 'Shanghai: 431 km/h i vanlig trafik' : 'SCMaglev, Japan: världsrekord 603 km/h (2015)', 330, 40, 14, '#fff7d6', '#6b4a00');
      // ---- the track magnets ----
      text(ctx, 'Tryck på magneten framför tåget', 320, 236, 15, COL.ink, 'center', 800);
      if (resetAt && performance.now() > resetAt) { resetAt = 0; pos = 0; target = tx = CXS[0]; pull = push = -1; }
      tx = lerp(tx, target, Math.min(1, dt * 4)); if (Math.abs(tx - target) < 0.6 && pull >= 0) { tx = target; pull = push = -1; }
      jig = Math.max(0, jig - dt * 2.5); const jx = Math.sin(jig * 30) * 6 * jig;
      ctx.fillStyle = '#c9ced8'; rr(ctx, 20, 392, W - 40, 34, 8); ctx.fill();
      CXS.forEach((x, i) => {
        const st = i === pull ? 'pull' : i === push ? 'push' : 'off';
        ctx.fillStyle = st === 'pull' ? COL.s : st === 'push' ? COL.n : '#eef0f4'; ctx.strokeStyle = '#8f98a6'; ctx.lineWidth = 2; rr(ctx, x - 36, 352, 72, 38, 10); ctx.fill(); ctx.stroke();
        text(ctx, st === 'pull' ? 'S – drar' : st === 'push' ? 'N – knuffar' : String(i + 1), x, 371, st === 'off' ? 18 : 13, st === 'off' ? COL.soft : '#fff', 'center', 800);
        if (i === pos + 1 && Math.abs(tx - target) < 1 && pos < 5 && !task) { ctx.strokeStyle = 'rgba(242,182,50,.9)'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); rr(ctx, x - 40, 348, 80, 46, 12); ctx.stroke(); ctx.setLineDash([]); }
      });
      const bx = tx + jx; const by = 286 + hover;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 60, by - 30); ctx.lineTo(bx + 30, by - 30); ctx.quadraticCurveTo(bx + 62, by - 24, bx + 66, by + 6); ctx.lineTo(bx - 60, by + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9fd1ff'; for (let k = 0; k < 4; k++) ctx.fillRect(bx - 52 + k * 22, by - 22, 15, 10);
      ctx.fillStyle = COL.n; rr(ctx, bx - 36, by + 8, 72, 18, 6); ctx.fill(); text(ctx, 'N', bx, by + 17, 12, '#fff', 'center', 800);
      ctx.strokeStyle = COL.soft; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx + 46, by + 26); ctx.lineTo(bx + 46, 350); ctx.stroke();
      text(ctx, 'några cm', bx + 52, 340, 11, COL.soft, 'left', 700);
      if (say) { say.t -= dt; ctx.globalAlpha = clamp(say.t, 0, 1); pill(ctx, (say.ok ? '✔ ' : '✘ ') + say.s, 320, 262, 13, say.ok ? '#d8f2e8' : '#f8ddd2', say.ok ? '#155e4c' : '#8a3315'); ctx.globalAlpha = 1; if (say.t <= 0) say = null; }
    },
  });

  const tasks = [
    { q: 'Flytta tåget till sista magneten. Slå på magneterna i spåret i <b>rätt ordning</b> – en i taget, den framför tåget.', setup() { pos = 0; tx = target = CXS[0]; pull = push = -1; resetAt = 0; },
      run(api) { task = { done: () => api.done('Magneterna slogs på i tur och ordning – fältet vandrade framåt och drog tåget med sig.'), miss: api.miss }; } },
    { q: 'Hur fort har Shanghais maglevtåg gått i vanlig trafik?', answers: ['431 km/h', '43 km/h', '143 km/h', '4 310 km/h'], why: 'Shanghais maglev har gått 431 km/h med passagerare.' },
    { q: 'Japans SCMaglev satte världsrekord år 2015. Hur fort gick det?', answers: ['603 km/h', '60 km/h', '306 km/h', '6 030 km/h'], why: 'SCMaglev körde 603 km/h – världsrekord för tåg.' },
    { q: 'Varför kan ett maglevtåg gå så fort?', answers: ['Det svävar – inga hjul gnider mot rälsen', 'Det har större hjul', 'Det är lättare än luft', 'Det har inga fönster'], why: 'Utan hjul mot räls försvinner den friktionen.' },
    { q: 'Hur högt lyfter magneterna tåget?', answers: ['Några centimeter', 'Några meter', 'En kilometer', 'Inte alls'], why: 'Bara några centimeter – det räcker för att hjulen inte behövs.' },
  ];
  $('tag-start').onclick = () => challenge('tag', L, tasks, (t) => { if (!t) task = null; });
  explorePhase('tag');
}
