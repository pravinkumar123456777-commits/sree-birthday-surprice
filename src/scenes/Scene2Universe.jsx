import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { ButterflySvg } from '../components/ButterfliesLayer';
import { SCENE_2_CONTENT } from '../data/content';

const APPEARING_STARS = [
  { top: '12%', left: '16%', size: 4, delay: '0.2s' },
  { top: '20%', right: '18%', size: 5, delay: '0.5s' },
  { top: '38%', left: '8%', size: 3, delay: '0.8s' },
  { top: '42%', right: '10%', size: 4, delay: '1.1s' },
  { top: '76%', left: '22%', size: 5, delay: '1.3s' },
  { top: '72%', right: '20%', size: 3, delay: '1.6s' },
  { top: '16%', left: '52%', size: 4, delay: '0.9s' },
];

export default function Scene2Universe({ onNext, onBack, onBeginStory }) {
  const handleBeginClick = () => {
    if (onBeginStory) {
      onBeginStory();
    } else if (onNext) {
      onNext();
    }
  };
  return (
    <section className="dream-card" aria-label="Page 2: Welcome to Your Universe">
      {/* Gradual Appearing Tiny Stars */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: 'inherit' }}>
        {APPEARING_STARS.map((st, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              top: st.top,
              left: st.left,
              right: st.right,
              width: st.size,
              height: st.size,
              borderRadius: '50%',
              background: idx % 2 === 0 ? '#fef08a' : '#e9d5ff',
              boxShadow: `0 0 ${st.size * 3}px rgba(254, 240, 138, 0.9)`,
              opacity: 0,
              animation: `sceneFadeIn 1.1s ease ${st.delay} forwards, twinkleGlow ${2.8 + idx * 0.3}s ease-in-out ${st.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Moon Rising Animation Centerpiece */}
      <div
        style={{
          position: 'relative',
          width: 204,
          height: 204,
          margin: '0 auto 22px',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 4,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(254,240,138,0.26) 0%, rgba(196,181,253,0.2) 48%, transparent 74%)',
            filter: 'blur(10px)',
            animation: 'moonRise 1.6s cubic-bezier(0.22, 1, 0.36, 1) forwards, twinkleGlow 4.5s ease-in-out 1.6s infinite',
          }}
        />

        <div
          style={{
            position: 'relative',
            width: 118,
            height: 118,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 32% 30%, #fffdf0 0%, #fef08a 40%, #e9d5ff 84%, #c084fc 100%)',
            boxShadow:
              '0 0 46px rgba(254, 240, 138, 0.5), 0 0 88px rgba(192, 132, 252, 0.35)',
            animation: 'moonRise 1.6s cubic-bezier(0.22, 1, 0.36, 1) forwards, floatSlow 5.5s ease-in-out 1.6s infinite',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 28,
              left: 26,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: 'rgba(147, 51, 234, 0.12)',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: 24,
              right: 28,
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: 'rgba(147, 51, 234, 0.1)',
            }}
          />
        </div>

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 14,
            right: 12,
            animation: 'butterflyDrift 8.5s ease-in-out infinite',
          }}
        >
          <ButterflySvg size={34} palette={['#fef08a', '#f472b6', '#e9d5ff']} uid="s2-b1" />
        </div>
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 18,
            left: 10,
            animation: 'butterflyDrift 10s ease-in-out 1.2s infinite',
          }}
        >
          <ButterflySvg size={28} palette={['#e9d5ff', '#c084fc', '#fef08a']} uid="s2-b2" />
        </div>
      </div>

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          color: '#fef08a',
          fontSize: '0.82rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          marginBottom: 10,
        }}
      >
        <Sparkles size={14} />
        <span>{SCENE_2_CONTENT.badge}</span>
      </div>

      <h1 className="heading-display heading-xl text-gradient-romantic" style={{ marginBottom: 14 }}>
        {SCENE_2_CONTENT.heading}
      </h1>

      <p className="subtitle-romantic" style={{ margin: '0 auto 10px' }}>
        {SCENE_2_CONTENT.subtitle}
      </p>

      <div className="scene-nav-row">
        <button type="button" className="btn-romantic btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back
        </button>
        <button type="button" className="btn-romantic btn-primary" onClick={handleBeginClick}>
          {SCENE_2_CONTENT.continueLabel}
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
