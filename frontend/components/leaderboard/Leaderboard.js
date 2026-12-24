export default function Leaderboard({ rows }) {
  return (
    <section id="leaderboard" className="card overflow-x-auto">
      <h2 className="mb-2 font-semibold">Leaderboard</h2>
      {!rows ? <div aria-label="Loading leaderboard" className="h-24 animate-pulse rounded bg-white/5" />
        : !rows.length ? <p className="text-muted">No scored predictions yet.</p>
        : <table className="w-full text-sm">
          <thead className="text-left text-muted"><tr>{['Rank', 'Name', 'Points', 'Correct', 'Accuracy'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.userId}><td>{r.rank}</td><td>{r.name}</td><td>{r.points}</td><td>{r.correct}</td><td>{r.accuracy}%</td></tr>)}</tbody>
        </table>}
    </section>
  );
}
