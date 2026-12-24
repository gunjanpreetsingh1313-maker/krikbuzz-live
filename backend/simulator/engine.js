const TEAMS = ['India', 'Australia'];
const squad = (t) => Array.from({ length: 11 }, (_, i) => `${t} Player ${i + 1}`);
const newInnings = (game, innings, target = null) => ({
  game, innings, target, batting: TEAMS[innings - 1], bowling: TEAMS[2 - innings],
  runs: 0, wickets: 0, balls: 0,
  batters: squad(TEAMS[innings - 1]).map((name) => ({ name, runs: 0, balls: 0, fours: 0, sixes: 0, out: false })),
  striker: 0, nonStriker: 1,
  bowlers: squad(TEAMS[2 - innings]).slice(6).map((name) => ({ name, balls: 0, runs: 0, wickets: 0 })),
  partnership: { runs: 0, balls: 0 }, last6: [], status: 'live', result: null,
});
function randomEvent(r = Math.random()) {
  if (r < 0.04) return { extra: 'wide' };
  if (r < 0.06) return { extra: 'noball', runs: [0, 1, 4][Math.floor(Math.random() * 3)] };
  if (r < 0.11) return { wicket: true };
  return { runs: [[0.41, 0], [0.71, 1], [0.81, 2], [0.83, 3], [0.94, 4], [1, 6]].find(([p]) => r < p)[1] };
}
function commentary(d) {
  if (d.wicket) return `Out! ${d.bowler} removes ${d.batter}.`;
  if (d.extras.type) return `${d.extras.type === 'wide' ? 'Wide' : 'No-ball'} from ${d.bowler}.`;
  if (d.runs >= 4) return `${d.batter} finds the boundary for ${d.runs}.`;
  return d.runs ? `${d.batter} takes ${d.runs}.` : `Dot ball from ${d.bowler}.`;
}
function deliver(prev, event = randomEvent()) {
  let s;
  if (!prev) s = newInnings(1, 1);
  else if (prev.status === 'innings_break') s = newInnings(prev.game, 2, prev.runs + 1);
  else if (prev.status === 'finished') s = newInnings(prev.game + 1, 1);
  else s = structuredClone(prev);
  const { extra = null, wicket = false, runs = 0 } = event;
  const legal = !extra, penalty = extra ? 1 : 0, total = runs + penalty;
  const over = Math.floor(s.balls / 6) + 1, ball = (s.balls % 6) + 1;
  const bat = s.batters[s.striker], bowl = s.bowlers[(over - 1) % s.bowlers.length];
  s.runs += total; bowl.runs += total; s.partnership.runs += total; bat.runs += runs;
  if (extra !== 'wide') { bat.balls += 1; s.partnership.balls += 1; }
  if (runs === 4) bat.fours += 1;
  if (runs === 6) bat.sixes += 1;
  if (legal) { s.balls += 1; bowl.balls += 1; }
  s.last6 = [...s.last6, wicket ? 'W' : extra === 'wide' ? 'Wd' : extra ? `Nb+${runs}` : String(runs)].slice(-6);
  if (wicket) {
    bat.out = true; bowl.wickets += 1; s.wickets += 1;
    s.partnership = { runs: 0, balls: 0 };
    if (s.wickets < 10) s.striker = s.wickets + 1;
  }
  if (runs % 2) [s.striker, s.nonStriker] = [s.nonStriker, s.striker];
  if (legal && s.balls % 6 === 0) [s.striker, s.nonStriker] = [s.nonStriker, s.striker];
  const chased = Boolean(s.target && s.runs >= s.target);
  if (chased || s.wickets === 10 || s.balls === 120) {
    s.status = s.innings === 1 ? 'innings_break' : 'finished';
    if (s.innings === 2) s.result = chased ? `${s.batting} won by ${10 - s.wickets} wickets`
      : s.runs === s.target - 1 ? 'Match tied' : `${s.bowling} won by ${s.target - 1 - s.runs} runs`;
  }
  s.overs = `${Math.floor(s.balls / 6)}.${s.balls % 6}`;
  s.runRate = s.balls ? +((s.runs * 6) / s.balls).toFixed(2) : 0;
  s.requiredRunRate = s.target && s.status === 'live'
    ? +(((s.target - s.runs) * 6) / (120 - s.balls)).toFixed(2) : null;
  const d = { game: s.game, innings: s.innings, over, ball, batter: bat.name, bowler: bowl.name,
    runs, extras: { type: extra, runs: penalty }, wicket };
  return { ...d, commentary: commentary(d), after: s };
}
module.exports = { deliver };
