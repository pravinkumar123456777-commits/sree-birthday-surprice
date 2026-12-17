import { useRef, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { SCENE_1_CONTENT } from '../data/content';
import { burstSparkleConfetti } from '../utils/confetti';

export default function Scene1Question({ onAccept }) {
  const arenaRef = useRef(null);
  const yesBtnRef = useRef(null);
  const noBtnRef = useRef(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [accepted, setAccepted] = useState(false);

  // Moves ONLY when the user actually clicks or taps NO (never on hover)
  const dodgeNoButton = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const arena = arenaRef.current;
    const yesBtn = yesBtnRef.current;
    const noBtn = noBtnRef.current;

    if (arena && noBtn) {
      const pad = 10;
      const baseLeft = noBtn.offsetLeft;
      const baseTop = noBtn.offsetTop;
      const btnW = noBtn.offsetWidth;
      const btnH = noBtn.offsetHeight;

      const minX = pad - baseLeft;
      const maxX = Math.max(minX, arena.clientWidth - pad - btnW - baseLeft);
      const minY = pad - baseTop;
      const maxY = Math.max(minY, arena.clientHeight - pad - btnH - baseTop);

      const yesBox = yesBtn
        ? {
            left: yesBtn.offsetLeft - 10,
            top: yesBtn.offsetTop - 10,
            right: yesBtn.offsetLeft + yesBtn.offsetWidth + 10,
            bottom: yesBtn.offsetTop + yesBtn.offsetHeight + 10,
          }
        : null;

      let chosen = null;
      for (let attempt = 0; attempt < 24; attempt++) {
        const candX = Math.round(minX + Math.random() * (maxX - minX));
        const candY = Math.round(minY + Math.random() * (maxY - minY));

        const absLeft = baseLeft + candX;
        const absTop = baseTop + candY;
        const overlapsYes =
          yesBox &&
          absLeft < yesBox.right &&
          absLeft + btnW > yesBox.left &&
          absTop < yesBox.bottom &&
          absTop + btnH > yesBox.top;

        const movedEnough = Math.hypot(candX - noOffset.x, candY - noOffset.y) >= 38;

        if (!overlapsYes && movedEnough) {
          chosen = { x: candX, y: candY };
          break;
        }
        if (!overlapsYes && !chosen) {
          chosen = { x: candX, y: candY };
        }
      }

      if (!chosen) {
        chosen = {
          x: Math.round(noOffset.x - minX > maxX - noOffset.x ? minX : maxX),
          y: Math.round(maxY),
        };
      }

      setNoOffset(chosen);
    } else {
      setNoOffset((prev) => ({
        x: prev.x >= 0 ? -48 : 48,
        y: prev.y >= 0 ? -24 : 24,
      }));
    }

    setDodgeCount((c) => c + 1);
  };

  const handleYesClick = () => {
    if (accepted) return;
    setAccepted(true);
    burstSparkleConfetti({ x: 0.5, y: 0.55 });
    onAccept();
  };

  const hintText =
    dodgeCount > 0
      ? SCENE_1_CONTENT.dodgeHints[(dodgeCount - 1) % SCENE_1_CONTENT.dodgeHints.length]
      : 'Tap carefully... a little universe is waiting ✨';

  return (
    <section className="dream-card" aria-label="Page 1: The Suspense">
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 14px',
          borderRadius: 999,
          background: 'rgba(244, 114, 182, 0.14)',
          border: '1px solid rgba(249, 168, 212, 0.35)',
          color: '#fbcfe8',
          fontSize: '0.82rem',
          fontWeight: 600,
          marginBottom: 20,
        }}
      >
        <Sparkles size={14} color="#fef08a" />
        <span>{SCENE_1_CONTENT.badge}</span>
      </div>

      <div
        style={{
          width: 76,
          height: 76,
          margin: '0 auto 22px',
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: 'radial-gradient(circle, rgba(244,114,182,0.36), rgba(168,85,247,0.16))',
          boxShadow: '0 0 36px rgba(244, 114, 182, 0.42)',
          animation: 'floatSlow 4.2s ease-in-out infinite',
        }}
      >
        <Heart size={36} color="#fbcfe8" fill="#f472b6" />
      </div>

      <h1 className="heading-display heading-xl text-gradient-romantic" style={{ marginBottom: 14 }}>
        {SCENE_1_CONTENT.question}
      </h1>

      <p
        className="subtitle-romantic"
        style={{
          margin: '0 auto 24px',
          fontSize: '0.96rem',
          color: dodgeCount > 0 ? '#fef08a' : 'var(--text-secondary)',
          transition: 'color 0.25s ease',
        }}
      >
        {hintText}
      </p>

      <div
        ref={arenaRef}
        style={{
          position: 'relative',
          minHeight: 168,
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          padding: '24px 12px',
          overflow: 'hidden',
        }}
      >
        <button
          ref={yesBtnRef}
          type="button"
          className="btn-romantic btn-primary"
          onClick={handleYesClick}
          style={{
            minWidth: 144,
            fontSize: '1.08rem',
            padding: '14px 34px',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {SCENE_1_CONTENT.yesLabel}
        </button>

        <button
          ref={noBtnRef}
          type="button"
          className="btn-romantic btn-secondary"
          onClick={dodgeNoButton}
          style={{
            minWidth: 124,
            transform: `translate3d(${noOffset.x}px, ${noOffset.y}px, 0)`,
            transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
            position: 'relative',
            zIndex: 5,
          }}
        >
          {SCENE_1_CONTENT.noLabel}
        </button>
      </div>
    </section>
  );
}
