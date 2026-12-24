const overs = (n) => `${Math.floor(n / 6)}.${n % 6}`;
// balls: one game's deliveries in seq order. All arithmetic happens here, not in the model.
exports.buildFacts = (balls) => {
  if (!balls.length) return null;
  const innings = [1, 2].map((n) => balls.filter((b) => b.innings === n).at(-1)?.after).filter(Boolean).map((s) => ({
    team: s.batting, runs: s.runs, wickets: s.wickets, overs: s.overs, oversRemaining: overs(120 - s.balls),
    runRate: s.runRate, target: s.target, requiredRunRate: s.requiredRunRate,
    runsNeeded: s.target ? Math.max(s.target - s.runs, 0) : null, status: s.status, result: s.result,
    atCrease: s.status === 'live' ? [s.batters[s.striker].name, s.batters[s.nonStriker].name] : [],
    partnership: s.partnership,
    batters: s.batters.filter((b, i) => b.balls || b.out || i === s.striker || i === s.nonStriker),
    bowlers: s.bowlers.filter((b) => b.balls || b.runs).map((b) => ({ ...b, balls: undefined, overs: overs(b.balls) })),
  }));
  const last = balls.at(-1);
  const over = last.after.balls % 6 === 0 && !last.extras.type ? last.over : last.over - 1;
  const list = balls.filter((b) => b.innings === last.innings && b.over === over);
  const top = (arr, f) => arr.slice().sort(f)[0] || null;
  return {
    innings,
    topScorer: top(innings.flatMap((i) => i.batters), (a, b) => b.runs - a.runs),
    mostWickets: top(innings.flatMap((i) => i.bowlers), (a, b) => b.wickets - a.wickets || a.runs - b.runs),
    lastCompletedOver: list.length ? { over, bowler: list[0].bowler,
      runs: list.reduce((n, b) => n + b.runs + b.extras.runs, 0),
      deliveries: list.map((b) => (b.wicket ? 'W' : b.extras.type ? `${b.extras.type}+${b.runs}` : b.runs)) } : null,
  };
};

// Full per-player cards for each innings of one game
exports.scorecard = (balls) => [1, 2].map((n) => balls.filter((b) => b.innings === n).at(-1)?.after).filter(Boolean)
  .map((s) => ({ innings: s.innings, batting: s.batting, bowling: s.bowling, runs: s.runs, wickets: s.wickets,
    overs: s.overs, status: s.status, target: s.target, result: s.result,
    batters: s.batters, bowlers: s.bowlers, atCrease: s.status === 'live' ? [s.striker, s.nonStriker] : [] }));
