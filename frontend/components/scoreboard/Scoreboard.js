const econ = (b) => (b.balls ? ((b.runs * 6) / b.balls).toFixed(1) : '0.0');
function Table({ title, head, rows }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="mb-2 text-left font-semibold">{title}</caption>
        <thead className="text-muted"><tr>{head.map((h, i) => <th key={h} scope="col" className={i ? 'text-right' : 'text-left'}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i ? 'py-1 text-right' : 'py-1'}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
export default function Scoreboard({ ball }) {
  const s = ball.after;
  const bowler = s.bowlers.find((b) => b.name === ball.bowler);
  const crease = s.status === 'live' ? [s.striker, s.nonStriker] : [];
  return (
    <section aria-label="Scoreboard" className="space-y-4">
      <div className="card bg-gradient-to-br from-card to-primary/20">
        <p className="text-muted">{s.batting} v {s.bowling} · Innings {s.innings} · {s.status.replace('_', ' ')}</p>
        <div className="my-2 flex items-center gap-3">
          <span aria-hidden className="grid h-12 w-12 place-items-center rounded-full bg-primary font-bold text-bg">{s.batting.slice(0, 3).toUpperCase()}</span>
          <p className="text-4xl font-bold">{s.runs}/{s.wickets} <span className="text-lg text-muted">({s.overs} ov)</span></p>
        </div>
        <p>Run rate {s.runRate.toFixed(2)}{s.target && ` · Target ${s.target}`}{s.requiredRunRate != null && ` · Required ${s.requiredRunRate.toFixed(2)}`}</p>
        {s.result && <p role="status" className="font-semibold text-primary">{s.result}</p>}
        <p className="mt-2 text-sm text-muted">Partnership {s.partnership.runs} ({s.partnership.balls})</p>
        <ol aria-label="Last six deliveries" className="mt-3 flex flex-wrap gap-2">
          {s.last6.map((v, i) => <li key={i} className={`grid h-9 min-w-9 place-items-center rounded-full px-2 text-sm ${v === 'W' ? 'bg-red-600' : 'bg-white/10'}`}>{v}</li>)}
        </ol>
      </div>
      <Table title="Batting" head={['Batter', 'R', 'B', '4s', '6s']}
        rows={s.batters.map((b, i) => ({ b, i })).filter(({ b, i }) => b.balls || b.out || crease.includes(i))
          .map(({ b, i }) => [`${b.name}${i === crease[0] ? ' *' : ''}${b.out ? ' (out)' : ''}`, b.runs, b.balls, b.fours, b.sixes])} />
      {bowler && <Table title="Current bowler" head={['Bowler', 'O', 'R', 'W', 'Econ']}
        rows={[[bowler.name, `${Math.floor(bowler.balls / 6)}.${bowler.balls % 6}`, bowler.runs, bowler.wickets, econ(bowler)]]} />}
    </section>
  );
}
