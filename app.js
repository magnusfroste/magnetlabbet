'use strict';
// Magnetlabbet: the stations (s1–s8 files), the final quiz and the start screen. core.js is the engine.

// The revision lives in the two <meta name="skolappar:…"> tags in index.html; the start screen shows it.
const VERSION = document.querySelector('meta[name="skolappar:version"]')?.content || '';
const UPDATED = document.querySelector('meta[name="skolappar:updated"]')?.content || '';

const STATIONS = [S_FASTNAR, S_FALT, S_ELMAGNET, S_MOTOR, S_GENERATOR, S_SUPRA, S_TAG, S_FUSION];

// Lgr22: the central content each station trains (quoted from Skolverket)
const LGR = [
  ['FY.1-3.4.1', 'Hur material kan sorteras efter några egenskaper, till exempel utseende, om de är magnetiska och om de flyter eller sjunker i vatten. Hur materialen kan återvinnas.', [1]],
  ['FY.7-9.1.8', 'Sambandet mellan elektricitet och magnetism samt mellan ström och spänning i elektriska kretsar. Hur kretsarna kan användas i elektrisk utrustning.', [2, 3, 4, 5]],
  ['FY.4-6.1.3', 'Energiformer samt olika typer av energikällor och deras påverkan på miljön.', [5, 8]],
  ['FY.7-9.1.4', 'Energins flöde och oförstörbarhet samt olika energislags kvalitet. Olika typer av energikällor samt deras för- och nackdelar för samhället och miljön.', [5, 8]],
  ['FY.4-6.1.7', 'Krafter och rörelser som kan observeras och mätas i vardagssituationer.', [1, 2, 6, 7]],
  ['FY.7-9.1.9', 'Krafter, rörelser och rörelseförändringar samt hur kunskaper om detta kan användas, till exempel i frågor om trafiksäkerhet.', [2, 6, 7]],
  ['TK.4-6.2.4', 'Tekniska lösningar som utnyttjar elkomponenter och enkel elektronik för att åstadkomma ljud, ljus eller rörelse, till exempel larm och belysning. Begrepp som används i samband med detta.', [3, 4, 5, 7]],
];

// Small pictures for the station buttons (drawn here, nothing to download)
const ICONS = {
  fastnar: '<path d="M12 8v14a12 12 0 0 0 24 0V8" fill="none" stroke="#d8323f" stroke-width="8"/><path d="M24 34a12 12 0 0 0 12-12V8" fill="none" stroke="#2a5bd7" stroke-width="8"/><rect x="8" y="4" width="8" height="6" fill="#c9ced8"/><rect x="32" y="4" width="8" height="6" fill="#c9ced8"/><path d="M18 42h14a3 3 0 0 0 0-6H16" fill="none" stroke="#7b8494" stroke-width="2.5"/>',
  falt: '<rect x="8" y="20" width="16" height="9" rx="2" fill="#2a5bd7"/><rect x="24" y="20" width="16" height="9" rx="2" fill="#d8323f"/><path d="M40 24c10-14-42-14-32 0M40 26c8 18-40 18-32 0" fill="none" stroke="#6b7385" stroke-width="2" stroke-dasharray="3 3"/>',
  elmagnet: '<rect x="20" y="6" width="8" height="36" fill="#a3abb8"/><path d="M14 14h20M14 19h20M14 24h20M14 29h20M14 34h20" stroke="#c7702c" stroke-width="3"/><path d="M38 6l-5 9h5l-5 9" fill="none" stroke="#f2b632" stroke-width="3"/>',
  motor: '<rect x="2" y="12" width="9" height="24" rx="2" fill="#d8323f"/><rect x="37" y="12" width="9" height="24" rx="2" fill="#2a5bd7"/><g transform="rotate(-30 24 24)"><rect x="12" y="20" width="24" height="8" rx="3" fill="#8f98a6"/></g><circle cx="24" cy="24" r="3" fill="#1d2333"/><path d="M14 40a14 14 0 0 0 20 0" fill="none" stroke="#1f8a6f" stroke-width="3"/>',
  generator: '<circle cx="18" cy="26" r="13" fill="none" stroke="#c7702c" stroke-width="5"/><rect x="10" y="23" width="16" height="6" fill="#d8323f"/><circle cx="38" cy="16" r="8" fill="#ffd54a"/><rect x="35" y="24" width="6" height="5" fill="#8f98a6"/>',
  supra: '<rect x="14" y="10" width="20" height="12" rx="2" fill="#2a5bd7"/><rect x="14" y="16" width="20" height="6" fill="#d8323f"/><ellipse cx="24" cy="36" rx="18" ry="5" fill="#2a2d35"/><path d="M24 25v5" stroke="#9fd1ff" stroke-width="2" stroke-dasharray="2 2"/>',
  tag: '<path d="M4 22h28c8 0 12 4 13 10H4z" fill="#fff" stroke="#8f98a6" stroke-width="2"/><rect x="4" y="29" width="40" height="3" fill="#d8323f"/><rect x="8" y="25" width="6" height="3" fill="#9fd1ff"/><rect x="18" y="25" width="6" height="3" fill="#9fd1ff"/><rect x="2" y="38" width="44" height="4" rx="2" fill="#c9ced8"/>',
  fusion: '<circle cx="24" cy="24" r="17" fill="none" stroke="#1c2133" stroke-width="9"/><circle cx="24" cy="24" r="17" fill="none" stroke="#ff5ac8" stroke-width="3"/><path d="M24 2v8M24 38v8M2 24h8M38 24h8" stroke="#5a8cff" stroke-width="4"/>',
  quiz: '<circle cx="24" cy="20" r="13" fill="#ffd54a"/><path d="M24 11l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#fff"/><path d="M17 31l-4 13 6-3 3 5 2-12M31 31l4 13-6-3-3 5-2-12" fill="#d8323f"/>',
};
const icon = (id) => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ICONS[id]}</svg>`;

function buildScreens() {
  const home = $('stations');
  STATIONS.forEach((s, i) => {
    home.insertAdjacentHTML('beforeend', `<button class="station" data-go="${s.id}" type="button">${icon(s.id)}<b><span class="num">${i + 1}</span> ${s.title}</b><small>${s.sub}</small><i id="star-${s.id}"></i></button>`);
    $('quiz').insertAdjacentHTML('beforebegin', `
    <section class="screen lab-screen" id="${s.id}" hidden>
      <h2><span class="num">${i + 1}</span> ${s.title} <span class="count" id="${s.id}-count"></span></h2>
      <div class="lab">
        <div class="stage"><canvas id="${s.id}-cv" role="img" aria-label="${s.label}"></canvas></div>
        <div class="panel">
          <div class="explore" id="${s.id}-explore">
            <p class="intro">${s.intro}</p>
          </div>
          <div class="task" id="${s.id}-task" hidden>
            <p class="question" id="${s.id}-q"></p>
            <div class="choices" id="${s.id}-choices"></div>
            <p class="feedback" id="${s.id}-fb" aria-live="assertive"></p>
            <button class="primary" id="${s.id}-next" type="button" hidden>Nästa uppgift ›</button>
          </div>
          <div class="controls" id="${s.id}-controls">${s.controls}</div>
          <div class="explore-end" id="${s.id}-explore-end">
            <button class="primary go" id="${s.id}-start" type="button">Starta utmaningen ›</button>
            <details class="more"><summary>Mer för åk 7–9</summary><p>${s.more}</p></details>
          </div>
        </div>
      </div>
    </section>`);
  });
  home.insertAdjacentHTML('beforeend', `<button class="station master" data-go="quiz" type="button">${icon('quiz')}<b>Magnetmästare</b><small>quiz från alla stationer</small><i id="star-quiz"></i></button>`);
  $('lgr').innerHTML = LGR.map(([id, what, st]) => `<li><b>${id}</b> ”${what}” <span class="st">Station ${st.join(', ')}.</span></li>`).join('');
  $('version').textContent = $('version-adult').textContent = `Version ${VERSION} · uppdaterad ${UPDATED}`;
}

// The final quiz: [question, the right answer, three wrong ones, the explanation]
const BANK = [
  ['Vilken av de här fastnar på en magnet?', 'Ett gem av stål', 'En läskburk av aluminium', 'En koppartråd', 'En guldring', 'Stål är mest järn – järn fastnar.'],
  ['Vilka metaller fastnar på en magnet?', 'Järn, nickel och kobolt', 'Alla metaller', 'Guld och silver', 'Aluminium och koppar', 'Bara några få metaller är magnetiska.'],
  ['En läskburk är av metall. Fastnar den på en magnet?', 'Nej, aluminium fastnar inte', 'Ja, all metall fastnar', 'Bara om den är tom', 'Bara om den är kall', 'Alla metaller fastnar inte – aluminium gör det inte.'],
  ['Två magneter vänder N mot N. Vad händer?', 'De stöter bort varandra', 'De drar till sig varandra', 'Ingenting', 'De blir en magnet', 'Lika poler stöter bort varandra.'],
  ['Två magneter vänder N mot S. Vad händer?', 'De drar till sig varandra', 'De stöter bort varandra', 'Ingenting', 'De byter färg', 'Olika poler drar till sig varandra.'],
  ['Vart pekar en kompassnåls nordände?', 'Mot norr', 'Mot söder', 'Mot solen', 'Rakt upp', 'Jorden är en magnet – kompassen visar norr.'],
  ['Vad är norrsken?', 'Laddade partiklar från solen som jordens magnetfält styr mot polerna', 'Ljus från månen', 'Blixtar i molnen', 'Solsken på snö', 'Partiklarna får luften att lysa nära polerna.'],
  ['Hur gör du en elektromagnet starkare?', 'Fler varv eller mer ström', 'Färre varv', 'Kortare tråd utan ström', 'Vänd på batteriet', 'Fältet växer med varv × ström.'],
  ['Vad händer med en elektromagnet när strömmen stängs av?', 'Den slutar vara magnet', 'Den blir starkare', 'Den byter N och S', 'Den lyser', 'Utan ström ingen magnet – kranen släpper.'],
  ['Du vänder på batteriet till en elektromagnet. Vad händer?', 'N och S byter plats', 'Den slutar fungera', 'Den blir dubbelt så stark', 'Ingenting', 'Strömmen går åt andra hållet – polerna byter plats.'],
  ['Vad gör kommutatorn i en elmotor?', 'Vänder strömmen varje halvt varv', 'Kyler motorn', 'Gör magneterna starkare', 'Mäter farten', 'Då snurrar motorn av sig själv.'],
  ['Hur får du en elmotor att snurra fortare?', 'Mer ström', 'Mindre ström', 'Ta bort magneterna', 'Vänd den upp och ner', 'Mer ström ger större kraft.'],
  ['Vad gör en generator?', 'Gör om rörelse till el', 'Gör om el till rörelse', 'Skapar energi ur ingenting', 'Sparar el som ett batteri', 'Rörelseenergi omvandlas till elenergi.'],
  ['Vad händer med lampan när du vevar fortare?', 'Den lyser starkare', 'Den slocknar', 'Den lyser lika', 'Den byter färg till blå', 'Snabbare vevning ger mer el.'],
  ['Hur kallt är flytande kväve?', '−196 °C (77 K)', '0 °C', '−18 °C', '−100 °C', 'Kallt nog för att pucken ska bli supraledande.'],
  ['Under vilken temperatur blir YBCO-pucken supraledande?', 'Ungefär −180 °C (93 K)', '0 °C', '−18 °C', '20 °C', 'Då trycker den ut magnetfältet och magneten svävar.'],
  ['Var används supraledande magneter?', 'I magnetkameror (MR) och fusionsreaktorer', 'I kylskåpsmagneter', 'I gem', 'I kompasser', 'De blir mycket starka.'],
  ['Hur fort har Shanghais maglevtåg gått i vanlig trafik?', '431 km/h', '143 km/h', '43 km/h', '4 310 km/h', 'Snabbare än tåg på hjul.'],
  ['Vilket tåg satte världsrekord med 603 km/h år 2015?', 'SCMaglev i Japan', 'Ett ångtåg', 'Ett godståg', 'En spårvagn', 'Ett svävande maglevtåg.'],
  ['Hur varm är plasman i en fusionsreaktor?', 'Cirka 150 miljoner °C', 'Cirka 15 °C', 'Cirka 1 500 °C', 'Cirka 150 °C', 'Ungefär tio gånger varmare än solens kärna.'],
  ['Vad håller plasman borta från väggen i en tokamak?', 'Magnetfält', 'En vägg av is', 'Vatten', 'Luft', 'Laddade partiklar följer magnetfältets linjer.'],
  ['Vad bildas när lätta atomkärnor slås ihop i fusion?', 'Helium', 'Koldioxid', 'Järn', 'Rök', 'Som i solen – utan koldioxid.'],
];

buildScreens();
const G = game({ id: 'magnetlabbet', stations: [...STATIONS, { id: 'quiz', bank: BANK, n: 10 }] });
G.store.get('sound', true) || (SOUND = false);
$('sound').addEventListener('click', () => { SOUND = G.store.get('sound', true); });
