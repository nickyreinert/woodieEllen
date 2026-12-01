# Sounds: Quelle, Lizenz, Größe

Alle Dateien unter `assets/audio/` sind mit der ElevenLabs-API erzeugt (`node tools/sounds/generate.mjs <id>`, Prompts in `tools/sounds/catalog.json` und `assets/audio/manifest.json`). Es gibt keine Fremddateien.

**Lizenz:** Die Nutzungsrechte richten sich nach den Bedingungen des ElevenLabs-Plans, mit dem generiert wurde. Das muss der Projektinhaber gegen den eigenen Plan prüfen (ich kann es von hier nicht). Die alten 8-Bit-Samples in `assets/sounds.js` sind Eigenarbeit des Projekts und dienen als Fallback, zum Beispiel für den Fäll-Sound (`chop`).

**Größe:** 2.4 MB für 46 Dateien. Alle mp3-Dateien werden beim Laden der Seite geholt und decodiert, sobald der Ton aktiv ist.

| id | Datei | Größe | Wo es klingt |
|---|---|---|---|
| `chop` | sfx/chop.mp3 | 20 KB | Chop button (S); also quiet auto-chop each tick and as percussion in the automation song |
| `plant` | sfx/plant.mp3 | 20 KB | Plant button (A), both worlds |
| `sellWood` | sfx/sellWood.mp3 | 17 KB | Sell wood button (D) |
| `sell` | sfx/sell.mp3 | 17 KB | EVERY sale: wood, planks, furniture, wool, yarn, sweaters; also auto sales and mute toggle |
| `saw` | sfx/saw.mp3 | 17 KB | Sawmill cut button (F); percussion in the automation song |
| `hammer` | sfx/hammer.mp3 | 20 KB | Craft furniture button (H); percussion in the automation song |
| `siren` | sfx/siren.mp3 | 48 KB | Robot uprising warning (30 s countdown) |
| `buy` | sfx/buy.mp3 | 17 KB | Buying an upgrade; also the Not-Aus (panic) button |
| `levelUp` | sfx/levelUp.mp3 | 24 KB | Level up / study finished |
| `error` | sfx/error.mp3 | 10 KB | Conveneint, calm but warning sound indicating an invalid action (nothing to sell, storage full, not enough resources) |
| `reset` | sfx/reset.mp3 | 20 KB | Game reset |
| `event` | sfx/event.mp3 | 22 KB | Random disaster (fire, pests, thieves) and sheep-field event |
| `snip` | sfx/snip.mp3 | 12 KB | Shear sheep button |
| `whirr` | sfx/whirr.mp3 | 20 KB | Spin wool into yarn button |
| `knit` | sfx/knit.mp3 | 17 KB | Knit sweater button |
| `bleat` | sfx/bleat.mp3 | 20 KB | Field event; hungry sheep in the automation song |
| `ui_click` | sfx/ui_click.mp3 | 9 KB | Tab / world switch, toggles (music, autos) |
| `ui_unlock` | sfx/ui_unlock.mp3 | 20 KB | A locked button/feature becomes available (gate) |
| `tree_grown` | sfx/tree_grown.mp3 | 20 KB | Sapling matures into a tree |
| `tree_fall` | sfx/tree_fall.mp3 | 32 KB | Tree felled by automation (alternative to chop) |
| `fire` | sfx/fire.mp3 | 40 KB | Event: fire in the wood storage |
| `pests` | sfx/pests.mp3 | 32 KB | Event: vermin eating the wood |
| `thieves` | sfx/thieves.mp3 | 32 KB | Event: thieves steal coins |
| `shield_block` | sfx/shield_block.mp3 | 14 KB | Event hit absorbed by a protection badge |
| `robot_rampage` | sfx/robot_rampage.mp3 | 32 KB | Robot uprising damage actually happens |
| `robot_stop` | sfx/robot_stop.mp3 | 29 KB | Not-Aus pressed in time |
| `world_switch` | sfx/world_switch.mp3 | 17 KB | Switching between forest and field |
| `sheep_happy` | sfx/sheep_happy.mp3 | 24 KB | Sheep herd grows / well fed |
| `day_new` | sfx/day_new.mp3 | 24 KB | New day (every 60 s) |
| `amb_forest` | ambience/amb_forest.mp3 | 470 KB | Forest world background, looped, under the music |
| `amb_field` | ambience/amb_field.mp3 | 470 KB | Field world background, looped, under the music |
| `amb_bees` | ambience/amb_bees.mp3 | 470 KB | Bee world background, looped |
| `sow_flowers` | sfx/sow_flowers.mp3 | 20 KB | Sowing flowers (bee world, A) |
| `nectar_collect` | sfx/nectar_collect.mp3 | 20 KB | Collecting nectar (bee world, S) |
| `centrifuge` | sfx/centrifuge.mp3 | 24 KB | Spinning honey (bee world, F) |
| `honey_sell` | sfx/honey_sell.mp3 | 17 KB | Selling honey (bee world, G) |
| `jar_fill` | sfx/jar_fill.mp3 | 20 KB | Filling jars (bee world, H) |
| `bear_attack` | sfx/bear_attack.mp3 | 32 KB | Event: bear raids the hives |
| `wasp_takeover` | sfx/wasp_takeover.mp3 | 32 KB | Event: hostile wasp takeover |
| `varroa` | sfx/varroa.mp3 | 24 KB | Event: varroa mite |
| `study_apidologie` | sfx/study_apidologie.mp3 | 32 KB | Study finished: opens the bee world |
| `queen_coup` | sfx/queen_coup.mp3 | 48 KB | Bee world: queen's coup (30 s warning) |
| `strike_chant` | sfx/strike_chant.mp3 | 40 KB | Event: swarm strike |
| `meeting` | sfx/meeting.mp3 | 20 KB | Corp: calling a meeting |
| `stamp` | sfx/stamp.mp3 | 17 KB | Corp: synergies cashed in |
| `corp_found` | sfx/corp_found.mp3 | 40 KB | Corp: company founded |
