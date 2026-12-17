import { useEffect, useRef, useState } from 'react';
import { Film, Maximize2, Sparkles } from 'lucide-react';
import { ASSETS } from '../config/assets';

export default function FinalVideoPlayer({
  missingTitle,
  missingHint,
  autoPlayOnMount = false,
  fullScreenCinema = false,
  onVideoStart,
  onVideoEnded,
}) {
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasVideo = ASSETS.video.exists && Boolean(ASSETS.video.url) && !videoFailed;

  useEffect(() => {
    if (!hasVideo) {
      setIsLoading(false);
      return;
    }

    if (autoPlayOnMount && videoRef.current) {
      const video = videoRef.current;
      video.muted = false;
      if (onVideoStart) onVideoStart();
      video.play().catch(() => {
        // Controls remain visible if browser blocks unmuted autoplay
      });
    }
  }, [hasVideo, autoPlayOnMount, onVideoStart]);

  const handleStartPlayback = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = false;
    }
    if (onVideoStart) onVideoStart();
  };

  const handleFullscreen = () => {
    const target = videoRef.current || wrapperRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div style={{ width: '100%', height: fullScreenCinema ? '100%' : 'auto' }}>
      <div
        ref={wrapperRef}
        style={{
          position: 'relative',
          width: '100%',
          height: fullScreenCinema ? '100%' : 'auto',
          maxWidth: fullScreenCinema ? '100%' : 740,
          margin: '0 auto',
          borderRadius: fullScreenCinema ? 0 : 20,
          overflow: 'hidden',
          background: '#000000',
          border: fullScreenCinema ? 'none' : '1.5px solid rgba(254, 240, 138, 0.38)',
          boxShadow: fullScreenCinema ? 'none' : '0 22px 58px rgba(6, 2, 16, 0.8)',
          aspectRatio: fullScreenCinema ? undefined : '16 / 9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {hasVideo ? (
          <>
            {isLoading && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  placeItems: 'center',
                  color: '#e9d5ff',
                  fontSize: '0.9rem',
                  zIndex: 2,
                  background: 'rgba(0, 0, 0, 0.72)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Film size={17} color="#fef08a" />
                  Loading your special video...
                </span>
              </div>
            )}
            <video
              ref={videoRef}
              src={ASSETS.video.url}
              controls
              autoPlay={autoPlayOnMount}
              playsInline
              preload="auto"
              onLoadedData={() => setIsLoading(false)}
              onCanPlay={() => setIsLoading(false)}
              onPlay={handleStartPlayback}
              onEnded={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                }
                if (onVideoEnded) onVideoEnded();
              }}
              onError={() => {
                setIsLoading(false);
                setVideoFailed(true);
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                backgroundColor: '#000000',
                display: 'block',
              }}
            />
            {!fullScreenCinema && (
              <button
                type="button"
                onClick={handleFullscreen}
                aria-label="Full screen video"
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  zIndex: 4,
                  border: '1px solid rgba(254, 240, 138, 0.45)',
                  background: 'rgba(15, 5, 32, 0.72)',
                  color: '#fef08a',
                  borderRadius: 999,
                  padding: '6px 12px',
                  fontSize: '0.78rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <Maximize2 size={13} />
                Full Screen
              </button>
            )}
          </>
        ) : (
          <div
            style={{
              padding: '24px 20px',
              textAlign: 'center',
              maxWidth: 480,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(244, 114, 182, 0.16)',
                border: '1px solid rgba(254, 240, 138, 0.45)',
                display: 'grid',
                placeItems: 'center',
                animation: 'floatSlow 4s ease-in-out infinite',
              }}
            >
              <Sparkles size={28} color="#fef08a" />
            </div>
            <h2 className="heading-display" style={{ fontSize: '1.48rem', margin: 0, color: '#fff' }}>
              {missingTitle}
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.55, color: 'var(--lavender)' }}>
              {missingHint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
