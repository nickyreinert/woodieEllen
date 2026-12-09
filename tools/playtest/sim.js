// Human-like playtest simulator. Runs the game in headless Chromium on a virtual clock
// (Playwright clock), so one hour of play takes seconds. Output: JSON report with
// snapshots, purchases and balance metrics.
//
// Usage: node tools/playtest/sim.js [--minutes 60] [--profile focused|casual|idle]
//                                   [--seed 1] [--out report.json] [--cheat "coins:10000"]
//
// Human model (profile): the player alternates active and away phases. While active they click
// at `cps` clicks/s (with jitter), react to affordable upgrades after `reactMs`, and always
// work toward the cheapest visible upgrade: they produce whatever resource is short.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));
const MINUTES = Number(args.minutes ?? 60);
const SEED = Number(args.seed ?? 1);
const PROFILES = {
  focused: { cps: 5, reactMs: 700, activeS: [120, 300], awayS: [5, 30] },
  casual: { cps: 3, reactMs: 1500, activeS: [40, 120], awayS: [60, 300] },
  idle: { cps: 0, reactMs: 0, activeS: [0, 0], awayS: [1e9, 1e9] },
  // Like focused, but chooses by payback instead of price (see planPayback)
  strategic: { cps: 5, reactMs: 700, activeS: [120, 300], awayS: [5, 30], payback: true },
};
const P = PROFILES[args.profile ?? 'focused'];
if (!P) throw new Error('unknown profile');

// Seeded RNG for the human (the game keeps its own Math.random, seeded in the page below).
const rng = (() => { let s = SEED >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const between = ([a, b]) => a + rng() * (b - a);

// resource -> actions that produce it, by world
const PRODUCE = {
  wood: ['chop', 'plant'], planks: ['cut'], furn: ['craft'],
  coins: ['sell', 'sellFurn', 'sellWood', 'fSellSwe', 'fSellYarn', 'fSellWool', 'bSellNectar', 'bSellHoney', 'bSellJars', 'cSell', 'cSellSlide', 'cSellStrat'],
  grass: ['fSow'], fleece: ['fShear'], wool: ['fShear'], yarn: ['fSpin'], sweater: ['fKnit'],
  flowers: ['bSow'], store: ['bGather'], nectar: ['bGather'], honey: ['bSpin'], jars: ['bFill'],
  syn: ['cMeet'], folien: ['cSlide'], strat: ['cStrat'],
};
// What a producer consumes: a human who needs yarn also shears and spins when the wool is missing
const NEEDS = { coins: ['wood'], wood: ['coins'], planks: ['wood'], furn: ['planks'], wool: ['fleece'], yarn: ['wool'], sweater: ['yarn'], honey: ['nectar'], jars: ['honey'], nectar: ['store'], folien: ['syn'], strat: ['folien'] };
const chain = (r, seen = new Set()) => { if (seen.has(r)) return []; seen.add(r); return [...(PRODUCE[r] || []), ...(NEEDS[r] || []).flatMap(n => chain(n, seen))]; };
// Buttons per world; a world is open once its tab is visible
const ACTIONS = {
  forest: ['plant', 'chop', 'sellWood', 'cut', 'sell', 'craft', 'sellFurn'],
  field: ['fSow', 'fShear', 'fSellWool', 'fSpin', 'fSellYarn', 'fKnit', 'fSellSwe'],
  bees: ['bSow', 'bGather', 'bSellNectar', 'bSpin', 'bSellHoney', 'bFill', 'bSellJars'],
  corp: ['cMeet', 'cSell', 'cSlide', 'cSellSlide', 'cStrat', 'cSellStrat'],
};
const TAB = { forest: '#tabForest', field: '#tabField', bees: '#tabBees', corp: '#tabCorp' };
const worldOf = id => Object.keys(ACTIONS).find(w => ACTIONS[w].includes(id));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  await page.addInitScript(seed => {
    let s = seed >>> 0;
    Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, SEED);
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html'));
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  if (args.cheat) {
    // Optional head start, e.g. --cheat "coins:5000,wood:500". Changes state only, no code paths.
    await page.evaluate(c => { for (const kv of c.split(',')) { const [k, v] = kv.split(':'); state[k] = Number(v); } }, args.cheat);
  }

  // Page-side helpers, all read-only except click(). Names resolve against the game's global scope.
  const view = () => page.evaluate(() => {
    const world = document.getElementById('topbar').dataset.w || 'forest';
    const tabOpen = { forest: true, field: document.getElementById('tabField').offsetParent !== null, bees: document.getElementById('tabBees').offsetParent !== null, corp: document.getElementById('tabCorp').offsetParent !== null };
    const ups = upgrades.filter(u => !isMaxed(u) && visible(u) && !busy(u) && tabOpen[u.world || 'forest']).map(u => ({
      id: u.id, name: nameOf(u), world: u.world || 'forest', price: prices(u), can: canBuy(u),
    }));
    const btn = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.style.display !== 'none' && !e.disabled; };
    const actions = {};
    // An action only counts as available when it would actually do something (a human sees the toast otherwise).
    const useful = {
      plant: state.trees + state.saplings < maxTrees() && (state.coins >= SEED_PRICE || state.trees + state.saplings < 1), chop: state.trees >= 1 && state.wood < capacity(),
      sellWood: state.wood >= 1, cut: state.wood >= 1, sell: state.planks >= 1, craft: state.planks >= 1, sellFurn: state.furn >= 1,
      fSow: state.grass < grassCap(), fShear: state.fleece >= 1, fSellWool: state.wool >= 1, fSpin: state.wool >= 1,
      fSellYarn: state.yarn >= 1, fKnit: state.yarn >= 1, fSellSwe: state.sweater >= 1,
      bSow: state.flowers < flowerCap(), bGather: state.store >= 1, bSellNectar: state.nectar >= 1, bSpin: state.nectar >= 1,
      bSellHoney: state.honey >= 1, bFill: state.honey >= 1, bSellJars: state.jars >= 1,
      cMeet: true, cSell: state.syn >= 1, cSlide: state.syn >= 1, cSellSlide: state.folien >= 1, cStrat: state.folien >= 1, cSellStrat: state.strat >= 1,
    };
    const idWorld = id => ['forest', 'field', 'bees', 'corp'].find(w => ({ forest: 'plant chop sellWood cut sell craft sellFurn', field: 'fSow fShear fSellWool fSpin fSellYarn fKnit fSellSwe', bees: 'bSow bGather bSellNectar bSpin bSellHoney bFill bSellJars', corp: 'cMeet cSell cSlide cSellSlide cStrat cSellStrat' }[w]).split(' ').includes(id));
    for (const id of Object.keys(useful)) actions[id] = btn(id) && useful[id] && tabOpen[idWorld(id)];
    // Producer buttons that exist on screen at all (even if idle right now): a human only works toward goals they can see a way to reach.
    const shown = {};
    for (const id of Object.keys(useful)) { const e = document.getElementById(id); shown[id] = !!e && !e.hidden && e.style.display !== 'none' && tabOpen[idWorld(id)]; }
    const res = {};
    for (const k of ['wood', 'trees', 'coins', 'planks', 'furn', 'grass', 'fleece', 'wool', 'yarn', 'sweater', 'sheep', 'hives', 'flowers', 'store', 'nectar', 'honey', 'jars', 'syn', 'folien', 'strat', 'day']) res[k] = state[k];
    return { world, tabOpen, ups, actions, shown, res, level: lvl && typeof lvl === 'function' ? undefined : undefined, cap: capacity() };
  });
  const click = id => page.evaluate(i => document.getElementById(i).click(), id);
  const buy = id => page.evaluate(i => { const u = upgrades.find(x => x.id === i); if (!canBuy(u)) return false; buy(u); return true; }, id);
  const setWorld = w => page.click(TAB[w]);
  // Strategic profile: for every visible upgrade, run the game on a copy of the state for T ticks with and without it
  // (same random numbers for both, so the difference is the upgrade's effect) and rank by time to afford (each resource at its own net growth) + payback time.
  // Corp departments are off in the copy (their purchases would distort the coin balance). Unsold stock counts as nothing.
  const planPayback = ids => page.evaluate(({ ids, T }) => {
    const saved = JSON.stringify(state), mr = Math.random;
    const P0 = { pWood, pPlank, pFurn, pWool, pYarn, pSweater, pNectar, pHoney, pJar };
    const restore = () => { ({ pWood, pPlank, pFurn, pWool, pYarn, pSweater, pNectar, pHoney, pJar } = P0); };
    const value = { coins: 1, wood: pWood, planks: pPlank, furn: pFurn, wool: pWool, yarn: pYarn, sweater: pSweater, nectar: pNectar, honey: pHoney, jars: pJar, syn: pSyn(), folien: pFolie(), strat: pStrat() };
    const worth = pr => Object.entries(pr).reduce((a, [r, v]) => a + v * (value[r] || 0), 0);
    const run = (id, saveId) => {
      state = JSON.parse(saved); state.autoDeptF = state.autoDeptFi = state.autoDeptB = 0; restore();
      state.saveFor = saveId ? upgrades.findIndex(x => x.id === saveId) + 1 : 0;
      let r = 12345; Math.random = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; };
      if (id) { const u = upgrades.find(x => x.id === id), pr = prices(u); for (const k in pr) state[k] += pr[k]; buy(u, true); }
      const s0 = { ...state }; for (let i = 0; i < T; i++) { step(); fieldStep(); beesStep(); corpStep(); }
      if (!id) { growth = {}; for (const k in value) growth[k] = (state[k] - s0[k]) / T; }
      return (state.coins - s0.coins) / T;
    };
    let growth = {};
    const have = JSON.parse(saved);
    // Ticks until affordable: each missing resource at its own net growth (wood the sawmill eats right away never piles up)
    const wait = pr => Math.max(0, ...Object.entries(pr).map(([k, v]) => { const m = v - (have[k] || 0); return m <= 0 ? 0 : growth[k] > 0 ? m / growth[k] : Infinity; }));
    const base = run(null), g0 = growth;
    const out = ids.map(id => { const u = upgrades.find(x => x.id === id), pr = prices(u);
      growth = g0; let w = wait(pr), save = false;
      // Not affordable this way: try the game's 🐷 Sparen for it (automation leaves its wood, planks, yarn or honey in stock)
      if (!isFinite(w) && Object.keys(pr).some(k => k !== 'coins')) { run(null, id); w = wait(pr); save = isFinite(w); } // income held back while saving is not counted
      return { id, cost: worth(pr), wait: w, save, gain: run(id) - base }; });
    state = JSON.parse(saved); Math.random = mr; restore(); bornNow = false;
    return { base, coins: state.coins, out };
  }, { ids, T: 40 });
  let plan = null, nextPlan = 0;

  const snapshots = [], purchases = [], stalls = [];
  let t = 0, nextClick = 0, nextReact = 0, nextSnap = 0;
  let active = true, phaseEnd = between(P.activeS) * 1000;
  let coinsSpent = 0, lastPurchaseT = 0, stallStart = null;
  const STEP = 100;

  while (t < MINUTES * 60000) {
    await page.clock.runFor(STEP);
    t += STEP;
    if (P.cps === 0) { active = false; }
    else if (t >= phaseEnd) { active = !active; phaseEnd = t + between(active ? P.activeS : P.awayS) * 1000; }

    const v = await view();
    // choose target: cheapest visible upgrade by total price
    const total = u => Object.values(u.price).reduce((a, b) => a + b, 0);
    // Cheapest goal the human can see a way to progress. Goals needing a resource with no visible producer yet
    // (e.g. planks before the carpentry is bought) are skipped.
    const reachable = u => Object.keys(u.price).every(r => v.res[r] >= u.price[r] || chain(r).some(id => v.shown[id]));
    // The human works on one open world at a time (rotating every 90 s), so every world gets played
    const openWorlds = Object.keys(v.tabOpen).filter(w => v.tabOpen[w]);
    const focus = openWorlds[Math.floor(t / 90000) % openWorlds.length];
    const cheapest = list => list.filter(reachable).sort((a, b) => total(a) - total(b))[0];
    let target = cheapest(v.ups.filter(u => u.world === focus)) || cheapest(v.ups);
    if (P.payback && active) {
      if (t >= nextPlan) {
        nextPlan = t + 10000;
        const r = await planPayback(v.ups.map(u => u.id));
        const scored = r.out.filter(o => o.gain > 0 && isFinite(o.wait)).map(o => ({ ...o, score: o.wait + o.cost / o.gain }));
        scored.sort((a, b) => a.score - b.score);
        // Upgrades without measurable income (protection, new worlds, studies) are bought on the side once they cost at most a quarter of the coins
        const want = scored[0] && scored[0].save ? scored[0].id : null;
        // press 🐷 Sparen on the card the plan needs it for, release it otherwise (as a player would)
        await page.evaluate(id => { const cur = saveTarget(); if ((cur && cur.id) === id) return; if (cur) upgradeEls.get(cur.id).save.click(); if (id) upgradeEls.get(id).save.click(); }, want);
        plan = { best: scored[0] && scored[0].id, side: r.out.filter(o => o.gain <= 0 && o.cost <= 0.25 * r.coins).map(o => o.id) };
      }
      const best = plan && v.ups.find(u => u.id === plan.best);
      if (best) target = best;
    }

    if (t >= nextSnap) {
      nextSnap += 30000;
      snapshots.push({ t: t / 1000, world: v.world, active, ...v.res, target: target && { id: target.id, price: target.price, can: target.can }, visibleUpgrades: v.ups.length });
    }
    if (!active) continue;

    // react: buy the cheapest affordable upgrade (switch tab first if it lives in the other world)
    if (t >= nextReact) {
      let aff = v.ups.filter(u => u.can).sort((a, b) => total(a) - total(b))[0];
      if (P.payback && plan) {
        const best = v.ups.find(u => u.id === plan.best);
        // buy the plan when affordable; otherwise only side purchases; with no plan at all fall back to the cheapest
        aff = best ? (best.can ? best : v.ups.find(u => u.can && plan.side.includes(u.id))) : aff;
        if (aff && aff.id === plan.best) nextPlan = 0; // re-plan right after buying
      }
      if (aff) {
        if (aff.world !== v.world) { await setWorld(aff.world); await page.clock.runFor(800); t += 800; }
        if (await buy(aff.id)) {
          coinsSpent += aff.price.coins || 0;
          purchases.push({ t: t / 1000, id: aff.id, name: aff.name, price: aff.price, gap: (t - lastPurchaseT) / 1000 });
          lastPurchaseT = t;
          stallStart = null;
        }
        nextReact = t + P.reactMs;
        continue;
      }
      nextReact = t + P.reactMs;
    }

    // click: produce whatever the target is short of
    if (t < nextClick) continue;
    nextClick = t + (1000 / P.cps) * (0.6 + rng() * 0.8);
    const short = target ? Object.keys(target.price).filter(r => v.res[r] < target.price[r]) : ['coins'];
    const wanted = (short.length ? short : ['coins']).flatMap(r => chain(r));
    const pick = wanted.find(id => v.actions[id] && worldOf(id) === v.world);
    if (pick) { await click(pick); stallStart = null; continue; }
    const other = wanted.find(id => v.actions[id]);
    if (other) { await setWorld(worldOf(other)); await page.clock.runFor(800); t += 800; continue; }
    // nothing the human can do: waiting on automation. Record how long.
    if (stallStart === null) stallStart = t;
    if (t - stallStart >= 20000 && !stalls.find(s => s.start === stallStart / 1000)) stalls.push({ start: stallStart / 1000, waitingFor: target ? target.id : null, short });
  }

  const final = await view();
  await browser.close();

  // Metrics
  const sortedGaps = [...purchases].sort((a, b) => b.gap - a.gap).slice(0, 10).map(p => ({ id: p.id, at: p.t, gapS: p.gap }));
  const earned = (final.res.coins || 0) + coinsSpent;
  const report = {
    config: { minutes: MINUTES, profile: args.profile ?? 'focused', seed: SEED },
    pageErrors,
    totals: { purchases: purchases.length, coinsEarnedApprox: Math.round(earned), final: final.res },
    firstPurchaseOfEach: purchases.filter((p, i, a) => a.findIndex(q => q.id === p.id) === i).map(p => ({ id: p.id, name: p.name, tS: p.t, price: p.price })),
    longestGapsBetweenPurchases: sortedGaps,
    humanStalls: stalls,
    snapshots,
    purchases,
  };
  const out = args.out ?? path.resolve(__dirname, 'report.json');
  fs.writeFileSync(out, JSON.stringify(report, null, 1));
  console.log(`report: ${out}`);
  console.log(`purchases: ${purchases.length}, pageErrors: ${pageErrors.length}, stalls>=20s: ${stalls.length}`);
  console.log('longest gaps:', sortedGaps.slice(0, 5).map(g => `${g.id}@${g.at}s gap ${g.gapS}s`).join(' | '));
})().catch(e => { console.error(e); process.exit(1); });
