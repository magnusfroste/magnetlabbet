# Magnetlabbet

En skolapp om magnetism för åk 4–9: från vad som fastnar på en magnet till elmotorn, svävande
supraledare, maglevtåg och den magnetiska buren i en fusionsreaktor. Åtta stationer – var och en ett
experiment på en duk och sedan en kort utmaning med 5–6 uppgifter och ett resultat – och ett avslutande
quiz, Magnetmästare. Ren HTML, CSS och JavaScript utan byggsteg, byggd på Skolappars startmall med
stationer.

## Stationerna
1. **Vad fastnar?** Dra saker till en hästskomagnet; sortera sedan i korgarna Fastnar / Fastnar inte.
   Järn, stål, nickel och kobolt fastnar; aluminium, koppar, guld, silver, plast, trä och glas gör det inte.
2. **Osynliga linjer.** Två stavmagneter att flytta och vrida; kompassnålar och flödande fältlinjer visar
   fältet. N–S drar, lika poler stöter bort. Jorden som magnet och norrskenet.
3. **Elektromagneten.** Spole runt en spik på en kran, batteri och strömbrytare. Varv × ström avgör hur
   många gem som lyfts; vänd batteriet – N och S byter plats; strömmen av – den släpper.
4. **Elmotorn.** Vänd strömmen i rätt ögonblick för att hålla spolen snurrande, slå sedan på kommutatorn;
   mer ström – högre fart.
5. **Generatorn.** Veva en magnet i en spole: lampan lyser, snabbare är starkare, sluta är mörkt.
   Byt lampan mot ett batteri – samma maskin blir en motor.
6. **Supraledaren.** YBCO-puck och flytande kväve (−196 °C, 77 K). Under ungefär −180 °C (93 K) trycks
   fältet ut och magneten svävar och låses där den släpps.
7. **Snabbtåget.** Hjul på räls mot maglev: Shanghai 431 km/h i trafik, SCMaglev 603 km/h (2015).
   Slå på spårets magneter i rätt ordning för att flytta tåget.
8. **Fusion.** En tokamak ovanifrån: plasman (cirka 150 miljoner °C, ungefär tio gånger solens kärna)
   hålls av magnetfält. Stäng av fältet – plasman svalnar mot väggen. Håll plasman i mitten i 8 sekunder.

## Läroplanen (Lgr22)
| Punkt | Stationer |
|---|---|
| FY.1-3.4.1 – material som sorteras efter egenskaper, till exempel om de är magnetiska | 1 |
| FY.7-9.1.8 – sambandet mellan elektricitet och magnetism, kretsar i elektrisk utrustning (kärnan) | 2, 3, 4, 5 |
| FY.4-6.1.3 / FY.7-9.1.4 – energiformer och energikällor | 5, 8 |
| FY.4-6.1.7 / FY.7-9.1.9 – krafter och rörelse | 1, 2, 6, 7 |
| TK.4-6.2.4 – tekniska lösningar med elkomponenter som ger rörelse | 3, 4, 5, 7 |

Startskärmens ruta "För dig som är vuxen" citerar varje punkt ordagrant.

## Filerna
- `core.js` – startmallens motor (stationer, stjärnor, ljud, quiz, resultat). Oförändrad.
- `lab.js` – det stationerna delar: duken (skalar en fast rityta och gör pekarhändelser till dess
  koordinater), utmaningsomgången, knappar, syntetiska ljud och ritverktyg.
- `s1-fastnar.js` … `s8-fusion.js` – en fil per station: text, experiment och uppgifter.
- `app.js` – stationslistan, Lgr22, quizets frågebank och startskärmen.
- `index.html`, `style.css`, `icon.svg`, `manifest.webmanifest`.

## Version
Appens version står på ett ställe: `<meta name="skolappar:version">` och `<meta name="skolappar:updated">`
i `index.html`. `app.js` läser dem och visar "Version N · uppdaterad ÅÅÅÅ-MM-DD" längst ner på startskärmen.
**Höj numret och datumet vid varje ändring som går live.**

## Guiden
Kottens hörn uppe till vänster (80 × 80 px) är tomt på alla skärmar; ljud bara efter ett tryck och en
ljudknapp; ingen talsyntes; rätt/fel visas med text och ✔/✘, inte bara färg; inga externa anrop utom
`kotten.js`. Kodsnutten får `round_start`, `level` (stationens nummer, quizet 9), `hint`, `round_done`
(procent) och `sound_off`.
