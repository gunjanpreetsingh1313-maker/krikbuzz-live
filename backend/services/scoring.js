const BUCKETS = ['0-5', '6-10', '11+'];
const bucketOf = (runs) => BUCKETS[runs <= 5 ? 0 : runs <= 10 ? 1 : 2];
const points = (pick, runs) => [10, 3, 0][Math.abs(BUCKETS.indexOf(pick) - BUCKETS.indexOf(bucketOf(runs)))];

// The one over open for predictions, judged from the latest delivery
function openOver(last) {
  if (!last) return { game: 1, innings: 1, over: 1 };
  const { game, innings, over } = last, { status } = last.after;
  if (status === 'live' && over < 20) return { game, innings, over: over + 1 };
  if (innings === 1 && status !== 'finished') return { game, innings: 2, over: 1 };
  return { game: game + 1, innings: 1, over: 1 };
}
module.exports = { BUCKETS, points, openOver };
