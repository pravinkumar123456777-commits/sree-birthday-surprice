const BUTTERFLIES = [
  { id: 'b1', top: '14%', left: '8%', size: 32, duration: '11s', delay: '0s', palette: ['#e9d5ff', '#f472b6', '#fef08a'] },
  { id: 'b2', top: '24%', right: '9%', size: 28, duration: '13s', delay: '1.5s', palette: ['#fbcfe8', '#c084fc', '#fde68a'] },
  { id: 'b3', top: '68%', left: '12%', size: 24, duration: '14s', delay: '0.8s', palette: ['#fef08a', '#e9d5ff', '#f9a8d4'] },
  { id: 'b4', top: '72%', right: '14%', size: 30, duration: '12s', delay: '2.4s', palette: ['#d8b4fe', '#f9a8d4', '#fef08a'] },
  { id: 'b5', top: '42%', left: '5%', size: 22, duration: '15s', delay: '3.2s', palette: ['#f5d0fe', '#f472b6', '#ffffff'] },
  { id: 'b6', top: '48%', right: '6%', size: 26, duration: '12.5s', delay: '1.1s', palette: ['#fbcfe8', '#a855f7', '#fef08a'] },
];

export function ButterflySvg({ size = 28, palette = ['#e9d5ff', '#f472b6', '#fef08a'], uid = 'bf' }) {
  const [c1, c2, c3] = palette;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        filter: `drop-shadow(0 0 8px ${c2})`,
        overflow: 'visible',
      }}
    >
      <defs>
        <linearGradient id={`wing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.95" />
          <stop offset="55%" stopColor={c2} stopOpacity="0.88" />
          <stop offset="100%" stopColor={c3} stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <g
        style={{
          transformOrigin: '32px 32px',
          animation: 'wingFlutter 0.72s ease-in-out infinite',
        }}
      >
        {/* Left Upper & Lower Wings */}
        <path
          d="M31 30C24 14 7 10 8 24C9 33 21 34 31 32Z"
          fill={`url(#wing-${uid})`}
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="0.9"
        />
        <path
          d="M31 34C22 35 12 43 16 51C20 56 28 48 31 37Z"
          fill={`url(#wing-${uid})`}
          fillOpacity="0.86"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="0.8"
        />
        {/* Right Upper & Lower Wings */}
        <path
          d="M33 30C40 14 57 10 56 24C55 33 43 34 33 32Z"
          fill={`url(#wing-${uid})`}
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="0.9"
        />
        <path
          d="M33 34C42 35 52 43 48 51C44 56 36 48 33 37Z"
          fill={`url(#wing-${uid})`}
          fillOpacity="0.86"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="0.8"
        />
      </g>
      {/* Body & Antennae */}
      <ellipse cx="32" cy="34" rx="1.9" ry="9" fill="#fef08a" />
      <path d="M31.5 25C29.5 20 27 18 25 18" stroke="#fde68a" strokeWidth="1" strokeLinecap="round" />
      <path d="M32.5 25C34.5 20 37 18 39 18" stroke="#fde68a" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export default function ButterfliesLayer({ count = 4 }) {
  const active = BUTTERFLIES.slice(0, count);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 3,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {active.map((b) => (
        <div
          key={b.id}
          style={{
            position: 'absolute',
            top: b.top,
            left: b.left,
            right: b.right,
            opacity: 0.78,
            animation: `butterflyDrift ${b.duration} ease-in-out ${b.delay} infinite`,
          }}
        >
          <ButterflySvg size={b.size} palette={b.palette} uid={b.id} />
        </div>
      ))}
    </div>
  );
}
