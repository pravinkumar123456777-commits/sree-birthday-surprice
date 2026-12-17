import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Film,
  Heart,
  Image as ImageIcon,
} from 'lucide-react';
import { ButterflySvg } from '../components/ButterfliesLayer';
import FinalVideoPlayer from '../components/FinalVideoPlayer';
import { ASSETS } from '../config/assets';
import { SCENE_10_CONTENT } from '../data/content';
import { burstSparkleConfetti } from '../utils/confetti';

export default function Scene10Finale({
  onBack,
  onVideoPlayingChange,
  onPermanentEnding,
}) {
  // Phases: 'note' -> 'video' -> 'ending'
  const [phase, setPhase] = useState('note');
  const [noteBroken, setNoteBroken] = useState(false);
  const [noteLoaded, setNoteLoaded] = useState(false);
  const [photoBroken, setPhotoBroken] = useState(false);

  // Ending sequence steps: 'blackIn' -> 'combinedIn' -> 'combinedOut' -> 'blackFinal'
  const [endingStep, setEndingStep] = useState('blackIn');

  const hasNoteImage =
    ASSETS.finalNoteImage.exists && Boolean(ASSETS.finalNoteImage.url) && !noteBroken;
  const hasFinalPhoto =
    ASSETS.finalPhoto.exists && Boolean(ASSETS.finalPhoto.url) && !photoBroken;

  useEffect(() => {
    burstSparkleConfetti({ x: 0.5, y: 0.45 });
  }, []);

  useEffect(() => {
    if (phase === 'note') {
      if (onVideoPlayingChange) onVideoPlayingChange(false);
      return undefined;
    }

    if (phase === 'ending') {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      if (onPermanentEnding) onPermanentEnding();
      setEndingStep('blackIn');

      // 1. Start on pure black screen (~1.3s)
      const t1 = window.setTimeout(() => setEndingStep('combinedIn'), 1300);
      // 2-3. Combined photo + dialogue fade in (~1.4s) & stay visible ~5.5s
      const t2 = window.setTimeout(() => setEndingStep('combinedOut'), 8200);
      // 4-5. Combined photo + dialogue fade out together (~1.8s) -> permanent black
      const t3 = window.setTimeout(() => setEndingStep('blackFinal'), 10000);

      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }

    return undefined;
  }, [phase, onVideoPlayingChange, onPermanentEnding]);

  const handleOpenVideo = () => {
    if (onVideoPlayingChange) onVideoPlayingChange(true);
    setPhase('video');
  };

  return (
    <section
      className="dream-card"
      style={{
        maxWidth: 840,
        background:
          'linear-gradient(155deg, rgba(36, 12, 72, 0.8) 0%, rgba(16, 5, 36, 0.9) 100%)',
      }}
      aria-label="Page 10: The Final Romantic Moment"
    >
      {/* A. Initial Page 10 Screen: ONLY final-letter.jpg + existing design + Watch Your Personal Video */}
      {phase === 'note' && (
        <div style={{ animation: 'sceneFadeIn 0.7s ease' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              color: '#fef08a',
              fontSize: '0.82rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            <Heart size={14} fill="#f472b6" color="#f472b6" />
            <span>{SCENE_10_CONTENT.heading}</span>
          </div>

          <div
            style={{
              position: 'relative',
              maxWidth: 460,
              margin: '0 auto 22px',
              padding: 14,
              borderRadius: 24,
              background:
                'linear-gradient(145deg, rgba(254, 240, 138, 0.25), rgba(212, 175, 55, 0.14), rgba(244, 114, 182, 0.18))',
              border: '2px solid rgba(254, 240, 138, 0.62)',
              boxShadow:
                '0 0 42px rgba(245, 208, 97, 0.34), 0 22px 50px rgba(6, 2, 16, 0.72)',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: -16,
                right: 12,
                animation: 'butterflyDrift 8.5s ease-in-out infinite',
                zIndex: 4,
              }}
            >
              <ButterflySvg size={32} palette={['#fbcfe8', '#f472b6', '#fef08a']} uid="s10-note-bf" />
            </div>

            {hasNoteImage ? (
              <div
                style={{
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: '#fffaf2',
                }}
              >
                {!noteLoaded && (
                  <div style={{ padding: 36, color: '#581c87', fontSize: '0.86rem' }}>
                    Loading note artwork...
                  </div>
                )}
                <img
                  src={ASSETS.finalNoteImage.url}
                  alt="Pink handwritten note on a glowing golden envelope"
                  onLoad={() => setNoteLoaded(true)}
                  onError={() => setNoteBroken(true)}
                  style={{
                    width: '100%',
                    maxHeight: 420,
                    objectFit: 'contain',
                    display: 'block',
                    opacity: noteLoaded ? 1 : 0,
                    transition: 'opacity 0.6s ease',
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  borderRadius: 16,
                  padding: '28px 20px',
                  background:
                    'linear-gradient(160deg, rgba(251, 207, 232, 0.18), rgba(88, 28, 135, 0.45))',
                  border: '1px dashed rgba(254, 240, 138, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <ImageIcon size={28} color="#fef08a" />
                <strong style={{ color: '#fff', fontSize: '1rem' }}>
                  {SCENE_10_CONTENT.missingNoteTitle}
                </strong>
                <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.5, color: 'var(--lavender-soft)' }}>
                  {SCENE_10_CONTENT.missingNoteHint}
                </p>
              </div>
            )}
          </div>

          <blockquote
            className="heading-display heading-md text-gradient-romantic"
            style={{
              margin: '0 auto',
              maxWidth: 660,
              lineHeight: 1.38,
              fontStyle: 'italic',
            }}
          >
            “{SCENE_10_CONTENT.noteMessage}” ❤️
          </blockquote>

          <div className="scene-nav-row">
            <button type="button" className="btn-romantic btn-ghost" onClick={onBack}>
              <ArrowLeft size={16} />
              Back
            </button>
            <button
              type="button"
              className="btn-romantic btn-primary"
              onClick={handleOpenVideo}
            >
              <Film size={16} />
              Watch Your Personal Video
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}

      {/* B. Full-Screen Personal Video Playback */}
      {phase === 'video' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Personal Birthday Video"
            style={{
              position: 'fixed',
              inset: 0,
              width: '100vw',
              height: '100dvh',
              zIndex: 9500,
              backgroundColor: '#000000',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
              <FinalVideoPlayer
                missingTitle={SCENE_10_CONTENT.missingVideoTitle}
                missingHint={SCENE_10_CONTENT.missingVideoHint}
                autoPlayOnMount
                fullScreenCinema
                onVideoStart={() => {
                  if (onVideoPlayingChange) onVideoPlayingChange(true);
                }}
                onVideoEnded={() => {
                  setPhase('ending');
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '10px 16px max(12px, env(safe-area-inset-bottom, 12px))',
                background: 'rgba(0, 0, 0, 0.88)',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <button
                type="button"
                className="btn-romantic btn-ghost"
                onClick={() => setPhase('note')}
              >
                <ArrowLeft size={15} />
                Back to Note
              </button>

              <button
                type="button"
                className="btn-romantic btn-secondary"
                onClick={() => setPhase('ending')}
              >
                Continue
                <ArrowRight size={16} />
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* C. Post-Video Final Composition: Pure Black -> Combined Photo + Dialogue Fade-In -> 5-6s -> Combined Fade-Out -> Permanent Pure Black */}
      {phase === 'ending' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Final Ending Message"
            style={{
              position: 'fixed',
              inset: 0,
              width: '100vw',
              height: '100dvh',
              zIndex: 9999,
              backgroundColor: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              animation: 'pureBlackFadeIn 0.9s ease forwards',
            }}
          >
            {endingStep !== 'blackFinal' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  maxWidth: 580,
                  width: '100%',
                  gap: 20,
                  opacity: endingStep === 'combinedIn' ? 1 : 0,
                  transition:
                    endingStep === 'combinedIn'
                      ? 'opacity 1.5s ease-in-out'
                      : 'opacity 1.8s ease-in-out',
                  pointerEvents: 'none',
                }}
              >
                {hasFinalPhoto && (
                  <div
                    style={{
                      padding: 6,
                      borderRadius: 20,
                      background:
                        'linear-gradient(145deg, rgba(254, 240, 138, 0.25), rgba(244, 114, 182, 0.18))',
                      border: '1px solid rgba(254, 240, 138, 0.4)',
                      boxShadow:
                        '0 0 40px rgba(244, 114, 182, 0.22), 0 18px 46px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    <img
                      src={ASSETS.finalPhoto.url}
                      alt="Knight and princess standing together"
                      onError={() => setPhotoBroken(true)}
                      style={{
                        display: 'block',
                        width: 'auto',
                        maxWidth: 'min(82vw, 340px)',
                        maxHeight: 'min(44dvh, 330px)',
                        objectFit: 'contain',
                        borderRadius: 15,
                      }}
                    />
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <p
                    className="heading-display"
                    style={{
                      margin: '0 0 10px',
                      fontSize: 'clamp(1.4rem, 3.9vw, 2.15rem)',
                      color: '#fffaff',
                      lineHeight: 1.32,
                      fontWeight: 500,
                    }}
                  >
                    And if I could choose again…
                  </p>
                  <p
                    className="heading-display"
                    style={{
                      margin: '0 0 18px',
                      fontSize: 'clamp(1.55rem, 4.4vw, 2.4rem)',
                      color: '#fbcfe8',
                      lineHeight: 1.32,
                      fontWeight: 600,
                    }}
                  >
                    I'd still choose you. ❤️
                  </p>
                  <p
                    className="script-accent"
                    style={{
                      margin: 0,
                      fontSize: 'clamp(1.45rem, 3.6vw, 2.05rem)',
                      color: '#fef08a',
                    }}
                  >
                    — Pravin
                  </p>
                </div>
              </div>
            )}
          </div>,
          document.body
        )}
    </section>
  );
}
