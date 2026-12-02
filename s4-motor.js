'use strict';
// Station 4 – Elmotorn. A coil (rotor) between two magnets. First the child flips the current at the
// right moment to keep it turning – what the commutator does; then the commutator does it by itself,
// and more current turns it faster.

const S_MOTOR = {
  id: 'motor', title: 'Elmotorn', sub: 'vänd strömmen i rätt ögonblick', max: 5,
  label: 'En elmotor: en spole som kan snurra mellan en röd nordpol till vänster och en blå sydpol till höger.',
  intro: '<b>Utforska:</b> Spolen blir en magnet när ström går igenom den. Tryck på <b>Vänd strömmen</b> precis när den har passerat magneterna – kan du hålla den igång? Slå sedan på kommutatorn.',
  controls: `<div class="ctl"><span class="ctl-l">Ström</span><div class="seg" id="mot-amp" role="group" aria-label="Ström"></div></div>
    <div class="row"><button class="primary flip" type="button" id="mot-flip">⇄ Vänd strömmen</button><button class="toggle" type="button" id="mot-comm"></button></div>
    <p class="chips" aria-label="Här finns elmotorer"><span>🚲 Elcykel</span><span>🌀 Fläkt</span><span>🚗 Elbil</span><span>🔩 Borrmaskin</span></p>`,
  more: 'Spolen vrider sig tills dess N står mot magnetens S. Vänds strömmen just då byter spolens poler plats – och den knuffas vidare ett halvt varv till. <b>Kommutatorn</b> är en delad ring som vänder strömmen varje halvt varv. Mer ström ger en starkare kraft och högre fart. Motorn gör om elenergi till rörelseenergi.',
  start: startMotor,
};

function startMotor() {
  const L = life(); const W = 600; const H = 450; const CX = 300; const CY = 225; const R = 120;
  let amp = 1; let comm = false; let sgn = 1; let phi = 1.2; let om = 0; let acc = 0; let moved = false; let task = null; let flash = 0;
  const hm = hum();
  const K = () => 4 * amp; const B = 0.9; const C = 0.25;
  const flip = () => { if (comm || !amp) return; sgn = -sgn; flash = 1; G.tone(sgn > 0 ? 520 : 440, 0.08, 0.08, 'square'); };
  const aS = seg('mot-amp', [0, 1, 2, 3], amp, (v) => { amp = v; }, (v) => (v ? `${v} A` : 'Av'));
  const cT = toggle('mot-comm', comm, (v) => { comm = v; $('mot-flip').disabled = v; }, ['Kommutator: av', 'Kommutator: på ✔']);
  $('mot-flip').onclick = () => { G.audio(); flip(); };
  const reset = () => { phi = 1.2; om = 0; acc = 0; sgn = 1; moved = false; };

  stage($('motor-cv'), W, H, {
    down() { G.audio(); flip(); return false; },
    draw(ctx, dt) {
      // physics in small steps
      for (let k = 0; k < 4; k++) {
        const h = dt / 4;
        if (comm && amp && Math.abs(om) < 0.05 && Math.abs(Math.sin(phi)) < 0.05) phi += 0.15;
        if (comm && amp) sgn = -Math.sign(Math.sin(phi) || 1) * (om < -0.05 ? -1 : 1);
        const tau = amp ? -sgn * K() * Math.sin(phi) : 0;
        let a = tau - B * om; if (Math.abs(om) > 0.02) a -= C * Math.sign(om); else if (Math.abs(tau) < C) { om = 0; a = 0; }
        om += a * h; const d = om * h; phi += d; acc += Math.abs(d);
        if (Math.abs(om) > 1.2) moved = true;
      }
      if (task?.kind === 'timing') {
        if (acc / TAU >= 3) { const tk = task; task = null; tk.api.done('Du vände strömmen i rätt ögonblick – precis som en kommutator.'); }
        else if (moved && Math.abs(om) < 0.25 && Math.abs(Math.sin(phi)) < 0.2) { moved = false; task.api.miss('Motorn stannade. Vänd strömmen precis när spolen har passerat magneterna – titta efter “Vänd nu!”.'); }
      }
      if (task?.kind === 'fast' && comm && amp === 3 && Math.abs(om) > 6.2) { const tk = task; task = null; tk.api.done('Kommutatorn vänder strömmen åt dig, och mer ström ger mer fart.'); }
      hm.set(amp ? Math.min(1, Math.abs(om) / 7) : 0, 45 + Math.abs(om) * 14);

      // stator magnets
      const mag = (x, col, lab) => { const g = ctx.createLinearGradient(x, 0, x + 100, 0); g.addColorStop(0, col); g.addColorStop(1, col);
        ctx.fillStyle = col; ctx.beginPath(); if (x < CX) { ctx.moveTo(40, 110); ctx.lineTo(150, 110); ctx.arc(CX, CY, R + 34, Math.PI + 0.85, Math.PI - 0.85, true); ctx.lineTo(40, 340); }
        else { ctx.moveTo(560, 110); ctx.lineTo(450, 110); ctx.arc(CX, CY, R + 34, -0.85, 0.85); ctx.lineTo(560, 340); } ctx.closePath(); ctx.fill();
        text(ctx, lab, x < CX ? 72 : 528, CY, 34, '#fff', 'center', 800); };
      mag(40, COL.n, 'N'); mag(460, COL.s, 'S');
      ctx.strokeStyle = 'rgba(42,60,120,.18)'; ctx.lineWidth = 2; for (let y = 140; y <= 310; y += 34) { ctx.beginPath(); ctx.moveTo(160, y); ctx.lineTo(440, y); ctx.stroke(); }
      // rotor
      const nAtA = sgn > 0; ctx.save(); ctx.translate(CX, CY); ctx.rotate(phi);
      if (flash > 0) { ctx.shadowColor = `rgba(255,213,74,${flash})`; ctx.shadowBlur = 24; flash = Math.max(0, flash - dt * 3); }
      rr(ctx, -R, -20, 2 * R, 40, 12); ctx.fillStyle = '#8f98a6'; ctx.fill(); ctx.shadowBlur = 0;
      if (amp) { ctx.fillStyle = nAtA ? COL.n : COL.s; rr(ctx, R - 34, -20, 34, 40, 10); ctx.fill(); ctx.fillStyle = nAtA ? COL.s : COL.n; rr(ctx, -R, -20, 34, 40, 10); ctx.fill();
        ctx.save(); ctx.translate(R - 17, 0); ctx.rotate(-phi); text(ctx, nAtA ? 'N' : 'S', 0, 1, 18, '#fff', 'center', 800); ctx.restore();
        ctx.save(); ctx.translate(-R + 17, 0); ctx.rotate(-phi); text(ctx, nAtA ? 'S' : 'N', 0, 1, 18, '#fff', 'center', 800); ctx.restore(); }
      ctx.strokeStyle = amp ? '#e0802f' : COL.copper; ctx.lineWidth = 4; for (let x = -70; x <= 70; x += 10) { ctx.beginPath(); ctx.moveTo(x, -22); ctx.lineTo(x + 4, 22); ctx.stroke(); }
      if (comm) { ctx.lineWidth = 8; ctx.strokeStyle = '#d99a3a'; ctx.beginPath(); ctx.arc(0, 0, 30, Math.PI / 2 + 0.2, Math.PI * 1.5 - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 30, -Math.PI / 2 + 0.2, Math.PI / 2 - 0.2); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#3a4152'; ctx.beginPath(); ctx.arc(CX, CY, 12, 0, TAU); ctx.fill();
      if (comm) { ctx.fillStyle = '#4a4f5c'; ctx.fillRect(CX - 3, CY - 48, 6, 12); ctx.fillRect(CX - 3, CY + 36, 6, 12); text(ctx, 'kommutator', CX, CY + 70, 13, COL.soft, 'center', 700); }
      // when to flip: the coil has just passed the magnets and the force now brakes it
      const tau = amp ? -sgn * K() * Math.sin(phi) : 0;
      const now = !comm && amp && Math.abs(om) > 0.4 && tau * om < 0 && Math.abs(Math.sin(phi)) < 0.6;
      if (now) pill(ctx, '⇄ Vänd nu!', CX, 60, 18, '#ffe9a8', '#6b4a00');
      // speed and turns
      text(ctx, 'Fart', 60, 400, 15, COL.ink, 'left', 700); ctx.fillStyle = '#ebe6dc'; rr(ctx, 104, 391, 220, 18, 9); ctx.fill();
      ctx.fillStyle = COL.right; rr(ctx, 104, 391, Math.max(18, 220 * Math.min(1, Math.abs(om) / 9)), 18, 9); ctx.fill();
      text(ctx, `Varv: ${Math.floor(acc / TAU)}`, 470, 400, 17, COL.ink, 'center', 800);
      if (!amp) text(ctx, 'Ingen ström – välj 1, 2 eller 3 A', CX, 60, 16, COL.soft, 'center', 700);
    },
  });

  const where = pick([['I en elcykel', 'en elcykel'], ['I en fläkt', 'en fläkt'], ['I en elbil', 'en elbil'], ['I en borrmaskin', 'en borrmaskin']]);
  const tasks = [
    { q: 'Håll motorn igång! Vänd strömmen i rätt ögonblick så att spolen snurrar <b>3 varv</b>.', setup() { comm = false; cT.set(false); $('mot-flip').disabled = false; amp = 1; aS.set(1); reset(); },
      run(api) { task = { kind: 'timing', api }; } },
    { q: 'Vad gör kommutatorn?', answers: ['Vänder strömmen varje halvt varv', 'Gör magneterna starkare', 'Bromsar motorn', 'Laddar batteriet'], why: 'Den delade ringen vänder strömmen varje halvt varv, så motorn snurrar av sig själv.' },
    { q: 'Slå på kommutatorn och ge motorn <b>mest ström</b>. Få den att snurra så fort det går!', setup() { amp = 1; aS.set(1); },
      run(api) { task = { kind: 'fast', api }; } },
    { q: 'Var sitter det en elmotor?', answers: [where[0], 'I en cykelhjälm', 'I en vattenflaska', 'I en bok'], why: `I ${where[1]} gör en elmotor om el till rörelse.` },
    { q: 'Vad gör en elmotor med elenergin?', answers: ['Gör om den till rörelse', 'Gör om den till vatten', 'Sparar den i magneterna', 'Gör den till ljud bara'], why: 'En elmotor omvandlar elenergi till rörelseenergi.' },
  ];
  $('motor-start').onclick = () => challenge('motor', L, tasks, (t) => { task = null; if (!t) { hm.set(0, 50); } });
  explorePhase('motor');
}
