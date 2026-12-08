// Steady-state flow check: all upgrades maxed (DEV.god), stage-1 training set per scenario, intermediates emptied,
// then N ticks of every world's step. Reports per-tick increments/decrements per resource via a Proxy on state.
// Usage: node tools/playtest/flow.js [ticks]
const { chromium } = require('playwright');
const path = require('path');
const dir = path.resolve(__dirname, '../..'), TICKS = Number(process.argv[2] || 150);
const CHAINS = {
  forest: { raw: 'wood', mid: 'planks', fin: 'furn', b1: 'carpentry', e1: 'tischler', b2: 'carpenters', e2: 'moebel', k1: 'cut', k2: 'craft' },
  field: { raw: 'wool', mid: 'yarn', fin: 'sweater', b1: 'spinneries', e1: 'spinEdu', b2: 'knitters', e2: 'knitEdu', k1: 'fSpin', k2: 'fKnit' },
  bees: { raw: 'nectar', mid: 'honey', fin: 'jars', b1: 'centrifuges', e1: 'schlEdu', b2: 'fillers', e2: 'fillEdu', k1: 'bSpin', k2: 'bFill' },
  corp: { raw: 'syn', mid: 'folien', fin: 'strat', b1: 'slideStaff', e1: 'slideEdu', b2: 'stratStaff', e2: 'stratEdu', k1: 'cSlide', k2: 'cStrat' },
};
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
  await page.goto('file://' + path.resolve(dir, 'index.html'));
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const rows = [];
  for (const robots of [0, 6]) for (const e1 of [0, 1, 2, 3]) {
    const r = await page.evaluate(({ CHAINS, e1, robots, TICKS }) => {
      DEV.god();
      state.robots = robots; state.robotsOff = 0; state.autoDeptF = state.autoDeptFi = state.autoDeptB = 0;
      const out = {};
      for (const [w, c] of Object.entries(CHAINS)) { state[c.e1] = e1; state[c.e2] = 0; state[c.mid] = 0; state[c.fin] = 0; state[c.raw] = 0; }
      const real = state, inc = {}, dec = {};
      for (let t = 0; t < TICKS; t++) {
        const counting = t >= TICKS / 3; // skip warm-up
        state = new Proxy(real, { set(o, k, v) { const d = v - o[k]; if (counting && typeof d === 'number' && isFinite(d)) { if (d > 0) inc[k] = (inc[k] || 0) + d; else dec[k] = (dec[k] || 0) - d; } o[k] = v; return true; } });
        step(); fieldStep(); beesStep(); corpStep();
        state = real;
        state.coins = 1e12; // wages never block
      }
      const n = TICKS - Math.ceil(TICKS / 3);
      for (const [w, c] of Object.entries(CHAINS)) {
        const fm = factoryMult(w);
        const need2 = state[c.b2] * fm * PROC[c.k2].batch; // stage-2 demand per tick (factory included, robots not)
        const cap1 = state[c.b1] * fm * procOut(c.k1);    // stage-1 output per tick (factory included, robots not)
        out[w] = { b1: state[c.b1], b2: state[c.b2], cap1: +cap1.toFixed(1), need2, rawIn: +((inc[c.raw] || 0) / n).toFixed(1),
          midMade: +((inc[c.mid] || 0) / n).toFixed(1), finMade: +((inc[c.fin] || 0) / n).toFixed(1),
          stage2Util: +(((inc[c.fin] || 0) / n) / (state[c.b2] * fm * procOut(c.k2))).toFixed(2), midLeft: Math.floor(state[c.mid]) };
      }
      return out;
    }, { CHAINS, e1, robots, TICKS });
    rows.push({ robots, e1, ...r });
  }
  await browser.close();
  for (const row of rows) {
    console.log(`robots=${row.robots} stage1-edu=${row.e1}`);
    for (const w of Object.keys(CHAINS)) { const x = row[w]; console.log(`  ${w.padEnd(6)} b1=${x.b1} b2=${x.b2} cap1=${x.cap1} need2=${x.need2} | per tick: raw+${x.rawIn} mid+${x.midMade} fin+${x.finMade} stage2-util=${x.stage2Util} midLeft=${x.midLeft}`); }
  }
})().catch(e => { console.error(e); process.exit(1); });
