# Welt 3: Das Honig-Imperium 🐝

Status: Entwurf, nichts gebaut. Zahlen sind Startwerte und müssen mit `tools/playtest/sim.js` (Agent `game-balance-tester`) eingestellt werden.

Ton: ironisch übertrieben. Aus einer Imkerei wird ein Konzern, der Bienen "Mitarbeiter" nennt, nichts bezahlt und trotzdem Mitarbeiter des Monats kürt.

## 1. Freischaltung
- Neues Upgrade im Feld: **Studium: Apidologie** (analog zu "Agrarwissenschaft"). Sichtbar ab Feld-Level 30, kostet etwa 2,5 Mio Münzen, dauert 20 Minuten (läuft offline weiter).
- Danach erscheint der dritte Tab **🐝 Imkerei**. Header- und Seitenaufbau wie Wald und Feld (Münzen rechts, davor die Rohstoffe von links nach rechts in Produktionsreihenfolge).
- Welt 3 zählt zum Gesamtfortschritt (Fußzeile) und hat ein eigenes Level (Käufe / 3, wie beim Feld mit Faktor 1,25).

## 2. Produktionskette
Blüten → Nektar → Honig → Gläser. Nebenprodukt Wachs für Kerzen (später).

| Taste | Aktion | Wirkung | Automatik durch |
|---|---|---|---|
| A | 🌼 Blumen säen | füllt die Blumenwiese (wie Gras im Feld) | Gärtner |
| S | 🐝 Nektar sammeln | Bienen fliegen aus, Nektar je nach Wiese und Völkern | Imker |
| D | Nektar verkaufen | billiger Rohverkauf an die "Süßwaren-Industrie" | Nektar-Händler |
| F | 🍯 Honig schleudern | Nektar → Honig | Schleuder-Team |
| G | Honig verkaufen | | Honig-Händler (Honigbörse) |
| H | 🫙 Gläser abfüllen | Honig → Premium-Gläser | Abfüll-Team |
| J | Gläser verkaufen | höchster Preis | Honig-Händler |

Jede Aktion hat rechts oben ihre Auto-Checkbox, sichtbar erst nach dem passenden Upgrade. Am Anfang macht man alles selbst.

Header (links nach rechts): Völker, Nektar, Honig, Gläser, Münzen. Karten erscheinen erst, wenn es sie gibt.

## 3. Crew-Leiste (oben, fixiert)
Völker (Bienenstöcke), Imker, Schleuderei, Abfüllerei, Bilanz. Nur sichtbare Dinge, die Leiste wächst mit.

## 4. Upgrades (alle mit Maximum, Anzeige "(n/20)", Gruppen mit Überschrift)
Regel wie im Rest des Spiels: kein endloses Hochzählen, Maximum etwa 12 bis 20, bei steilen Preisen weniger.

**🌼 Wiese & Völker**
- Bienenvolk kaufen (max 20): +1 Volk
- Blumenwiese erweitern (20)
- Gärtner einstellen (20)
- **Bienenrasse-Leiter** (wie Schafrassen): Carnica, Buckfast, Italienerin, Kaukasierin, Hochleistungsbiene "Marke Fleißig", Cyber-Biene, Mondbiene. Jede Stufe mehr Nektar pro Volk (×1,25 bis ×6).
- **Blütenmischung-Leiter** (wie Saatgut): Löwenzahn, Klee, Raps, Linde, Akazie, Lavendel, Orchideen-Luxusmischung.

**🍯 Schleuderei**
- Imker einstellen (20)
- **Schleuder-Leiter** (wie die Axt, 20 Stufen): Löffel, Kelle, Handkurbel, Tangentialschleuder, Radialschleuder, Dampfschleuder, Elektro, Turbo, Hyper, Quanten, ... bis "Singularitäts-Schleuder".
- Schleuder-Team einstellen (16)

**🫙 Abfüllerei**
- Abfüll-Team einstellen (14)
- Etikettiermaschine (3 Stufen): "Bio", "Fair", "Fair-Bio-Premium-Plus" (Siegel gekauft)
- **Honig-Sorten-Leiter** (der eigentliche Preis-Hebel): Wiesenhonig, Akazie, Linde, Waldhonig, Manuka, Goldhonig, Mondhonig. Je Stufe höherer Verkaufspreis.

**🏪 Handel**
- Honig-Händler (16)
- Honigbörse (Preise schwanken jede Minute, wie Marktstand)
- Marketing-Abteilung: "Bienen-Influencer", "Honig-Testimonial", "Ehemaliger Bär als Markenbotschafter"

**🛡️ Schutz** (je einmal)
- Bärenzaun (Bär), Räucherpfeife (Varroa/Schwarm), Wespenfalle (Wespen), PR-Abteilung (Skandal), Anti-Gewerkschafts-Berater (Streik)

**🤖 Technik**
- Schwarm-KI (max 6, wie KI-Roboter): "Schwarmintelligenz, jetzt mit echter Intelligenz"
- Drohnen-Praktikanten: unbezahlte Drohnen, zählen +x % auf alles. Ironie: "Übernahme-Chance 0 %, Übernahme-Hoffnung 100 %."

## 5. Gebäude im Bild (SVG, 6 Stufen nach Welt-Level 1, 6, 12, 22, 34, 42)
Wildbienen-Kiste, Bienenstock-Reihe, Imkerei-Häuschen, Honig-Manufaktur, Honig-Konzern (Wabenfassade, Schornstein dampft Honig), **Bienen-Hochhaus** mit goldenem Penthouse "Königin" (Krone auf dem Dach).
Szene: Blumenwiese als Hintergrund, Bienen als kleine fliegende Punkte (einzeln, nicht alle im Takt), Figuren mit Schildern (Imker ×N, Völker ×N).

## 6. Events (wie Wald und Feld, abgeschwächt durch Schutz-Abzeichen)
- 🐻 Bär: frisst Honig
- 🐝⚔️ Wespen-Übernahme (feindlich): klaut Völker und Honig
- 🦠 Varroa-Milbe: Nektar-Ertrag sinkt
- ✊ Schwarm-Streik: Bienen verweigern die Arbeit für eine Weile ("Forderung: Blumen, nicht Blumen-Marketing")
- 📰 Honig-Skandal: gepanschter Honig, Münzverlust
- Großes Event wie der Roboter-Aufstand: **Königinnen-Putsch** mit Not-Aus-Knopf ("Abfindung anbieten").

## 7. Sounds (neue Einträge für `tools/sounds/catalog.json`)
`amb_imkerei` (Summen, Wiese, Loop), `sow_flowers`, `nectar_collect` (Flügelschwirren), `centrifuge`, `honey_pour`, `jar_fill` (Glas, Deckel), `honey_sell` (Kasse + Summen), `bear_attack`, `wasp_takeover`, `varroa`, `strike_chant` (Sprechchor-ähnliches Summen), `queen_coup`, `study_apidologie` (kurzes Büro-Jingle). Das Automations-Lied bekommt eine Bienen-Stimme (summende Töne, Honig-Bass).

## 8. Übergang zur Konzernebene (Issue #1)
Sobald alle drei Welten Level 30 haben, kommt die **Konzernzentrale** (eigene Seite). Erste Stufe: Sekretärin ("Frau Honigmann"), danach Assistenz, Abteilungsleiter je Welt, schließlich steuert der Konzern alle drei Welten über Regler. Eigener Design-Text folgt.

## 9. Offene Fragen
1. Soll Welt 3 eigene Schutz-Abzeichen im Kopf haben oder die Abzeichen der anderen Welten mitnutzen?
2. Honigbörse: nur schwankende Preise oder echte Kurve im Bild?
3. Wachs und Kerzen als vierte Produktstufe schon in Welt 3 oder erst später?
4. Wie lang soll Welt 3 etwa dauern (Stunden)? Davon hängen Preise und die Zahl der Stufen ab.
