import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Crown,
  Flower2,
  Heart,
  Moon,
  Smile,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import { ButterflySvg } from '../components/ButterfliesLayer';
import { SCENE_4_CONTENT } from '../data/content';
import { burstSparkleConfetti } from '../utils/confetti';

function CharmIcon({ kind, color }) {
  switch (kind) {
    case 'heart':
      return <Heart size={26} color={color} fill={color} />;
    case 'crown':
      return <Crown size={26} color={color} />;
    case 'sun':
      return <Sun size={26} color={color} />;
    case 'moon':
      return <Moon size={25} color={color} fill="rgba(233, 213, 255, 0.35)" />;
    case 'smile':
      return <Smile size={26} color={color} />;
    case 'butterfly':
      return <ButterflySvg size={28} palette={['#e9d5ff', '#f472b6', '#fef08a']} uid="s4-charm" />;
    case 'blossom':
      return <Flower2 size={26} color={color} />;
    case 'star':
    default:
      return <Star size={26} color={color} fill={color} />;
  }
}

export default function Scene4Adore({ onNext, onBack }) {
  const items = SCENE_4_CONTENT.compliments;
  const [activeId, setActiveId] = useState(items[0].id);
  const [discoveredIds, setDiscoveredIds] = useState({ [items[0].id]: true });

  const activeItem = items.find((item) => item.id === activeId) || items[0];
  const discoveredCount = Object.keys(discoveredIds).length;

  const handleSelectCharm = (item) => {
    setActiveId(item.id);
    if (!discoveredIds[item.id]) {
      setDiscoveredIds((prev) => ({ ...prev, [item.id]: true }));
      burstSparkleConfetti({ x: 0.5, y: 0.5 });
    }
  };

  return (
    <section
      className="dream-card"
      style={{ maxWidth: 880 }}
      aria-label="Page 4: Little Things I Adore About You"
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          color: '#fef08a',
          fontSize: '0.82rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        <Sparkles size={14} />
        <span>
          Magical Charms · {discoveredCount} / {items.length} Opened
        </span>
      </div>

      <h1 className="heading-display heading-lg text-gradient-romantic" style={{ marginBottom: 8 }}>
        {SCENE_4_CONTENT.heading}
      </h1>
      <p className="subtitle-romantic" style={{ margin: '0 auto 22px', fontSize: '0.96rem' }}>
        {SCENE_4_CONTENT.subheading}
      </p>

      {/* Interactive Constellation of Magical Objects */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 12,
          marginBottom: 22,
        }}
      >
        {items.map((item, idx) => {
          const isSelected = item.id === activeId;
          const isDiscovered = Boolean(discoveredIds[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectCharm(item)}
              aria-pressed={isSelected}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '14px 10px',
                minHeight: 102,
                borderRadius: 20,
                background: isSelected
                  ? 'linear-gradient(145deg, rgba(244,114,182,0.28), rgba(147,51,234,0.34))'
                  : isDiscovered
                    ? 'rgba(255, 255, 255, 0.08)'
                    : 'rgba(255, 255, 255, 0.04)',
                border: isSelected
                  ? '1.5px solid rgba(254, 240, 138, 0.8)'
                  : '1px solid rgba(216, 180, 254, 0.24)',
                boxShadow: isSelected
                  ? `0 0 26px ${item.accent}44, 0 10px 24px rgba(8, 2, 20, 0.5)`
                  : '0 6px 18px rgba(8, 2, 20, 0.3)',
                color: '#fff',
                cursor: 'pointer',
                transition: 'transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease',
                transform: isSelected ? 'translateY(-3px) scale(1.02)' : 'none',
                animation: `floatSlow ${4.5 + (idx % 3) * 0.6}s ease-in-out ${idx * 0.18}s infinite`,
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  background: isSelected
                    ? 'rgba(254, 240, 138, 0.18)'
                    : 'rgba(196, 181, 253, 0.12)',
                  boxShadow: isSelected ? `0 0 20px ${item.accent}66` : 'none',
                }}
              >
                <CharmIcon kind={item.kind} color={item.accent} />
              </div>

              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  lineHeight: 1.25,
                  color: isSelected ? '#fef08a' : 'var(--lavender-soft)',
                }}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Glass-Style Message Reveal Card */}
      <div
        key={activeItem.id}
        role="region"
        aria-live="polite"
        style={{
          position: 'relative',
          maxWidth: 640,
          margin: '0 auto',
          padding: '22px 22px',
          borderRadius: 22,
          background:
            'linear-gradient(145deg, rgba(255, 255, 255, 0.11), rgba(147, 51, 234, 0.22))',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1.5px solid rgba(254, 240, 138, 0.48)',
          boxShadow: '0 16px 38px rgba(8, 2, 22, 0.55), 0 0 28px rgba(244, 114, 182, 0.2)',
          animation: 'sceneFadeIn 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: activeItem.accent,
            fontWeight: 700,
            fontSize: '1.05rem',
            marginBottom: 10,
          }}
        >
          <CharmIcon kind={activeItem.kind} color={activeItem.accent} />
          <span>{activeItem.title}</span>
        </div>

        <p
          className="heading-display"
          style={{
            margin: 0,
            fontSize: 'clamp(1.22rem, 2.8vw, 1.55rem)',
            lineHeight: 1.45,
            color: '#fffaff',
            fontWeight: 600,
          }}
        >
          “{activeItem.message}”
        </p>
      </div>

      <div className="scene-nav-row">
        <button type="button" className="btn-romantic btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back
        </button>
        <button type="button" className="btn-romantic btn-primary" onClick={onNext}>
          Continue
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
