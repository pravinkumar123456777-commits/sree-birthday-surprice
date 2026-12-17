import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, Image as ImageIcon, Moon } from 'lucide-react';
import { ButterflySvg } from '../components/ButterfliesLayer';
import { ASSETS } from '../config/assets';
import { SCENE_6_CONTENT } from '../data/content';

const PETALS = [
  { left: '10%', size: 12, duration: '7.5s', delay: '0s' },
  { left: '24%', size: 10, duration: '8.8s', delay: '1.2s' },
  { left: '38%', size: 14, duration: '7.2s', delay: '2.4s' },
  { left: '54%', size: 11, duration: '9.1s', delay: '0.6s' },
  { left: '70%', size: 13, duration: '8.2s', delay: '1.9s' },
  { left: '86%', size: 10, duration: '7.9s', delay: '3.1s' },
];

const STARS = [
  { top: '12%', left: '14%', delay: '0.2s' },
  { top: '18%', left: '36%', delay: '0.5s' },
  { top: '10%', right: '26%', delay: '0.8s' },
  { top: '22%', right: '12%', delay: '1.1s' },
  { top: '30%', left: '22%', delay: '1.4s' },
];

export default function Scene6FatherDaughter({ onNext, onBack }) {
  const [imageBroken, setImageBroken] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showSecondLine, setShowSecondLine] = useState(false);

  const hasPhoto =
    ASSETS.fatherDaughterMoon.exists &&
    Boolean(ASSETS.fatherDaughterMoon.url) &&
    !imageBroken;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowSecondLine(true);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section
      className="dream-card"
      style={{
        maxWidth: 820,
        overflow: 'hidden',
        background:
          'linear-gradient(170deg, rgba(16, 6, 36, 0.88) 0%, rgba(28, 9, 54, 0.82) 100%)',
      }}
      aria-label="Page 6: Under The Same Moon"
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          color: '#fef08a',
          fontSize: '0.82rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: 12,
        }}
      >
        <Moon size={14} fill="#fef08a" />
        <span>{SCENE_6_CONTENT.heading}</span>
      </div>

      {/* Cinematic Night Sky + Rising Moon + Clouds + Original Photo Stage */}
      <div
        style={{
          position: 'relative',
          width: 'min(100%, 540px)',
          margin: '0 auto 22px',
          borderRadius: 22,
          overflow: 'hidden',
          border: '1.5px solid rgba(254, 240, 138, 0.34)',
          background:
            'radial-gradient(circle at 50% 25%, rgba(168,85,247,0.34) 0%, #120525 72%, #070212 100%)',
          boxShadow:
            '0 22px 54px rgba(6, 2, 16, 0.78), 0 0 38px rgba(244, 114, 182, 0.18)',
          minHeight: hasPhoto ? 200 : 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Appearing Tiny Stars */}
        {STARS.map((st, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: st.top,
              left: st.left,
              right: st.right,
              width: 3,
              height: 3,
              borderRadius: '50%',
              background: '#fef08a',
              boxShadow: '0 0 8px #fef08a',
              opacity: 0,
              animation: `sceneFadeIn 0.8s ease ${st.delay} forwards, twinkleGlow 3s ease-in-out ${st.delay} infinite`,
              zIndex: 2,
            }}
          />
        ))}

        {/* Soft Glowing Rising Moon Backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 16,
            right: 26,
            width: 68,
            height: 68,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 35% 35%, #fffef2 0%, #fef08a 55%, rgba(233,213,255,0.4) 100%)',
            boxShadow: '0 0 40px rgba(254, 240, 138, 0.5)',
            animation: 'moonRise 1.7s ease-out forwards',
            zIndex: 1,
            opacity: hasPhoto ? 0.55 : 0.9,
          }}
        />

        {/* Gentle Drifting Clouds */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 28,
            left: '10%',
            width: 110,
            height: 26,
            borderRadius: 999,
            background: 'rgba(233, 213, 255, 0.12)',
            filter: 'blur(8px)',
            animation: 'cloudDrift 10s ease-in-out infinite',
            zIndex: 2,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 52,
            right: '14%',
            width: 130,
            height: 28,
            borderRadius: 999,
            background: 'rgba(249, 168, 212, 0.1)',
            filter: 'blur(9px)',
            animation: 'cloudDrift 12s ease-in-out 1.5s infinite',
            zIndex: 2,
          }}
        />

        {/* Original Supplied Father-Daughter Moon Photograph OR Clear Request */}
        {hasPhoto ? (
          <div
            style={{
              position: 'relative',
              zIndex: 3,
              width: '100%',
              animation: 'sceneFadeIn 1.8s ease forwards',
            }}
          >
            {!imageLoaded && (
              <div style={{ padding: 40, color: '#e9d5ff', fontSize: '0.88rem' }}>
                Loading original photograph...
              </div>
            )}
            <img
              src={ASSETS.fatherDaughterMoon.url}
              alt="Father and daughter under a glowing moon near pink cherry blossoms"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageBroken(true)}
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: 440,
                objectFit: 'cover',
                display: 'block',
                opacity: imageLoaded ? 1 : 0,
                transition: 'opacity 0.9s ease',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(circle at 50% 45%, transparent 58%, rgba(16, 6, 36, 0.45) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        ) : (
          <div
            style={{
              position: 'relative',
              zIndex: 3,
              padding: '32px 24px',
              textAlign: 'center',
              maxWidth: 420,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: '50%',
                background: 'rgba(249, 168, 212, 0.16)',
                border: '1px solid rgba(254, 240, 138, 0.5)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <ImageIcon size={26} color="#fef08a" />
            </div>
            <h2 className="heading-display" style={{ fontSize: '1.38rem', margin: 0, color: '#fff' }}>
              {SCENE_6_CONTENT.missingImageTitle}
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.55, color: 'var(--lavender-soft)' }}>
              {SCENE_6_CONTENT.missingImageHint}
            </p>
          </div>
        )}

        {/* Falling Pink Cherry Blossom Petals */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 4,
            overflow: 'hidden',
          }}
        >
          {PETALS.map((p, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                top: -16,
                left: p.left,
                width: p.size,
                height: p.size * 0.72,
                borderRadius: '65% 35% 65% 35%',
                background:
                  idx % 2 === 0
                    ? 'linear-gradient(135deg, #fbcfe8, #f472b6)'
                    : 'linear-gradient(135deg, #fde8f3, #f9a8d4)',
                boxShadow: '0 0 8px rgba(244, 114, 182, 0.55)',
                animation: `petalFall ${p.duration} linear ${p.delay} infinite`,
              }}
            />
          ))}

          {/* Gentle Butterfly */}
          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: 16,
              animation: 'butterflyDrift 9s ease-in-out infinite',
            }}
          >
            <ButterflySvg size={28} palette={['#fbcfe8', '#f472b6', '#fef08a']} uid="s6-bf" />
          </div>
        </div>
      </div>

      {/* Exact Bold Dialogue + Fade Dialogue */}
      <blockquote
        className="heading-display heading-md"
        style={{
          margin: '0 auto 14px',
          maxWidth: 650,
          fontWeight: 700,
          color: '#ffffff',
          textShadow: '0 2px 20px rgba(249, 168, 212, 0.35)',
          lineHeight: 1.32,
        }}
      >
        “{SCENE_6_CONTENT.boldDialogue}”
      </blockquote>

      <p
        className="subtitle-romantic"
        style={{
          margin: '0 auto',
          fontSize: '1.04rem',
          color: '#fef08a',
          opacity: showSecondLine ? 1 : 0,
          transform: showSecondLine ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 1.1s ease, transform 1.1s ease',
        }}
      >
        <Heart
          size={14}
          fill="#f472b6"
          color="#f472b6"
          style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }}
        />
        {SCENE_6_CONTENT.fadeDialogue}
      </p>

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
