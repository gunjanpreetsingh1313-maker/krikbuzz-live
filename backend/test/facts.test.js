const test = require('node:test');
const assert = require('node:assert');
const { deliver } = require('../simulator/engine');
const { buildFacts } = require('../services/facts');
test('facts match the deliveries', () => {
  let s; const balls = [];
  for (const runs of [4, 6, 1, 0, 2, 1, 4]) { const d = deliver(s, { runs }); s = d.after; balls.push(d); }
  const f = buildFacts(balls);
  assert.equal(f.innings[0].runs, 18);
  assert.equal(f.lastCompletedOver.runs, 14);
  assert.equal(f.innings[0].oversRemaining, '18.5');
});

test('scorecard lists every batter and bowler', () => {
  const { scorecard } = require('../services/facts');
  let s; const balls = [];
  for (let i = 0; i < 30; i++) { const d = deliver(s); s = d.after; balls.push(d); }
  const [inn] = scorecard(balls);
  assert.equal(inn.batters.length, 11);
  assert.equal(inn.batters.reduce((n, b) => n + b.runs, 0) + 0 <= inn.runs, true);
  assert.equal(inn.bowlers.reduce((n, b) => n + b.wickets, 0), inn.wickets);
});
