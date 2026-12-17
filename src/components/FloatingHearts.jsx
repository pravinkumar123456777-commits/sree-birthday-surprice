const HEARTS = [
  { id: 'h1', left: '10%', size: 14, duration: '13s', delay: '0s', color: 'rgba(244, 114, 182, 0.42)' },
  { id: 'h2', left: '24%', size: 11, duration: '16s', delay: '3s', color: 'rgba(233, 213, 255, 0.36)' },
  { id: 'h3', left: '42%', size: 16, duration: '14s', delay: '6s', color: 'rgba(251, 207, 232, 0.38)' },
  { id: 'h4', left: '63%', size: 12, duration: '15s', delay: '2s', color: 'rgba(254, 240, 138, 0.34)' },
  { id: 'h5', left: '78%', size: 15, duration: '12s', delay: '4.5s', color: 'rgba(244, 114, 182, 0.4)' },
  { id: 'h6', left: '90%', size: 11, duration: '17s', delay: '1s', color: 'rgba(216, 180, 254, 0.35)' },
];

export default function FloatingHearts({ dense = false }) {
  const items = dense
    ? [
        ...HEARTS,
        { id: 'h7', left: '18%', size: 18, duration: '11s', delay: '1.5s', color: 'rgba(249, 168, 212, 0.48)' },
        { id: 'h8', left: '53%', size: 14, duration: '12.5s', delay: '3.8s', color: 'rgba(254, 240, 138, 0.42)' },
        { id: 'h9', left: '84%', size: 17, duration: '13.5s', delay: '5.5s', color: 'rgba(196, 181, 253, 0.44)' },
      ]
    : HEARTS;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {items.map((h) => (
        <svg
          key={h.id}
          width={h.size}
          height={h.size}
          viewBox="0 0 24 24"
          fill={h.color}
          style={{
            position: 'absolute',
            bottom: '-28px',
            left: h.left,
            filter: `drop-shadow(0 0 8px ${h.color})`,
            animation: `heartRise ${h.duration} linear ${h.delay} infinite`,
          }}
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ))}
    </div>
  );
}
