import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  RefreshCw,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import { SCENE_9_CONTENT } from '../data/content';
import { burstSparkleConfetti } from '../utils/confetti';

const SKY_TWINKLES = Array.from({ length: 24 }, (_, i) => ({
  top: `${((i * 19 + 7) % 86) + 5}%`,
  left: `${((i * 31 + 11) % 90) + 4}%`,
  size: (i % 3) + 1.5,
  delay: `${(i % 6) * 0.4}s`,
}));

export default function Scene9Wish({ onNext, onBack }) {
  const [wishText, setWishText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const handleSendWish = async (e) => {
    e.preventDefault();
    if (status === 'sending' || status === 'sent') return;

    const trimmed = wishText.trim();
    if (!trimmed) {
      setStatus('error');
      setErrorMessage('Please write your birthday wish before sending it to the stars ✨');
      return;
    }

    setStatus('sending');
    setErrorMessage('');

    try {
      const response = await fetch('/api/send-wish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wishText: trimmed,
          submittedAt: new Date().toISOString(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        setStatus('error');
        setErrorMessage(
          data.error ||
            'Could not send your wish email right now. Please check server email configuration.'
        );
        return;
      }

      setStatus('sent');
      burstSparkleConfetti({ x: 0.5, y: 0.4 });
    } catch {
      setStatus('error');
      setErrorMessage('Network error while sending your wish. Please try again.');
    }
  };

  return (
    <section
      className="dream-card"
      style={{ overflow: 'hidden' }}
      aria-label="Page 9: Send My Wish"
    >
      {/* Starry Night Sky + Shooting Stars + Wish Star Ascent */}
      <div
        aria-hidden="true"
        style={{
          position: 'relative',
          height: 146,
          width: '100%',
          marginBottom: 14,
          overflow: 'hidden',
          borderRadius: 18,
          background:
            'radial-gradient(circle at 50% 60%, rgba(168,85,247,0.24) 0%, rgba(10,3,24,0.8) 82%)',
          border: '1px solid rgba(216, 180, 254, 0.2)',
        }}
      >
        {SKY_TWINKLES.map((s, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              borderRadius: '50%',
              background: idx % 3 === 0 ? '#fef08a' : '#fff',
              animation: `twinkleGlow ${2.4 + (idx % 4) * 0.5}s ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}

        {[
          { top: '24%', delay: '0s', duration: '3.6s' },
          { top: '54%', delay: '1.8s', duration: '4.2s' },
        ].map((star, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              top: star.top,
              left: 0,
              width: 110,
              height: 2,
              background: 'linear-gradient(90deg, transparent 0%, #fef08a 65%, #ffffff 100%)',
              boxShadow: '0 0 12px #fef08a',
              borderRadius: 999,
              animation: `shootingStarStreak ${star.duration} ease-in ${star.delay} infinite`,
            }}
          />
        ))}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background:
                status === 'sent'
                  ? 'radial-gradient(circle, rgba(254,240,138,0.6), rgba(244,114,182,0.24))'
                  : 'radial-gradient(circle, rgba(233,213,255,0.28), transparent)',
              display: 'grid',
              placeItems: 'center',
              animation:
                status === 'sent'
                  ? 'wishStarAscend 1.8s cubic-bezier(0.22, 1, 0.36, 1) forwards'
                  : 'floatSlow 4s ease-in-out infinite',
            }}
          >
            <Star
              size={30}
              color="#fef08a"
              fill={status === 'sent' ? '#fef08a' : 'rgba(254,240,138,0.35)'}
            />
          </div>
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
        <span>Wishing On Stars</span>
      </div>

      <h1 className="heading-display heading-lg text-gradient-romantic" style={{ marginBottom: 18 }}>
        {SCENE_9_CONTENT.heading}
      </h1>

      {status !== 'sent' ? (
        <form
          onSubmit={handleSendWish}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            maxWidth: 500,
            margin: '0 auto',
          }}
        >
          <textarea
            rows={3}
            value={wishText}
            onChange={(e) => {
              setWishText(e.target.value);
              if (status === 'error') {
                setStatus('idle');
                setErrorMessage('');
              }
            }}
            placeholder={SCENE_9_CONTENT.inputPlaceholder}
            aria-label="Write your birthday wish"
            maxLength={1000}
            style={{
              width: '100%',
              padding: '14px 18px',
              borderRadius: 18,
              border: '1px solid rgba(216, 180, 254, 0.38)',
              background: 'rgba(13, 4, 28, 0.7)',
              color: '#fff',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.96rem',
              lineHeight: 1.5,
              outline: 'none',
              resize: 'vertical',
            }}
          />

          <p
            style={{
              margin: 0,
              fontSize: '0.8rem',
              lineHeight: 1.45,
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'flex-start',
              gap: 6,
              textAlign: 'left',
              maxWidth: 460,
            }}
          >
            <Lock size={13} style={{ flexShrink: 0, marginTop: 2, color: '#fef08a' }} />
            <span>{SCENE_9_CONTENT.disclosureNote}</span>
          </p>

          {status === 'error' && errorMessage && (
            <div
              role="alert"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 14,
                background: 'rgba(244, 114, 182, 0.14)',
                border: '1px solid rgba(249, 168, 212, 0.42)',
                color: '#fbcfe8',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                textAlign: 'left',
              }}
            >
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn-romantic btn-primary"
            disabled={status === 'sending'}
          >
            {status === 'error' ? <RefreshCw size={16} /> : <Send size={16} />}
            {status === 'sending'
              ? 'Sending to the Stars...'
              : status === 'error'
                ? 'Try Sending Again'
                : SCENE_9_CONTENT.sendButton}
          </button>
        </form>
      ) : (
        <div
          style={{
            padding: '18px 22px',
            borderRadius: 18,
            background: 'rgba(254, 240, 138, 0.12)',
            border: '1px solid rgba(254, 240, 138, 0.44)',
            maxWidth: 500,
            margin: '0 auto',
            animation: 'sceneFadeIn 0.55s ease',
          }}
        >
          <p
            className="heading-display"
            style={{
              margin: 0,
              fontSize: 'clamp(1.35rem, 3vw, 1.75rem)',
              color: '#fef08a',
            }}
          >
            {SCENE_9_CONTENT.wishSentMessage}
          </p>
          <p
            style={{
              marginTop: 8,
              marginBottom: 0,
              fontSize: '0.88rem',
              color: 'var(--lavender-soft)',
              fontStyle: 'italic',
            }}
          >
            “{wishText.trim()}” ✨
          </p>
        </div>
      )}

      <div className="scene-nav-row">
        <button type="button" className="btn-romantic btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back
        </button>
        <button type="button" className="btn-romantic btn-primary" onClick={onNext}>
          Final Moment ❤️
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
