# Playtest simulator

Plays the game in headless Chromium with a human-like click model on a virtual clock (Playwright clock), so an hour of play takes about 3 minutes.

    node tools/playtest/sim.js --minutes 60 --profile focused --seed 1 --out report.json

Options: `--minutes`, `--profile focused|casual|idle`, `--seed`, `--out`, `--cheat "coins:5000,wood:500"`.

Human model: alternates active and away phases; while active clicks at 3 to 5 clicks/s with jitter, reacts to affordable upgrades after a delay, works toward the cheapest goal it can see a way to reach, and only clicks actions that would do something. It reads game state through the game's own globals (`state`, `upgrades`, `canBuy`, ...), so these names must stay.

Report fields: `pageErrors`, `totals`, `firstPurchaseOfEach`, `longestGapsBetweenPurchases`, `humanStalls` (20 s or longer with nothing to do), `snapshots` (every 30 s), `purchases`.

The sub agent that interprets the reports is defined in `.claude/agents/game-balance-tester.md`.
