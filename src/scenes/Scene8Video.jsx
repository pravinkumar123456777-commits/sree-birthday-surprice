import { ArrowLeft, ArrowRight, Sparkles, Star } from 'lucide-react';
import { ButterflySvg } from '../components/ButterfliesLayer';
import { SCENE_8_CONTENT } from '../data/content';

/**
 * Page 8 – Transition Interlude before Make A Wish.
 * Preserves the personal video asset in ASSETS.video, while deferring final video
 * playback to Page 10 (after Page 9's Wish) so the video never plays twice.
 */
export default function Scene8Video({ onNext, onBack }) {
  return (
    <section className="dream-card" aria-label="Page 8: Starlight Interlude">
      <div
        style={{
          position: 'relative',
          width: 150,
          height: 110,
          margin: '0 auto 18px',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 10,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(254,240,138,0.28) 0%, rgba(168,85,247,0.2) 55%, transparent 78%)',
            filter: 'blur(8px)',
            animation: 'twinkleGlow 3.6s ease-in-out infinite',
          }}
        />
        <Star
          size={46}
          color="#fef08a"
          fill="rgba(254, 240, 138, 0.35)"
          style={{ animation: 'floatSlow 4.2s ease-in-out infinite' }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: 6,
            top: 8,
            animation: 'butterflyDrift 8.5s ease-in-out infinite',
          }}
        >
          <ButterflySvg size={28} palette={['#fbcfe8', '#f472b6', '#fef08a']} uid="s8-bf" />
        </div>
      </div>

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
        <Sparkles size={14} />
        <span>{SCENE_8_CONTENT.badge}</span>
      </div>

      <h1 className="heading-display heading-lg text-gradient-romantic" style={{ marginBottom: 14 }}>
        {SCENE_8_CONTENT.heading}
      </h1>

      <p className="subtitle-romantic" style={{ margin: '0 auto 12px' }}>
        {SCENE_8_CONTENT.message}
      </p>

      <p
        className="subtitle-romantic"
        style={{ margin: '0 auto', fontSize: '0.94rem', color: '#f9a8d4' }}
      >
        {SCENE_8_CONTENT.submessage}
      </p>

      <div className="scene-nav-row">
        <button type="button" className="btn-romantic btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back
        </button>
        <button type="button" className="btn-romantic btn-primary" onClick={onNext}>
          {SCENE_8_CONTENT.continueLabel}
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
