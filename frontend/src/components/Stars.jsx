export default function Stars({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <span className="small">
      <span className="stars" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= full ? '' : 'off'}>★</span>)}
      </span>{' '}
      <span className="muted">{value ? value.toFixed(1) : 'New'}{count !== undefined && ` (${count})`}</span>
    </span>
  );
}
