import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { ButterflySvg } from '../components/ButterfliesLayer';
import { SCENE_5_CONTENT } from '../data/content';

const HIGHLIGHT_RULES = [
  { text: 'Happy Birthday di!', color: '#be185d', bg: 'rgba(244, 114, 182, 0.16)' },
  { text: 'Happy Birthday my Princess!', color: '#92400e', bg: 'rgba(245, 158, 11, 0.18)' },
  { text: 'Never stop being you!', color: '#be185d', bg: 'rgba(244, 114, 182, 0.16)' },
  { text: 'romba special', color: '#92400e', bg: 'rgba(245, 158, 11, 0.16)' },
  { text: 'Un smile', color: '#be185d', bg: 'rgba(244, 114, 182, 0.14)' },
  { text: 'un kindness', color: '#92400e', bg: 'rgba(245, 158, 11, 0.14)' },
  { text: 'special you are to me', color: '#be185d', bg: 'rgba(244, 114, 182, 0.14)' },
  { text: 'lots of love!', color: '#be185d', bg: 'rgba(244, 114, 182, 0.16)' },
  { text: 'Sree!', color: '#9d174d', bg: 'rgba(244, 114, 182, 0.14)' },
];

function renderHighlightedLine(line) {
  let parts = [line];

  for (const rule of HIGHLIGHT_RULES) {
    const nextParts = [];
    for (const part of parts) {
      if (typeof part !== 'string') {
        nextParts.push(part);
        continue;
      }
      const idx = part.indexOf(rule.text);
      if (idx === -1) {
        nextParts.push(part);
      } else {
        if (idx > 0) nextParts.push(part.slice(0, idx));
        nextParts.push(
          <span
            key={`${rule.text}-${idx}-${nextParts.length}`}
            style={{
              color: rule.color,
              background: rule.bg,
              padding: '1px 5px',
              borderRadius: 6,
              fontWeight: 700,
            }}
          >
            {rule.text}
          </span>
        );
        if (idx + rule.text.length < part.length) {
          nextParts.push(part.slice(idx + rule.text.length));
        }
      }
    }
    parts = nextParts;
  }

  return parts;
}

export default function Scene5Letter({ onNext, onBack }) {
  const lines = SCENE_5_CONTENT.lines;
  const fullText = useMemo(() => lines.join('\n'), [lines]);
  const [typedCount, setTypedCount] = useState(0);

  const isDoneTyping = typedCount >= fullText.length;

  useEffect(() => {
    if (isDoneTyping) return undefined;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(fullText.length, prev + 2));
    }, 26);

    return () => window.clearTimeout(timer);
  }, [isDoneTyping, typedCount, fullText.length]);

  const visibleLines = useMemo(() => {
    const slice = fullText.slice(0, typedCount);
    return slice.split('\n');
  }, [fullText, typedCount]);

  return (
    <section
      className="dream-card"
      style={{ maxWidth: 780, position: 'relative' }}
      aria-label="Page 5: My Letter To You"
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          color: '#f9a8d4',
          fontSize: '0.82rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        <Heart size={14} fill="#f472b6" />
        <span>From My Heart</span>
      </div>

      <h1 className="heading-display heading-lg text-gradient-romantic" style={{ marginBottom: 18 }}>
        {SCENE_5_CONTENT.heading}
      </h1>

      {/* Large Open Cream Paper Letter with Golden Border */}
      <div
        style={{
          position: 'relative',
          textAlign: 'left',
          padding: 'clamp(22px, 4.2vw, 38px)',
          borderRadius: 20,
          background:
            'radial-gradient(circle at 85% 15%, rgba(254, 240, 138, 0.28), transparent 48%), linear-gradient(170deg, #fffaf2 0%, #fcf2e3 55%, #f7e8d4 100%)',
          color: '#34164d',
          border: '2px solid rgba(212, 175, 55, 0.72)',
          boxShadow:
            '0 24px 58px rgba(8, 2, 22, 0.72), 0 0 36px rgba(245, 208, 97, 0.25), inset 0 0 30px rgba(212, 175, 55, 0.14)',
          maxWidth: 660,
          margin: '0 auto',
        }}
      >
        {/* Subtle Horizontal Paper Ruling */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 14,
            borderRadius: 12,
            border: '1px solid rgba(212, 175, 55, 0.34)',
            pointerEvents: 'none',
          }}
        />

        {/* Pink Butterfly Flying Out After Typing Finishes (Positioned above/outside text) */}
        {isDoneTyping && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -18,
              right: 24,
              pointerEvents: 'none',
              animation: 'butterflyFlyOut 4.4s ease-in-out infinite',
              zIndex: 4,
            }}
          >
            <ButterflySvg size={38} palette={['#fbcfe8', '#f472b6', '#fef08a']} uid="s5-pink-fly" />
          </div>
        )}

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 13,
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.06rem, 2.5vw, 1.26rem)',
            lineHeight: 1.58,
            fontWeight: 600,
            minHeight: 280,
          }}
        >
          {visibleLines.map((line, index) => {
            const isCurrentLine = !isDoneTyping && index === visibleLines.length - 1;
            return (
              <p key={index} style={{ margin: 0 }}>
                {renderHighlightedLine(line)}
                {isCurrentLine && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 2,
                      height: '1.05em',
                      background: '#be185d',
                      marginLeft: 3,
                      verticalAlign: 'text-bottom',
                    }}
                  />
                )}
              </p>
            );
          })}

          {isDoneTyping && (
            <div
              style={{
                marginTop: 10,
                paddingTop: 14,
                borderTop: '1px dashed rgba(190, 24, 93, 0.28)',
                textAlign: 'center',
                animation: 'sceneFadeIn 0.7s ease forwards',
              }}
            >
              <span
                className="script-accent"
                style={{
                  fontSize: 'clamp(1.55rem, 3.6vw, 2.05rem)',
                  color: '#be185d',
                }}
              >
                {SCENE_5_CONTENT.finalLine}
              </span>
            </div>
          )}
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: 16,
          }}
        >
          {!isDoneTyping ? (
            <button
              type="button"
              onClick={() => setTypedCount(fullText.length)}
              style={{
                border: '1px solid rgba(190, 24, 93, 0.28)',
                background: 'rgba(244, 114, 182, 0.12)',
                color: '#831843',
                borderRadius: 999,
                padding: '6px 14px',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Sparkles size={12} style={{ display: 'inline', marginRight: 5 }} />
              Show Full Letter
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setTypedCount(0)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                border: '1px solid rgba(190, 24, 93, 0.28)',
                background: 'rgba(244, 114, 182, 0.1)',
                color: '#831843',
                borderRadius: 999,
                padding: '6px 14px',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={13} />
              Replay Letter
            </button>
          )}
        </div>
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
