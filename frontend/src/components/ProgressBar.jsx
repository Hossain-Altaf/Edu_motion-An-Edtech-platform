export default function ProgressBar({ percent = 0 }) {
  return (
    <div className={`bar ${percent === 100 ? 'done' : ''}`} role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
      <i style={{ width: `${percent}%` }} />
    </div>
  );
}
