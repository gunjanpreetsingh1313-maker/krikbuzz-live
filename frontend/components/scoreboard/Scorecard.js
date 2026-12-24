'use client';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import { errorText } from '../../context/ToastContext';

export default function Scorecard({ refresh, current }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    let stale = false;
    api.get('/matches/demo/scorecard')
      .then((r) => { if (!stale) { setData(r.data.innings); setError(''); } })
      .catch((e) => { if (!stale) setError(errorText(e)); });
    return () => { stale = true; };
  }, [refresh]);
  const inn = data?.find((i) => i.innings === (picked ?? current)) || data?.at(-1);
  return (
    <section id="scorecard" className="card space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-semibold">Full scorecard</h2>
        {data?.map((i) => (
          <button key={i.innings} aria-pressed={i.innings === inn?.innings} onClick={() => setPicked(i.innings)}
            className="rounded-lg border border-white/20 px-3 py-1 aria-pressed:bg-primary aria-pressed:text-bg">
            {i.batting} {i.runs}/{i.wickets}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!data && !error && <div aria-label="Loading scorecard" className="h-40 animate-pulse rounded bg-white/5" />}
      {inn && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="mb-1 text-left text-muted">{inn.batting} batting · {inn.overs} overs{inn.result && ` · ${inn.result}`}</caption>
              <thead className="text-muted"><tr><th scope="col" className="text-left">Batter</th>{['R', 'B', '4s', '6s', 'SR'].map((h) => <th key={h} scope="col" className="text-right">{h}</th>)}</tr></thead>
              <tbody>{inn.batters.map((b, i) => {
                const batted = b.balls || b.out || inn.atCrease.includes(i);
                return (
                  <tr key={b.name} className={batted ? '' : 'text-muted'}>
                    <td className="py-1">{b.name}{inn.atCrease.includes(i) && ' *'} <span className="text-xs text-muted">{!batted ? 'did not bat' : b.out ? 'out' : 'not out'}</span></td>
                    <td className="text-right font-semibold">{b.runs}</td><td className="text-right">{b.balls}</td>
                    <td className="text-right">{b.fours}</td><td className="text-right">{b.sixes}</td>
                    <td className="text-right">{b.balls ? ((b.runs * 100) / b.balls).toFixed(1) : '–'}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="mb-1 text-left text-muted">{inn.bowling} bowling</caption>
              <thead className="text-muted"><tr><th scope="col" className="text-left">Bowler</th>{['O', 'R', 'W', 'Econ'].map((h) => <th key={h} scope="col" className="text-right">{h}</th>)}</tr></thead>
              <tbody>{inn.bowlers.map((b) => (
                <tr key={b.name}>
                  <td className="py-1">{b.name}</td>
                  <td className="text-right">{Math.floor(b.balls / 6)}.{b.balls % 6}</td><td className="text-right">{b.runs}</td>
                  <td className="text-right font-semibold">{b.wickets}</td>
                  <td className="text-right">{b.balls ? ((b.runs * 6) / b.balls).toFixed(1) : '–'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
