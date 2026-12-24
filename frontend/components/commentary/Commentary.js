export default function Commentary({ balls }) {
  return (
    <section aria-label="Commentary" className="card max-h-[36rem] overflow-y-auto" tabIndex={0}>
      <h2 className="mb-3 font-semibold">Ball by ball</h2>
      <ol className="space-y-3">
        {[...balls].reverse().map((b) => (
          <li key={b.seq} className="flex gap-3">
            <span className="w-14 shrink-0 text-secondary">{b.over - 1}.{b.ball}</span>
            <p>{b.commentary}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
