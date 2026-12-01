# woodieEllen

Lumberjack — Forest Idle. Static site, no build step. Based on cr34te-history `v000136` (source commit 499279c5ba98e1ccbd7469fc60730591da142180).

Local preview: `python3 -m http.server 8000` in the repo root.

## Aufbau
- Vier Welten: Wald (`script.js`), Feld (`assets/field.js`), Imkerei (`assets/bees.js`), Konzern (`assets/corp.js`).
- Gebäude und Szenen als SVG: `assets/houses.js`. Sounds: `assets/audio/`, Katalog und Generator in `tools/sounds/`, Liste in `docs/sounds.md`.
- Design-Texte: `docs/design-bienen.md`, `docs/design-konzern.md`.
- Test: `iddqd` tippen öffnet die Testleiste ("ALLES MAX" setzt jedes Upgrade auf Maximum). Playtest-Simulator: `tools/playtest/`.
