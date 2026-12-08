// Decision check: rebuild the forest at a moment of a sim run (upgrade counts from its purchase list),
// then try each candidate purchase alone and measure extra coins per tick and payback time.
// Usage: node tools/playtest/decision.js <report.json> <tSeconds|first:<id>>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const dir = path.resolve(__dirname, '../..'), [rep, when] = process.argv.slice(2);
const report = JSON.parse(fs.readFileSync(rep));
const T = when.startsWith('first:') ? report.purchases.find(p => p.id === when.slice(6)).t : Number(when);
const counts = {};
for (const p of report.purchases) if (p.t <= T) counts[p.id] = (counts[p.id] || 0) + 1;
const snap = [...report.snapshots].reverse().find(s => s.t <= T);
const CAND = ['carpentry', 'carpenters', 'dealers', 'furnShop', 'mills', 'tischler', 'moebel', 'factory', 'workers', 'foresters', 'land', 'axe', 'storage', 'oak'];
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
  await page.goto('file://' + path.resolve(dir, 'index.html'));
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const res = await page.evaluate(({ counts, snap, CAND }) => {
    const base = { ...initial };
    for (const u of upgrades) { if (u.world) continue; const m = /state\.(\w+)/.exec(u.count.toString()); if (m && counts[u.id]) base[m[1]] = (base[m[1]] || 0) + counts[u.id]; }
    base.autoDeptF = 0; base.trees = snap.trees; base.wood = snap.wood; base.planks = 0; base.furn = 0;
    state = { ...base }; refreshPrices();
    const run = extra => {
      state = { ...base, coins: 1e12 }; if (extra) state[extra] = (state[extra] || 0) + 1;
      for (let i = 0; i < 60; i++) step();              // warm-up
      const c0 = state.coins, s0 = { planks: state.planks, furn: state.furn, wood: state.wood };
      const N = 300; for (let i = 0; i < N; i++) step();
      // unsold stock is not income: value it at zero (a stock that only grows earns nothing)
      return { perTick: (state.coins - c0) / N, planksGrow: (state.planks - s0.planks) / N, furnGrow: (state.furn - s0.furn) / N, woodGrow: (state.wood - s0.wood) / N };
    };
    // average over seeds of Math.random noise: repeat 3x
    const avg = extra => { const r = [run(extra), run(extra), run(extra)]; return Object.fromEntries(Object.keys(r[0]).map(k => [k, r.reduce((a, x) => a + x[k], 0) / 3])); };
    const b = avg(null);
    const out = [];
    for (const id of CAND) {
      const u = upgrades.find(x => x.id === id); if (!u || u.world) continue;
      state = { ...base };
      if (isMaxed(u) || !visible(u)) continue;
      const pr = prices(u), nm = nameOf(u), m = /state\.(\w+)/.exec(u.count.toString())[1];
      const r = avg(m);
      const cost = (pr.coins || 0) + (pr.planks || 0) * pPlank + (pr.wood || 0) * 2;
      out.push({ id, name: nm, lvlNow: base[m], cost: Math.round(cost), dIncome: +(r.perTick - b.perTick).toFixed(1), paybackMin: r.perTick > b.perTick ? +(cost / (r.perTick - b.perTick) * 2 / 60).toFixed(1) : null, planksGrow: +r.planksGrow.toFixed(1), furnGrow: +r.furnGrow.toFixed(1) });
    }
    return { level: level(), baseIncome: +b.perTick.toFixed(1), basePlanksGrow: +b.planksGrow.toFixed(1), baseFurnGrow: +b.furnGrow.toFixed(1), baseWoodGrow: +b.woodGrow.toFixed(1), prices: { pPlank: +pPlank.toFixed(1), pFurn: +pFurn.toFixed(1) },
      counts: Object.fromEntries(['workers', 'foresters', 'mills', 'carpentry', 'carpenters', 'dealers', 'furnShop', 'tischler', 'moebel', 'belt', 'saw', 'stall', 'ads', 'adPlanks', 'adFurn'].map(k => [k, base[k]])), out };
  }, { counts, snap, CAND });
  await browser.close();
  console.log(`t=${T}s forest level ${res.level}, income ${res.baseIncome}/tick, stock growth planks ${res.basePlanksGrow} furn ${res.baseFurnGrow} wood ${res.baseWoodGrow}/tick, prices ${JSON.stringify(res.prices)}`);
  console.log(JSON.stringify(res.counts));
  for (const o of res.out.sort((a, b) => (a.paybackMin ?? 1e9) - (b.paybackMin ?? 1e9))) console.log(`  ${o.name.padEnd(28)} lvl ${String(o.lvlNow).padStart(2)} cost ${String(o.cost).padStart(8)}  +${o.dIncome}/tick  payback ${o.paybackMin ?? '—'} min  (planks ${o.planksGrow}, furn ${o.furnGrow}/tick)`);
})().catch(e => { console.error(e); process.exit(1); });
