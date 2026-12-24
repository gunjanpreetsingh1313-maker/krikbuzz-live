const test = require('node:test');
const assert = require('node:assert');
const { deliver } = require('../simulator/engine');
test('wides and no-balls are not legal balls', () => {
  let s = deliver(null, { extra: 'wide' }).after;
  s = deliver(s, { extra: 'noball', runs: 4 }).after;
  assert.deepStrictEqual([s.balls, s.runs, s.batters[0].balls], [0, 6, 1]);
});
test('totals stay consistent over many matches', () => {
  let s, finished = 0;
  for (let i = 0; i < 5000; i++) {
    s = deliver(s).after;
    assert.ok(s.balls <= 120 && s.wickets <= 10 && s.striker !== s.nonStriker);
    assert.equal(s.bowlers.reduce((n, b) => n + b.runs, 0), s.runs);
    assert.equal(s.bowlers.reduce((n, b) => n + b.balls, 0), s.balls);
    if (s.status === 'finished') finished++;
  }
  assert.ok(finished > 5);
});
