/** O'zbekiston Respublikasi Davlat bayrog'i: nisbati 1:2, 12 yulduz (3, 4, 5) */
const STARS = [3, 4, 5].flatMap((n, row) => Array.from({ length: n }, (_, i) => [232 - i * 24, 16 + row * 24] as const));
const star = (cx: number, cy: number) => Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 2.75 : 7.2, a = -Math.PI / 2 + (i * Math.PI) / 5;
  return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');

export function Flag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 500 250" className={className} aria-hidden>
      <path fill="#0099b5" d="M0 0h500v80H0z" /><path fill="#ce1126" d="M0 80h500v90H0z" /><path fill="#fff" d="M0 85h500v80H0z" /><path fill="#1eb53a" d="M0 170h500v80H0z" />
      <circle cx="70" cy="40" r="30" fill="#fff" /><circle cx="80" cy="40" r="30" fill="#0099b5" />
      {STARS.map(([x, y]) => <polygon key={`${x}-${y}`} points={star(x, y)} fill="#fff" />)}
    </svg>
  );
}
