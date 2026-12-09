# Playtest simulator

Plays all four worlds (forest, field, bees, corp) in headless Chromium with a human-like click model on a virtual clock (Playwright clock), so an hour of play takes about 3 minutes.

    node tools/playtest/sim.js --minutes 60 --profile focused --seed 1 --out report.json

Options: `--minutes`, `--profile focused|casual|idle|strategic`, `--seed`, `--out`, `--cheat "coins:5000,wood:500"`.

Human model: alternates active and away phases; while active clicks at 3 to 5 clicks/s with jitter, reacts to affordable upgrades after a delay, works toward the cheapest goal it can see a way to reach, and only clicks actions that would do something. It reads game state through the game's own globals (`state`, `upgrades`, `canBuy`, ...), so these names must stay.

Profile `strategic`: clicks like `focused`, but every 10 s it runs the game on a copy of the state for 40 ticks with and without each visible upgrade (same random numbers for both) and works toward the one with the lowest time to afford + payback. Upgrades without measurable income (protection, new worlds, studies) are bought on the side once they cost at most a quarter of the coins. When an upgrade paid in wood, planks, yarn or honey never becomes affordable because automation uses those up, it presses the card's 🐷 Sparen (and releases it when the plan changes); the income held back while saving is not counted. About 8 times slower than `focused`.

Report fields: `pageErrors`, `totals`, `firstPurchaseOfEach`, `longestGapsBetweenPurchases`, `humanStalls` (20 s or longer with nothing to do), `snapshots` (every 30 s), `purchases`.

Production chains (`flow.js`): every upgrade at maximum, stage-1 training 0 to 3, with and without robots. Prints per world and tick how much the first stage makes and how busy the second stage is (stage2-util 1 = fully supplied).

    node tools/playtest/flow.js [ticks]

Purchase decisions (`decision.js`): rebuilds the forest at a moment of a sim report, adds each candidate upgrade alone and prints extra coins per tick and payback time. Several candidates with similar payback mean a real choice; +0 means the upgrade does nothing at that point. Unsold stock counts as no income.

    node tools/playtest/decision.js report.json first:furnShop
    node tools/playtest/decision.js report.json 8990

The sub agent that interprets the reports is defined in `.claude/agents/game-balance-tester.md`.


Setup without touching the repo: `npm install playwright-core` in any folder, add a `node_modules/playwright/index.js` shim that re-exports it and launches the installed Chrome via `executablePath`, then run with `NODE_PATH=<folder>/node_modules node tools/playtest/sim.js ...`. A 240 minute run takes several minutes.
