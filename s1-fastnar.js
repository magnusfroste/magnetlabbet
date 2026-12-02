'use strict';
// Station 1 – Vad fastnar? Drag everyday things to a horseshoe magnet; then sort them into two baskets.
// Iron, steel, nickel and cobalt stick; aluminium, copper, gold, silver, plastic, wood and glass do not.

const THINGS = [
  { k: 'spik', name: 'Spik', the: 'spiken', stuff: 'järn', mag: true, why: 'Spiken är av järn. Järn fastnar på en magnet.' },
  { k: 'gem', name: 'Gem', the: 'gemet', stuff: 'stål', mag: true, why: 'Gemet är av stål. Stål är mest järn – det fastnar.' },
  { k: 'sax', name: 'Sax', the: 'saxen', stuff: 'stålblad', mag: true, why: 'Saxens blad är av stål. Bladen fastnar och drar med sig handtaget.' },
  { k: 'nickel', name: 'Nickelbit', the: 'nickelbiten', stuff: 'nickel', mag: true, why: 'Nickel är en av få metaller som fastnar.' },
  { k: 'kobolt', name: 'Koboltbit', the: 'koboltbiten', stuff: 'kobolt', mag: true, why: 'Kobolt fastnar – precis som järn och nickel.' },
  { k: 'burk', name: 'Läskburk', the: 'läskburken', stuff: 'aluminium', mag: false, why: 'Burken är av aluminium. Det är en metall – men den fastnar inte!' },
  { k: 'folie', name: 'Folie', the: 'folien', stuff: 'aluminium', mag: false, why: 'Aluminiumfolie fastnar inte. Alla metaller är inte magnetiska.' },
  { k: 'koppar', name: 'Koppartråd', the: 'koppartråden', stuff: 'koppar', mag: false, why: 'Koppar är en metall, men den fastnar inte.' },
  { k: 'guld', name: 'Guldring', the: 'guldringen', stuff: 'guld', mag: false, why: 'Guld är en metall som inte fastnar.' },
  { k: 'silver', name: 'Silverkedja', the: 'silverkedjan', stuff: 'silver', mag: false, why: 'Silver fastnar inte heller.' },
  { k: 'linjal', name: 'Linjal', the: 'linjalen', stuff: 'plast', mag: false, why: 'Plast är inte magnetiskt.' },
  { k: 'kloss', name: 'Kloss', the: 'klossen', stuff: 'trä', mag: false, why: 'Trä fastnar inte på en magnet.' },
  { k: 'kula', name: 'Glaskula', the: 'glaskulan', stuff: 'glas', mag: false, why: 'Glas fastnar inte.' },
];

function drawThing(ctx, k, x, y, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const metal = (c1, c2) => { const g = ctx.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; };
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5;
  switch (k) {
    case 'spik': ctx.rotate(-0.5); ctx.fillStyle = metal('#c9ced6', '#6f7784'); ctx.fillRect(-20, -3, 40, 6); ctx.strokeRect(-20, -3, 40, 6);
      ctx.beginPath(); ctx.moveTo(20, -3); ctx.lineTo(29, 0); ctx.lineTo(20, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-25, -9, 6, 18); ctx.strokeRect(-25, -9, 6, 18); break;
    case 'gem': ctx.rotate(-0.35); ctx.lineWidth = 3.5; ctx.strokeStyle = '#7b8494';
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(16, -4); ctx.arc(16, 2, 6, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-18, 8); ctx.arc(-18, -1, 9, Math.PI / 2, Math.PI * 1.5); ctx.lineTo(20, -10); ctx.arc(20, 0, 10, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-8, 10); ctx.stroke(); break;
    case 'sax': ctx.rotate(-0.4); ctx.fillStyle = metal('#dfe3ea', '#7c8594');
      for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * 0.22); ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(28, s * 1); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 5; ctx.strokeStyle = '#e0544b'; ctx.beginPath(); ctx.arc(-14, s * 6, 7, 0, TAU); ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.restore(); }
      ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, TAU); ctx.fill(); break;
    case 'nickel': case 'kobolt': ctx.fillStyle = k === 'nickel' ? metal('#efeadb', '#9a947f') : metal('#c4cbe3', '#5d6a90');
      ctx.beginPath(); [[-16, -6], [-6, -16], [12, -13], [18, 2], [8, 15], [-12, 12]].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(6, -9); ctx.stroke(); break;
    case 'burk': ctx.fillStyle = metal('#eef1f5', '#9aa3b0'); ctx.fillRect(-14, -21, 28, 42); ctx.strokeRect(-14, -21, 28, 42);
      ctx.fillStyle = '#2f9e8f'; ctx.fillRect(-14, -8, 28, 16); ctx.fillStyle = '#fff'; ctx.fillRect(-9, -2, 18, 4);
      ctx.fillStyle = '#c8cdd6'; ctx.beginPath(); ctx.ellipse(0, -21, 14, 4, 0, 0, TAU); ctx.fill(); ctx.stroke(); break;
    case 'folie': ctx.fillStyle = metal('#ffffff', '#a7afbb'); ctx.beginPath();
      [[-18, -4], [-12, -16], [2, -19], [15, -11], [19, 3], [10, 16], [-6, 18], [-17, 9]].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,100,115,.45)'; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(0, 2); ctx.lineTo(10, -8); ctx.moveTo(-4, 10); ctx.lineTo(4, 4); ctx.stroke(); break;
    case 'koppar': ctx.strokeStyle = COL.copper; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-14 + i * 7, 0, 5, 15, 0.25, 0, TAU); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(14, 4); ctx.lineTo(26, 14); ctx.stroke(); break;
    case 'guld': ctx.lineWidth = 7; ctx.strokeStyle = '#d9a91f'; ctx.beginPath(); ctx.ellipse(0, 4, 15, 13, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff3b8'; ctx.beginPath(); ctx.ellipse(0, 4, 15, 13, 0, 3.6, 4.6); ctx.stroke();
      ctx.fillStyle = '#7fd3f0'; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(7, -11); ctx.lineTo(0, -5); ctx.lineTo(-7, -11); ctx.closePath(); ctx.fill(); break;
    case 'silver': ctx.lineWidth = 3; ctx.strokeStyle = '#b9c0cc';
      for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.55; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 17, Math.sin(a) * 12 + 6, 5, 3, a + Math.PI / 2, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = '#dfe4ec'; ctx.beginPath(); ctx.arc(0, 18, 5, 0, TAU); ctx.fill(); ctx.stroke(); break;
    case 'linjal': ctx.rotate(-0.25); ctx.fillStyle = 'rgba(64,190,150,.85)'; ctx.fillRect(-27, -8, 54, 16); ctx.strokeRect(-27, -8, 54, 16);
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); for (let i = -22; i <= 22; i += 5) { ctx.moveTo(i, -8); ctx.lineTo(i, i % 10 === 3 || i % 10 === -7 ? 0 : -3); } ctx.stroke(); break;
    case 'kloss': ctx.fillStyle = '#d9a066'; ctx.fillRect(-17, -17, 34, 34); ctx.strokeRect(-17, -17, 34, 34);
      ctx.strokeStyle = 'rgba(120,70,30,.45)'; ctx.beginPath(); ctx.moveTo(-17, -6); ctx.bezierCurveTo(-5, -10, 5, -2, 17, -6); ctx.moveTo(-17, 6); ctx.bezierCurveTo(-5, 2, 5, 10, 17, 6); ctx.stroke(); break;
    case 'kula': { const g = ctx.createRadialGradient(-6, -6, 2, 0, 0, 17); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, 'rgba(120,190,240,.85)'); g.addColorStop(1, 'rgba(40,110,190,.9)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); ctx.stroke(); break; }
  }
  ctx.restore();
}

function horseshoe(ctx, cx, top, active) {
  const r = 70; const th = 44; const leg = 150; ctx.save(); ctx.lineWidth = th; ctx.lineCap = 'butt';
  if (active) { ctx.shadowColor = 'rgba(255,213,74,.7)'; ctx.shadowBlur = 16; }
  ctx.strokeStyle = COL.n; ctx.beginPath(); ctx.moveTo(cx - r, leg); ctx.lineTo(cx - r, top + r); ctx.arc(cx, top + r, r, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.strokeStyle = COL.s; ctx.beginPath(); ctx.arc(cx, top + r, r, Math.PI * 1.5, 0); ctx.lineTo(cx + r, leg); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#c9ced8'; ctx.fillRect(cx - r - th / 2, leg, th, 18); ctx.fillRect(cx + r - th / 2, leg, th, 18);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(cx - r - th / 2, leg, th, 5); ctx.fillRect(cx + r - th / 2, leg, th, 5);
  text(ctx, 'N', cx - r, leg - 26, 22, '#fff', 'center', 800); text(ctx, 'S', cx + r, leg - 26, 22, '#fff', 'center', 800);
  ctx.restore();
}

const S_FASTNAR = {
  id: 'fastnar', title: 'Vad fastnar?', sub: 'dra saker till magneten', max: 6,
  label: 'En hästskomagnet och saker att dra till den: spik, gem, sax, nickel, kobolt, läskburk, folie, koppartråd, guldring, silverkedja, linjal, träkloss och glaskula.',
  intro: '<b>Utforska:</b> Dra en sak till magneten. Fastnar den? Prova alla – vissa metaller överraskar!',
  controls: '<button class="secondary" type="button" id="fastnar-reset">Lägg tillbaka allt</button>',
  more: 'Järn, nickel och kobolt är <b>ferromagnetiska</b>. Stål är mest järn. De flesta andra ämnen – också metaller som aluminium, koppar, guld och silver – fastnar inte på en vanlig magnet.',
  start: startFastnar,
};

function startFastnar() {
  const L = life(); const W = 600; const H = 450; const MX = 300; const MY = 185;
  const POLES = [[230, 196], [370, 196], [300, 206], [230, 246], [370, 246]];
  const BASKETS = [{ x: 24, y: 300, w: 220, h: 136, mag: true, label: 'Fastnar' }, { x: 356, y: 300, w: 220, h: 136, mag: false, label: 'Fastnar inte' }];
  let mode = 'explore'; let items = []; let held = null; let off = { x: 0, y: 0 }; let say = null; let task = null;
  const shelf = () => THINGS.map((t, i) => { const row = i < 7 ? 0 : 1; const col = row ? i - 7 : i; const n = row ? 6 : 7;
    const x = (W / n) * (col + 0.5); const y = row ? 396 : 316; return { ...t, x, y, hx: x, hy: y, state: 'home', vy: 0, slot: -1 }; });
  const reset = () => { items = shelf(); say = null; mode = 'explore'; task = null; };
  reset();
  $('fastnar-reset').onclick = () => { tick(); reset(); };
  const usedSlots = () => new Set(items.filter((i) => i.state === 'stuck' || i.state === 'fly').map((i) => i.slot));
  const freeSlot = () => { const u = usedSlots(); for (let k = 0; k < POLES.length; k++) if (!u.has(k)) return k; return 0; };
  const stick = (it) => { it.slot = freeSlot(); it.state = 'fly'; };
  const tell = (s, ok) => { say = { s, ok, t: 2.8 }; };

  stage($('fastnar-cv'), W, H, {
    down(p) {
      const cand = items.filter((i) => (mode === 'explore' ? i.state !== 'fall' : i.state === 'home' && i === task?.it))
        .filter((i) => Math.hypot(i.x - p.x, i.y - p.y) < 36).pop();
      if (!cand) return false;
      held = cand; held.state = 'drag'; held.slot = -1; off = { x: held.x - p.x, y: held.y - p.y }; items = items.filter((i) => i !== held).concat(held);
      G.audio(); return true;
    },
    move(p) {
      if (!held || held.state !== 'drag') return;
      let x = p.x + off.x; let y = p.y + off.y;
      if (mode === 'explore' && held.mag) {
        const d = Math.hypot(MX - x, MY - y);
        if (d < 150) { const pull = (1 - d / 150) * 0.55; x = lerp(x, MX, pull); y = lerp(y, MY, pull); }
        if (Math.hypot(MX - x, MY - y) < 52) { held.x = x; held.y = y; stick(held); clink(); tell(`Fastnar! ${held.why}`, true); held = null; return; }
      }
      held.x = clamp(x, 20, W - 20); held.y = clamp(y, 20, H - 20);
    },
    up() {
      if (!held) return; const it = held; held = null; if (it.state !== 'drag') return;
      if (mode === 'explore') {
        if (Math.hypot(MX - it.x, MY - it.y) < 95) { it.state = 'fall'; it.vy = 0; thud(); tell(`Fastnar inte. ${it.why}`, false); }
        else it.state = 'back';
        return;
      }
      const b = BASKETS.find((k) => it.x > k.x && it.x < k.x + k.w && it.y > k.y - 20 && it.y < k.y + k.h);
      if (!b) { it.state = 'back'; return; }
      if (b.mag === it.mag) {
        if (it.mag) { stick(it); clink(); } else { it.state = 'basket'; it.hx = b.x + b.w / 2 + rnd(-50, 50); it.hy = b.y + b.h - 34; thud(); }
        task.done(it.why);
      } else { it.state = 'back'; task.miss(`Nästan! Tänk efter: är ${it.the} av järn, stål, nickel eller kobolt? Prova den andra korgen.`); }
    },
    draw(ctx, dt, t) {
      // table
      ctx.fillStyle = '#f1ebe0'; rr(ctx, 6, 282, W - 12, H - 288, 18); ctx.fill();
      if (mode === 'challenge') {
        for (const b of BASKETS) {
          ctx.fillStyle = b.mag ? '#fbe3e5' : '#e3ebfb'; rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
          ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.strokeStyle = b.mag ? COL.n : COL.s; rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.stroke(); ctx.setLineDash([]);
          text(ctx, (b.mag ? '✔ ' : '✘ ') + b.label, b.x + b.w / 2, b.y + 24, 19, b.mag ? '#a3202b' : '#1f3f9c', 'center', 800);
        }
      }
      const near = held && held.mag && mode === 'explore' && Math.hypot(MX - held.x, MY - held.y) < 150;
      if (near || items.some((i) => i.state === 'stuck')) {
        ctx.strokeStyle = 'rgba(42,91,215,.25)'; ctx.lineWidth = 2;
        for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(MX, 168, 70, 14 + k * 14, 0, 0, Math.PI); ctx.stroke(); }
      }
      horseshoe(ctx, MX, 18, near);
      for (const it of items) {
        if (it.state === 'back') { it.x = lerp(it.x, it.hx, 0.2); it.y = lerp(it.y, it.hy, 0.2); if (Math.hypot(it.x - it.hx, it.y - it.hy) < 1) it.state = 'home'; }
        if (it.state === 'basket') { it.x = lerp(it.x, it.hx, 0.18); it.y = lerp(it.y, it.hy, 0.18); }
        if (it.state === 'fly') { const [px, py] = POLES[it.slot]; it.x = lerp(it.x, px, 0.3); it.y = lerp(it.y, py, 0.3); if (Math.hypot(it.x - px, it.y - py) < 1) it.state = 'stuck'; }
        if (it.state === 'fall') { it.vy += 900 * dt; it.y += it.vy * dt; if (it.y > 300) { it.state = 'back'; } }
        const wob = it.state === 'stuck' && !RM ? Math.sin(t * 3 + it.slot) * 0.04 : 0;
        ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(wob);
        if (it.state === 'drag') { ctx.shadowColor = '#0003'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; }
        const big = mode === 'challenge' && it === task?.it ? 1.5 : 1;
        drawThing(ctx, it.k, 0, 0, big); ctx.restore();
        const showLabel = mode === 'explore' ? it.state !== 'stuck' && it.state !== 'fly' : it === task?.it;
        if (showLabel) text(ctx, it.name, it.x, it.y + 26 * big + 4, 14, COL.ink, 'center', 700);
      }
      if (say) {
        say.t -= dt; const a = clamp(say.t, 0, 1); ctx.globalAlpha = a;
        pill(ctx, say.ok ? '✔ Fastnar!' : '✘ Fastnar inte', MX, 270, 16, say.ok ? '#d8f2e8' : '#f8ddd2', say.ok ? '#155e4c' : '#8a3315');
        ctx.globalAlpha = 1; if (say.t <= 0) say = null;
      }
    },
  });

  // the challenge: six things, three that stick and three that do not, one of them aluminium
  $('fastnar-start').onclick = () => {
    mode = 'challenge'; say = null;
    const mags = shuffle(THINGS.filter((t) => t.mag)).slice(0, 3);
    const alu = pick(THINGS.filter((t) => t.stuff === 'aluminium'));
    const rest = shuffle(THINGS.filter((t) => !t.mag && t !== alu)).slice(0, 2);
    const six = shuffle([...mags, alu, ...rest]);
    items = [];
    challenge('fastnar', L, six.map((th) => ({
      q: `Dra <b>${th.the}</b> (${th.stuff}) till rätt korg. Fastnar den på magneten?`,
      why: th.why,
      run(api) {
        items = items.filter((i) => i.state === 'stuck' || i.state === 'fly' || i.state === 'basket');
        const it = { ...th, x: 300, y: 350, hx: 300, hy: 350, state: 'home', vy: 0, slot: -1 }; items.push(it);
        task = { it, done: api.done, miss: api.miss };
      },
    })), (t) => { $('fastnar-controls').hidden = !!t; if (!t) { task = null; items = items.filter((i) => i.state !== 'home'); } });
  };
  explorePhase('fastnar'); $('fastnar-controls').hidden = false;
}
