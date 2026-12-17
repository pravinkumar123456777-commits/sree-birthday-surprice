import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Gift, Heart, Image as ImageIcon, Sparkles } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { SCENE_3_CONTENT } from '../data/content';
import { burstSparkleConfetti } from '../utils/confetti';

function GiftBoxVisual({ isOpen, onOpen, label }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Tap to open ${label}`}
      style={{
        position: 'relative',
        width: 176,
        height: 176,
        margin: '6px auto 14px',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 10,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(245,208,97,0.34) 0%, rgba(168,85,247,0.28) 52%, transparent 74%)',
          filter: 'blur(10px)',
          animation: 'twinkleGlow 2.6s ease-in-out infinite',
        }}
      />

      {/* 3D Gift Lid */}
      <div
        style={{
          position: 'relative',
          width: 132,
          height: 30,
          borderRadius: '10px 10px 4px 4px',
          background: 'linear-gradient(135deg, #a855f7 0%, #6b21a8 100%)',
          border: '1.5px solid rgba(254, 240, 138, 0.72)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.45)',
          transform: isOpen ? 'translateY(-30px) rotate(-10deg) scale(1.04)' : 'translateY(0)',
          transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          zIndex: 3,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -18,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 2,
          }}
        >
          <span
            style={{
              width: 24,
              height: 18,
              borderRadius: '50% 50% 0 50%',
              border: '3px solid #fef08a',
              background: 'rgba(245, 208, 97, 0.45)',
              transform: 'rotate(-16deg)',
            }}
          />
          <span
            style={{
              width: 24,
              height: 18,
              borderRadius: '50% 50% 50% 0',
              border: '3px solid #fef08a',
              background: 'rgba(245, 208, 97, 0.45)',
              transform: 'rotate(16deg)',
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: 22,
            transform: 'translateX(-50%)',
            background: 'linear-gradient(180deg, #fef08a, #eab308)',
            animation: 'ribbonShimmer 2.8s ease-in-out infinite',
          }}
        />
      </div>

      {/* 3D Gift Base */}
      <div
        style={{
          position: 'relative',
          width: 118,
          height: 92,
          borderRadius: '4px 4px 14px 14px',
          background: 'linear-gradient(160deg, #7e22ce 0%, #4c1d95 65%, #3b0764 100%)',
          border: '1.5px solid rgba(233, 213, 255, 0.45)',
          boxShadow: '0 16px 34px rgba(10, 2, 26, 0.65)',
          overflow: 'hidden',
          zIndex: 2,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '0 auto 0 50%',
            width: 22,
            transform: 'translateX(-50%)',
            background: 'linear-gradient(180deg, #fde047, #ca8a04)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '44%',
            height: 16,
            background: 'linear-gradient(90deg, #fde047, #fef08a, #ca8a04)',
            opacity: 0.92,
          }}
        />
      </div>

      <span
        style={{
          marginTop: 12,
          fontSize: '0.86rem',
          fontWeight: 600,
          color: '#fef08a',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Sparkles size={14} />
        Tap to Open Gift Box
      </span>
    </button>
  );
}

export default function Scene3Gifts({ onNext, onBack }) {
  // Prefer all real discovered photos in public/assets/gifts/ if any were added
  const gifts = useMemo(() => {
    if (ASSETS.giftPhotos && ASSETS.giftPhotos.length > 0) {
      return ASSETS.giftPhotos.map((file, idx) => {
        const template = SCENE_3_CONTENT.gifts[idx] || {};
        return {
          id: file.id,
          label: template.label || `Memory ${idx + 1}`,
          title: template.title || `Special Moment ${idx + 1}`,
          polaroidCaption: template.polaroidCaption || 'Held with love 💜',
          message:
            template.message ||
            'A sweet original photograph wrapped inside your birthday universe.',
          url: file.url,
          exists: true,
          placeholderNote: '',
        };
      });
    }

    return SCENE_3_CONTENT.gifts.map((g) => ({
      ...g,
      url: ASSETS.gifts[g.id]?.url || null,
      exists: Boolean(ASSETS.gifts[g.id]?.exists),
    }));
  }, []);

  const [activeIndex, setActiveIndex] = useState(0);
  const [openedIds, setOpenedIds] = useState({});
  const [openingId, setOpeningId] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});
  const [loadedImages, setLoadedImages] = useState({});

  const currentGift = gifts[activeIndex];
  const isOpened = Boolean(openedIds[currentGift.id]);
  const isOpening = openingId === currentGift.id;
  const hasUsableImage =
    currentGift.exists && Boolean(currentGift.url) && !brokenImages[currentGift.id];

  const handleOpenGift = () => {
    if (isOpened || isOpening) return;
    setOpeningId(currentGift.id);
    burstSparkleConfetti({ x: 0.5, y: 0.48 });

    window.setTimeout(() => {
      setOpenedIds((prev) => ({ ...prev, [currentGift.id]: true }));
      setOpeningId(null);
    }, 450);
  };

  const handleNextGift = () => {
    setActiveIndex((prev) => (prev + 1) % gifts.length);
  };

  const openedCount = Object.keys(openedIds).length;

  return (
    <section className="dream-card" aria-label="Page 3: Your Little Gifts">
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          color: '#fef08a',
          fontSize: '0.82rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        <Gift size={15} />
        <span>
          Gift {activeIndex + 1} of {gifts.length}
        </span>
      </div>

      <h1 className="heading-display heading-lg text-gradient-romantic" style={{ marginBottom: 8 }}>
        {SCENE_3_CONTENT.heading}
      </h1>
      <p className="subtitle-romantic" style={{ margin: '0 auto 20px', fontSize: '0.98rem' }}>
        {SCENE_3_CONTENT.subheading}
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 18,
        }}
      >
        {gifts.map((g, idx) => {
          const active = idx === activeIndex;
          const opened = Boolean(openedIds[g.id]);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="btn-romantic"
              style={{
                padding: '7px 14px',
                fontSize: '0.8rem',
                background: active
                  ? 'linear-gradient(120deg, rgba(244,114,182,0.34), rgba(168,85,247,0.4))'
                  : 'rgba(255,255,255,0.06)',
                color: active ? '#fff' : 'var(--lavender)',
                border: active
                  ? '1px solid rgba(254, 240, 138, 0.55)'
                  : '1px solid rgba(216, 180, 254, 0.2)',
              }}
            >
              {opened ? '✨ ' : '🎁 '}
              {g.label}
            </button>
          );
        })}
      </div>

      {!isOpened ? (
        <div style={{ padding: '12px 0' }}>
          <GiftBoxVisual
            isOpen={isOpening}
            onOpen={handleOpenGift}
            label={currentGift.label}
          />
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            animation: 'sceneFadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Floating Polaroid Frame */}
          <div
            style={{
              background: 'linear-gradient(180deg, #fffaff 0%, #f5ebff 100%)',
              padding: '12px 12px 22px',
              borderRadius: 12,
              width: 'min(100%, 290px)',
              boxShadow:
                '0 18px 45px rgba(8, 2, 20, 0.72), 0 0 28px rgba(245, 208, 97, 0.24)',
              transform: activeIndex % 2 === 0 ? 'rotate(-1.5deg)' : 'rotate(1.5deg)',
              animation: 'floatSlow 5s ease-in-out infinite',
              color: '#2e1065',
            }}
          >
            <div
              style={{
                width: '100%',
                aspectRatio: '4 / 4',
                borderRadius: 8,
                overflow: 'hidden',
                background:
                  'linear-gradient(145deg, #2e1065 0%, #581c87 55%, #831843 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {hasUsableImage ? (
                <>
                  {!loadedImages[currentGift.id] && (
                    <span
                      style={{
                        position: 'absolute',
                        fontSize: '0.8rem',
                        color: '#e9d5ff',
                      }}
                    >
                      Loading photo...
                    </span>
                  )}
                  <img
                    src={currentGift.url}
                    alt={currentGift.title}
                    loading="eager"
                    onLoad={() =>
                      setLoadedImages((prev) => ({ ...prev, [currentGift.id]: true }))
                    }
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [currentGift.id]: true }))
                    }
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      opacity: loadedImages[currentGift.id] ? 1 : 0,
                      transition: 'opacity 0.45s ease',
                    }}
                  />
                </>
              ) : (
                <div
                  style={{
                    padding: 18,
                    textAlign: 'center',
                    color: '#f5d0fe',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: '50%',
                      background: 'rgba(254, 240, 138, 0.16)',
                      border: '1px solid rgba(254, 240, 138, 0.45)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <ImageIcon size={24} color="#fef08a" />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.94rem', color: '#fff' }}>
                    {currentGift.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.88, lineHeight: 1.45 }}>
                    Original photo slot ready!
                    <br />
                    {currentGift.placeholderNote}
                  </div>
                </div>
              )}
            </div>

            <div
              className="script-accent"
              style={{
                marginTop: 12,
                fontSize: '1.35rem',
                color: '#4c1d95',
                lineHeight: 1.2,
              }}
            >
              {currentGift.polaroidCaption}
            </div>
          </div>

          <div
            style={{
              maxWidth: 520,
              padding: '14px 20px',
              borderRadius: 16,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(249, 168, 212, 0.25)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: '#f9a8d4',
                fontWeight: 600,
                fontSize: '0.92rem',
                marginBottom: 6,
              }}
            >
              <Heart size={14} fill="#f472b6" />
              <span>{currentGift.title}</span>
            </div>
            <p className="subtitle-romantic" style={{ fontSize: '0.95rem', margin: 0 }}>
              {currentGift.message}
            </p>
          </div>
        </div>
      )}

      <div className="scene-nav-row">
        <button type="button" className="btn-romantic btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back
        </button>

        <button type="button" className="btn-romantic btn-secondary" onClick={handleNextGift}>
          <Gift size={16} />
          Next Gift 🎁
        </button>

        <button type="button" className="btn-romantic btn-primary" onClick={onNext}>
          {openedCount >= gifts.length ? 'Continue 💜' : 'Continue'}
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
