const test = require('node:test');
const assert = require('node:assert');
const { points, openOver } = require('../services/scoring');
const { isAbusive } = require('../services/moderation');
test('points at bucket edges', () => {
  assert.deepStrictEqual([5, 6, 10, 11].map((r) => points('0-5', r)), [10, 3, 3, 0]);
});
test('only the next unstarted over is open', () => {
  const at = (innings, over, status) => openOver({ game: 1, innings, over, after: { status } });
  assert.deepStrictEqual(at(1, 5, 'live'), { game: 1, innings: 1, over: 6 });
  assert.deepStrictEqual(at(1, 20, 'live'), { game: 1, innings: 2, over: 1 });
  assert.deepStrictEqual(at(2, 14, 'finished'), { game: 2, innings: 1, over: 1 });
});
test('word filter matches whole words', () => {
  assert.ok(isAbusive('You IDIOT!'));
  assert.ok(!isAbusive('Great shot from Shitanshu'));
});
