'use strict';
// Station 3 – Elektromagneten. A coil round an iron nail on a crane, a battery and a switch.
// Current on: it lifts paper clips; more turns or more current: stronger (turns × current);
// the battery turned round: N and S swap; current off: it lets go.

const S_ELMAGNET = {
  id: 'elmagnet', title: 'Elektromagneten', sub: 'ström som blir en magnet', max: 5,
  label: 'En kran med en järnspik inlindad i koppartråd, ett batteri och en strömbrytare. Under spiken ligger gem.',
  intro: '<b>Utforska:</b> Slå på strömmen. Hur många gem lyfter spiken? Prova fler varv och mer ström – och vänd på batteriet.',
  controls: `<div class="ctl"><span class="ctl-l">Varv</span><div class="seg" id="elm-turns" role="group" aria-label="Antal varv"></div></div>
    <div class="ctl"><span class="ctl-l">Ström</span><div class="seg" id="elm-amp" role="group" aria-label="Ström"></div></div>
    <div class="row"><button class="toggle power" type="button" id="elm-on"></button><button class="secondary" type="button" id="elm-rev">⇄ Vänd batteriet</button></div>`,
  more: 'Magnetfältet växer med <b>antal varv × ström</b>. 20 varv × 3 A ger lika starkt fält som 30 varv × 2 A. Järnkärnan gör fältet mycket starkare än spolen ensam. Så fungerar en skrotkran: strömmen på – den lyfter bilar av järn; strömmen av – den släpper.',
  start: startElmagnet,
};

function startElmagnet() {
  const L = life(); const W = 600; const H = 450; const NX = 400; const TIP = 250; const MAXC = 15;
  let turns = 20; let amp = 1; let on = false; let rev = false; let flow = 0; let changed = 0; let check = null;
  const clips = Array.from({ length: MAXC }, (_, i) => { const fx = 340 + (i % 8) * 17 + rnd(-3, 3); const fy = 424 - Math.floor(i / 8) * 9; return { x: fx, y: fy, fx, fy, r: rnd(-0.6, 0.6), up: false, vy: 0, land: true }; });
  const lifted = () => (on ? Math.min(MAXC, Math.round(turns * amp / 10)) : 0);
  const spot = (k) => { const row = Math.floor(k / 3); const col = k % 3; return [NX + (col - 1) * 19 + (row % 2 ? 9 : 0), TIP + 14 + row * 22]; };
  const wire1 = [[386, 124], [300, 124], [240, 124], [60, 124], [60, 330], [110, 330]];
  const wire2 = [[230, 330], [290, 330], [290, 232], [386, 232]];
  const path = [...wire2, ...wire1]; // conventional current from + (right end) round to − (left end)
  const segLen = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])); const total = segLen.reduce((a, b) => a + b, 0);
  const at = (d) => { d = ((d % total) + total) % total; for (let i = 0; i < segLen.length; i++) { if (d <= segLen[i]) { const f = d / segLen[i]; return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; } d -= segLen[i]; } return path[0]; };

  const tS = seg('elm-turns', [10, 20, 30, 40, 50], turns, (v) => { turns = v; changed = performance.now(); update(); });
  const aS = seg('elm-amp', [1, 2, 3], amp, (v) => { amp = v; changed = performance.now(); update(); }, (v) => `${v} A`);
  const pw = toggle('elm-on', on, (v) => { on = v; if (on) zap(); else thud(); changed = performance.now(); update(); }, ['⚡ Slå på strömmen', '⏻ Stäng av strömmen']);
  $('elm-rev').onclick = () => { G.audio(); tick(); rev = !rev; if (on) zap(); update(); };
  const update = () => { const n = lifted(); clips.forEach((c, i) => { const want = i < n; if (want && !c.up) { c.up = true; c.land = false; } if (!want && c.up) { c.up = false; c.vy = 0; c.land = false; } }); };

  const clipShape = (ctx, x, y, r) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.strokeStyle = '#7b8494'; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(-3, -2); ctx.lineTo(8, -2); ctx.arc(8, 1, 3, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-9, 4); ctx.arc(-9, -0.5, 4.5, Math.PI / 2, Math.PI * 1.5); ctx.lineTo(10, -5); ctx.arc(10, 0, 5, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-4, 5); ctx.stroke(); ctx.restore();
  };
  stage($('elmagnet-cv'), W, H, {
    down(p) { if (p.x > 225 && p.x < 315 && p.y > 90 && p.y < 160) { pw.set(!on); on = pw.get(); if (on) zap(); else thud(); tick(); changed = performance.now(); update(); return true; } return false; },
    draw(ctx, dt, t) {
      const strength = on ? turns * amp : 0;
      // crane
      ctx.fillStyle = '#f2b632'; ctx.fillRect(552, 30, 18, 410); ctx.fillRect(NX - 10, 28, 170, 16);
      ctx.strokeStyle = '#c58c12'; ctx.lineWidth = 2; for (let y = 40; y < 440; y += 26) { ctx.beginPath(); ctx.moveTo(552, y); ctx.lineTo(570, y + 13); ctx.stroke(); }
      ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(NX, 44); ctx.lineTo(NX, 100); ctx.stroke();
      ctx.fillStyle = '#ece6da'; ctx.fillRect(0, 432, W, 18);
      // field round the nail
      if (on) { ctx.strokeStyle = `rgba(42,91,215,${0.12 + strength / 600})`; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = RM ? 0 : (rev ? 1 : -1) * t * 20;
        for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(NX, 175, 26 + k * 26, 70 + k * 18, 0, 0, TAU); ctx.stroke(); } ctx.setLineDash([]); }
      // nail
      const g = ctx.createLinearGradient(NX - 8, 0, NX + 8, 0); g.addColorStop(0, '#9aa2ae'); g.addColorStop(0.5, '#e6e9ee'); g.addColorStop(1, '#7b8390');
      ctx.fillStyle = g; ctx.fillRect(NX - 7, 104, 14, TIP - 112); ctx.beginPath(); ctx.moveTo(NX - 7, TIP - 8); ctx.lineTo(NX, TIP + 4); ctx.lineTo(NX + 7, TIP - 8); ctx.fill();
      ctx.fillRect(NX - 18, 98, 36, 8);
      // coil
      const loops = turns / 5; ctx.lineWidth = 3.5;
      for (let i = 0; i < loops; i++) { const y = 124 + (i + 0.5) * (108 / loops); ctx.strokeStyle = on ? '#e0802f' : COL.copper; ctx.beginPath(); ctx.ellipse(NX, y, 15, 5, 0, 0, Math.PI); ctx.stroke(); }
      text(ctx, `${turns} varv`, NX + 62, 178, 15, COL.ink, 'center', 700);
      // poles
      if (on) { const tipN = !rev; pill(ctx, tipN ? 'N' : 'S', NX + 36, TIP - 14, 15, tipN ? COL.n : COL.s, '#fff'); pill(ctx, tipN ? 'S' : 'N', NX + 36, 118, 15, tipN ? COL.s : COL.n, '#fff'); }
      // wires, switch, battery
      ctx.strokeStyle = '#3a4152'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      polyline(ctx, wire1.slice(0, 2)); ctx.stroke(); polyline(ctx, wire1.slice(2)); ctx.stroke(); polyline(ctx, wire2); ctx.stroke();
      ctx.fillStyle = '#3a4152'; for (const [x, y] of [[240, 124], [300, 124]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
      ctx.lineWidth = 5; ctx.strokeStyle = on ? COL.right : '#3a4152'; ctx.beginPath(); ctx.moveTo(240, 124); ctx.lineTo(300 - (on ? 2 : 14), on ? 124 : 90); ctx.stroke();
      text(ctx, on ? 'PÅ' : 'AV', 270, 150, 14, on ? COL.right : COL.soft, 'center', 800);
      ctx.fillStyle = '#2f3542'; rr(ctx, 110, 308, 120, 44, 10); ctx.fill();
      ctx.fillStyle = rev ? COL.s : COL.n; rr(ctx, rev ? 110 : 170, 308, 60, 44, 10); ctx.fill(); ctx.fillRect(rev ? 150 : 170, 308, 20, 44);
      ctx.fillStyle = '#c9ced8'; ctx.fillRect(rev ? 104 : 230, 320, 6, 20);
      text(ctx, rev ? '+' : '−', 136, 331, 22, '#fff', 'center', 800); text(ctx, rev ? '−' : '+', 204, 331, 22, '#fff', 'center', 800);
      text(ctx, `${amp} A`, 170, 372, 15, COL.ink, 'center', 700);
      // current: dots along the wire, from + to −
      if (on) { flow += dt * 40 * amp * (rev ? -1 : 1); ctx.fillStyle = '#ffcf3a';
        for (let d = 0; d < total; d += 34) { const [x, y] = at(d + flow); ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); } }
      // strength
      pill(ctx, on ? `${turns} varv × ${amp} A = ${strength}` : 'Ingen ström – ingen magnet', 180, 40, 15, on ? '#fff7d6' : '#fff', COL.ink);
      // clips
      let k = 0;
      clips.forEach((c) => {
        if (c.up) { const [sx, sy] = spot(k++); c.x = lerp(c.x, sx, 0.22); c.y = lerp(c.y, sy, 0.22); if (!c.land && Math.hypot(c.x - sx, c.y - sy) < 2) { c.land = true; clink(); } }
        else if (!c.land) { c.vy += 1100 * dt; c.y += c.vy * dt; c.x = lerp(c.x, c.fx, 0.08); if (c.y >= c.fy) { c.y = c.fy; c.land = true; c.vy = 0; } }
        clipShape(ctx, c.x, c.y, c.up ? 1.45 + c.r * 0.2 : c.r);
      });
      pill(ctx, `Lyfter ${lifted()} gem`, 190, 412, 15, '#fff', COL.ink);
      if (check && changed > check.since && performance.now() - changed > 1300) { const c = check; check = null; c.f(lifted()); }
    },
  });

  // the challenge: lift exactly N clips (three of them) and two questions
  const liftTask = (n) => ({
    q: `Lyft <b>exakt ${n} gem</b>. Välj varv och ström och slå på strömmen.`,
    setup() { if (on) { pw.set(false); on = false; update(); } },
    run(api) {
      const watch = () => { check = { since: changed, f: (got) => { if (!on) { watch(); return; }
        if (got === n) api.done(`${turns} varv × ${amp} A lyfter ${n} gem.`);
        else { api.miss(`Du lyfte ${got} gem – det behövs ${got > n ? 'färre' : 'fler'}. Prova ${got > n ? 'färre varv eller mindre ström' : 'fler varv eller mer ström'}.`); watch(); } } }; };
      watch();
    },
  });
  const qs = [
    { q: 'Strömmen är på och spetsen är en <b>N</b>-pol. Du vänder på batteriet. Vad händer?', answers: ['N och S byter plats', 'Magneten blir dubbelt så stark', 'Spiken blir varm', 'Ingenting alls'],
      why: 'Strömmen går åt andra hållet – då byter N och S plats.', setup() { rev = false; pw.set(true); on = true; update(); }, after() { rev = true; zap(); } },
    { q: 'Gemen hänger på spiken. Du stänger av strömmen. Vad händer?', answers: ['Gemen släpper och faller ner', 'Gemen sitter kvar', 'Gemen åker högre upp', 'Spiken byter färg'],
      why: 'Utan ström ingen magnet – precis som skrotkranen som släpper bilen.', setup() { pw.set(true); on = true; update(); }, after() { pw.set(false); on = false; thud(); update(); } },
    { q: 'Hur gör du elektromagneten starkare?', answers: ['Fler varv eller mer ström', 'Färre varv', 'Vänd på batteriet', 'Mindre ström'],
      why: 'Fältet växer med antal varv × ström.' },
  ];
  $('elmagnet-start').onclick = () => {
    const n1 = pick([2, 3, 4]); const n2 = pick([5, 6, 8]); const n3 = pick([9, 10, 12, 15]); const two = shuffle(qs).slice(0, 2);
    challenge('elmagnet', L, [liftTask(n1), two[0], liftTask(n2), two[1], liftTask(n3)], (t) => { check = null; if (!t && on) { pw.set(false); on = false; update(); } });
  };
  explorePhase('elmagnet'); void tS; void aS;
}
