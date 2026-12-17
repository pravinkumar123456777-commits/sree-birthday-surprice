import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Flame,
  Mic,
  RefreshCw,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { SCENE_7_CONTENT } from '../data/content';
import { burstSparkleConfetti, launchBirthdayFireworks } from '../utils/confetti';

const CANDLE_POSITIONS = [22, 36, 50, 64, 78];
const BALLOONS = [
  { left: '12%', delay: '0s', color: '#f9a8d4' },
  { left: '28%', delay: '0.4s', color: '#f472b6' },
  { left: '52%', delay: '0.2s', color: '#fef08a' },
  { left: '74%', delay: '0.6s', color: '#e9d5ff' },
  { left: '88%', delay: '0.3s', color: '#f472b6' },
];

export default function Scene7Cake({ onNext, onBack, onMicListeningChange }) {
  // Exact 3-step sequence:
  // 'blow' -> 'blown' -> 'pickKnife' -> 'cut' -> 'celebrate'
  const [stage, setStage] = useState('blow');
  const [micStatus, setMicStatus] = useState('requesting'); // 'requesting' | 'listening' | 'denied' | 'unavailable'
  const [micErrorMsg, setMicErrorMsg] = useState('');
  const [blowLevel, setBlowLevel] = useState(0);
  const [knifePicked, setKnifePicked] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const cakeBoxRef = useRef(null);
  const swipeStartRef = useRef(null);
  const micStreamRef = useRef(null);
  const micCtxRef = useRef(null);
  const micRafRef = useRef(null);
  const blowFramesRef = useRef(0);

  const stopMic = useCallback(() => {
    if (micRafRef.current) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current && micCtxRef.current.state !== 'closed') {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    if (onMicListeningChange) onMicListeningChange(false);
  }, [onMicListeningChange]);

  const handleCandlesBlown = useCallback(() => {
    stopMic();
    setStage((prev) => {
      if (prev !== 'blow') return prev;
      burstSparkleConfetti({ x: 0.5, y: 0.44 });
      return 'blown';
    });
  }, [stopMic]);

  const startMicBlowDetection = useCallback(async () => {
    stopMic();

    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setMicStatus('unavailable');
      setMicErrorMsg('Microphone requires HTTPS or localhost.');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicStatus('unavailable');
      setMicErrorMsg('Microphone API is not supported on this browser.');
      return;
    }

    setMicStatus('requesting');
    setMicErrorMsg('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      micStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      micCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      blowFramesRef.current = 0;
      setMicStatus('listening');
      if (onMicListeningChange) onMicListeningChange(true);

      const inspectAudio = () => {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        // Measure low-to-mid airflow spectrum (bins 1..32) + RMS time-domain energy
        let lowBandSum = 0;
        const lowBins = Math.min(32, freqData.length);
        for (let i = 1; i < lowBins; i++) {
          lowBandSum += freqData[i];
        }
        const lowBandAvg = lowBandSum / (lowBins - 1);

        let sqSum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sqSum += norm * norm;
        }
        const rms = Math.sqrt(sqSum / timeData.length);

        const meter = Math.min(100, Math.round(Math.max((lowBandAvg / 115) * 100, rms * 420)));
        setBlowLevel(meter);

        // Require sustained airflow pattern (several consecutive frames)
        if (lowBandAvg > 32 && rms > 0.032) {
          blowFramesRef.current += 1;
          if (blowFramesRef.current >= 5) {
            handleCandlesBlown();
            return;
          }
        } else {
          blowFramesRef.current = Math.max(0, blowFramesRef.current - 1);
        }

        micRafRef.current = window.requestAnimationFrame(inspectAudio);
      };

      inspectAudio();
    } catch (err) {
      stopMic();
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicStatus('denied');
        setMicErrorMsg(
          'Microphone permission was denied. Allow microphone access in your browser settings and tap Retry.'
        );
      } else {
        setMicStatus('unavailable');
        setMicErrorMsg(
          'No active microphone was detected. Connect or enable a microphone and tap Retry.'
        );
      }
    }
  }, [handleCandlesBlown, onMicListeningChange, stopMic]);

  // Request mic access only when Step 1 begins
  useEffect(() => {
    if (stage === 'blow') {
      startMicBlowDetection();
    } else {
      stopMic();
    }
    return () => stopMic();
  }, [stage, startMicBlowDetection, stopMic]);

  const handlePickKnife = () => {
    if (stage !== 'pickKnife' || knifePicked) return;
    setKnifePicked(true);
    window.setTimeout(() => {
      setStage('cut');
    }, 520);
  };

  const completeCakeCut = useCallback(() => {
    setIsSwiping(false);
    setSwipeProgress(100);
    burstSparkleConfetti({ x: 0.5, y: 0.5 });
    launchBirthdayFireworks();
    window.setTimeout(() => {
      setStage('celebrate');
    }, 650);
  }, []);

  const handlePointerDown = (e) => {
    if (stage !== 'cut') return;
    e.preventDefault();
    setIsSwiping(true);
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  useEffect(() => {
    if (!isSwiping || stage !== 'cut') return undefined;

    const onMove = (e) => {
      if (!swipeStartRef.current) return;
      const dx = e.clientX - swipeStartRef.current.x;
      const dy = e.clientY - swipeStartRef.current.y;
      const dist = Math.hypot(dx, dy);
      const pct = Math.min(100, Math.round((dist / 58) * 100));
      setSwipeProgress(pct);

      if (pct >= 100) {
        swipeStartRef.current = null;
        completeCakeCut();
      }
    };

    const onUp = () => {
      setIsSwiping(false);
      swipeStartRef.current = null;
      setSwipeProgress((prev) => (prev >= 100 ? 100 : 0));
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isSwiping, stage, completeCakeCut]);

  const candlesLit = stage === 'blow';
  const isSplit = stage === 'celebrate';

  return (
    <section
      className="dream-card"
      style={{ position: 'relative', overflow: 'hidden' }}
      aria-label="Page 7: Birthday Cake Experience"
    >
      {/* Rising Pink Balloons on Celebration */}
      {stage === 'celebrate' && (
        <div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
        >
          {BALLOONS.map((b, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                bottom: -30,
                left: b.left,
                width: 28,
                height: 36,
                borderRadius: '50% 50% 48% 48%',
                background: `radial-gradient(circle at 35% 30%, #fff, ${b.color})`,
                boxShadow: `0 0 18px ${b.color}`,
                animation: `balloonRise 4.2s ease-out ${b.delay} forwards`,
              }}
            />
          ))}
        </div>
      )}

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
          position: 'relative',
          zIndex: 2,
        }}
      >
        <Sparkles size={14} />
        <span>{SCENE_7_CONTENT.heading}</span>
      </div>

      <h1
        className="heading-display heading-lg text-gradient-romantic"
        style={{ marginBottom: 10, position: 'relative', zIndex: 2 }}
      >
        {stage === 'blow' && SCENE_7_CONTENT.step1Heading}
        {stage === 'blown' && SCENE_7_CONTENT.afterBlowLine1}
        {stage === 'pickKnife' && 'Pick the Golden Knife 🔪'}
        {stage === 'cut' && SCENE_7_CONTENT.step2Prompt}
        {stage === 'celebrate' && SCENE_7_CONTENT.celebrationLine1}
      </h1>

      <p
        className="subtitle-romantic"
        style={{ margin: '0 auto 20px', fontSize: '1rem', position: 'relative', zIndex: 2 }}
      >
        {stage === 'blow' && SCENE_7_CONTENT.step1Instruction}
        {stage === 'blown' && SCENE_7_CONTENT.afterBlowLine2}
        {stage === 'pickKnife' && 'Tap the floating golden knife beside the cake to pick it up ✨'}
        {stage === 'cut' && 'Swipe smoothly across the cake to cut it into two pieces!'}
        {stage === 'celebrate' && SCENE_7_CONTENT.celebrationLine2}
      </p>

      {/* Cake + Floating Knife Interactive Stage */}
      <div
        ref={cakeBoxRef}
        onPointerDown={handlePointerDown}
        style={{
          position: 'relative',
          width: 'min(100%, 400px)',
          height: 256,
          margin: '0 auto 18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 14,
          touchAction: stage === 'cut' ? 'none' : 'auto',
          cursor: stage === 'cut' ? 'crosshair' : 'default',
          userSelect: 'none',
          zIndex: 3,
        }}
      >
        {/* Floating Golden Knife (Step 2 & Moving Toward Cake) */}
        {(stage === 'pickKnife' || stage === 'cut') && (
          <button
            type="button"
            onClick={handlePickKnife}
            aria-label="Pick up the golden birthday knife"
            style={{
              position: 'absolute',
              right: knifePicked || stage === 'cut' ? '50%' : 12,
              top: knifePicked || stage === 'cut' ? 74 : 96,
              transform:
                knifePicked || stage === 'cut'
                  ? 'translateX(50%) rotate(-32deg) scale(1.08)'
                  : 'rotate(-16deg)',
              transition: 'all 0.52s cubic-bezier(0.22, 1, 0.36, 1)',
              background: 'rgba(254, 240, 138, 0.14)',
              border: '1.5px solid rgba(254, 240, 138, 0.72)',
              borderRadius: 999,
              padding: '10px 14px',
              color: '#fef08a',
              boxShadow: '0 0 24px rgba(245, 208, 97, 0.48)',
              cursor: stage === 'pickKnife' ? 'pointer' : 'default',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.82rem',
              fontWeight: 700,
              zIndex: 8,
              animation: !knifePicked ? 'floatSlow 2.6s ease-in-out infinite' : 'none',
            }}
          >
            <Utensils size={16} />
            {stage === 'pickKnife' ? 'Pick Me Up' : 'Swipe Cake'}
          </button>
        )}

        {/* Candles */}
        <div
          style={{
            position: 'relative',
            width: 196,
            height: 54,
            marginBottom: -4,
            zIndex: 4,
          }}
        >
          {CANDLE_POSITIONS.map((leftPct, i) => (
            <div
              key={leftPct}
              style={{
                position: 'absolute',
                left: `${leftPct}%`,
                bottom: 0,
                transform: 'translateX(-50%)',
                width: 10,
                height: 36,
                borderRadius: 4,
                background:
                  i % 2 === 0
                    ? 'linear-gradient(180deg, #fbcfe8, #f472b6)'
                    : 'linear-gradient(180deg, #fef08a, #f59e0b)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 2,
                  height: 6,
                  background: '#2e1065',
                }}
              />
              {candlesLit ? (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: -22,
                    left: '50%',
                    width: 12,
                    height: 18,
                    borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%',
                    background:
                      'radial-gradient(circle at 50% 70%, #ffffff 0%, #fef08a 45%, #fb923c 88%, transparent 100%)',
                    boxShadow: '0 0 18px rgba(254, 240, 138, 0.95)',
                    animation: `candleFlicker ${0.75 + i * 0.08}s ease-in-out infinite`,
                  }}
                />
              ) : (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: -18,
                    left: '50%',
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: 'rgba(233, 213, 255, 0.72)',
                    filter: 'blur(2px)',
                    animation: `smokePuff 1.6s ease-out ${i * 0.08}s forwards`,
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Cake Body Split Into Left & Right Halves to Reveal Pink & Gold Layers */}
        <div
          style={{
            position: 'relative',
            width: 260,
            height: 138,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
          }}
        >
          {/* Inner Revealed Pink & Gold Cake Filling (visible when split) */}
          {isSplit && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 4,
                transform: 'translateX(-50%)',
                width: 34,
                height: 126,
                background:
                  'repeating-linear-gradient(180deg, #fbcfe8 0 18px, #fef08a 18px 28px, #f472b6 28px 46px)',
                borderRadius: 6,
                boxShadow: '0 0 22px rgba(254, 240, 138, 0.55)',
                zIndex: 2,
                animation: 'sceneFadeIn 0.4s ease forwards',
              }}
            />
          )}

          {/* Left Half */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              transform: isSplit ? 'translateX(-16px) rotate(-2deg)' : 'none',
              transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              zIndex: 3,
            }}
          >
            <div
              style={{
                width: 95,
                height: 62,
                borderRadius: '18px 0 0 8px',
                background: 'linear-gradient(180deg, #f9a8d4 0%, #c084fc 55%, #9333ea 100%)',
                borderTop: '1.5px solid rgba(254, 240, 138, 0.55)',
                borderLeft: '1.5px solid rgba(254, 240, 138, 0.55)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: 18,
                  width: '100%',
                  background: 'linear-gradient(180deg, #fffaff, #f5d0fe)',
                }}
              />
            </div>
            <div
              style={{
                width: 128,
                height: 76,
                marginTop: -2,
                borderRadius: '16px 0 0 20px',
                background: 'linear-gradient(180deg, #a855f7 0%, #6b21a8 70%, #4c1d95 100%)',
                borderBottom: '1.5px solid rgba(254, 240, 138, 0.5)',
                borderLeft: '1.5px solid rgba(254, 240, 138, 0.5)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  height: 18,
                  width: '100%',
                  background: 'linear-gradient(180deg, #fef08a, #f9a8d4)',
                }}
              />
            </div>
          </div>

          {/* Right Half */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              transform: isSplit ? 'translateX(16px) rotate(2deg)' : 'none',
              transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              zIndex: 3,
            }}
          >
            <div
              style={{
                width: 95,
                height: 62,
                borderRadius: '0 18px 8px 0',
                background: 'linear-gradient(180deg, #f9a8d4 0%, #c084fc 55%, #9333ea 100%)',
                borderTop: '1.5px solid rgba(254, 240, 138, 0.55)',
                borderRight: '1.5px solid rgba(254, 240, 138, 0.55)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: 18,
                  width: '100%',
                  background: 'linear-gradient(180deg, #fffaff, #f5d0fe)',
                }}
              />
            </div>
            <div
              style={{
                width: 128,
                height: 76,
                marginTop: -2,
                borderRadius: '0 16px 20px 0',
                background: 'linear-gradient(180deg, #a855f7 0%, #6b21a8 70%, #4c1d95 100%)',
                borderBottom: '1.5px solid rgba(254, 240, 138, 0.5)',
                borderRight: '1.5px solid rgba(254, 240, 138, 0.5)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: 18,
                  width: '100%',
                  background: 'linear-gradient(180deg, #fef08a, #f9a8d4)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Golden Cake Plate */}
        <div
          style={{
            width: 296,
            height: 14,
            marginTop: -2,
            borderRadius: 999,
            background: 'linear-gradient(90deg, #ca8a04, #fef08a, #ca8a04)',
            boxShadow: '0 8px 26px rgba(245, 208, 97, 0.35)',
          }}
        />

        {/* Cut Progress Line */}
        {stage === 'cut' && swipeProgress > 0 && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 24,
              width: 3,
              height: Math.round((swipeProgress / 100) * 148),
              transform: 'translateX(-50%)',
              background: 'linear-gradient(180deg, #fef08a, #ffffff)',
              boxShadow: '0 0 14px #fef08a',
              borderRadius: 999,
              zIndex: 6,
            }}
          />
        )}
      </div>

      {/* Step-Specific Controls */}
      {stage === 'blow' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            position: 'relative',
            zIndex: 2,
          }}
        >
          {micStatus === 'listening' && (
            <>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#fef08a',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                <Mic size={16} />
                <span>Microphone active — blow gently toward your mic!</span>
              </div>
              <div
                style={{
                  width: 'min(100%, 250px)',
                  height: 9,
                  borderRadius: 999,
                  background: 'rgba(255, 255, 255, 0.14)',
                  overflow: 'hidden',
                }}
                aria-label="Microphone blow intensity"
              >
                <div
                  style={{
                    width: `${blowLevel}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #c084fc, #f472b6, #fef08a)',
                    transition: 'width 0.08s linear',
                  }}
                />
              </div>
            </>
          )}

          {micStatus === 'requesting' && (
            <button
              type="button"
              className="btn-romantic btn-secondary"
              onClick={startMicBlowDetection}
            >
              <Mic size={16} />
              Allow Microphone to Blow Candle
            </button>
          )}

          {(micStatus === 'denied' || micStatus === 'unavailable') && (
            <div
              style={{
                maxWidth: 460,
                padding: '14px 16px',
                borderRadius: 16,
                background: 'rgba(244, 114, 182, 0.12)',
                border: '1px solid rgba(249, 168, 212, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  color: '#fbcfe8',
                  fontSize: '0.86rem',
                }}
              >
                <AlertCircle size={16} />
                <span>{micErrorMsg}</span>
              </div>
              <button
                type="button"
                className="btn-romantic btn-primary"
                onClick={startMicBlowDetection}
              >
                <RefreshCw size={15} />
                Retry Microphone
              </button>
            </div>
          )}
        </div>
      )}

      {stage === 'blown' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            position: 'relative',
            zIndex: 2,
            animation: 'sceneFadeIn 0.6s ease',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 18px',
              borderRadius: 999,
              background: 'rgba(254, 240, 138, 0.14)',
              border: '1px solid rgba(254, 240, 138, 0.45)',
              color: '#fef08a',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <Flame size={15} />
            <span>Candles Blown Out ✨</span>
          </div>

          <button
            type="button"
            className="btn-romantic btn-primary"
            onClick={() => setStage('pickKnife')}
          >
            <Utensils size={16} />
            Continue to Cake Cutting
          </button>
        </div>
      )}

      {stage === 'cut' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: 'min(100%, 250px)',
              height: 8,
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.14)',
              overflow: 'hidden',
            }}
            aria-label="Swipe cut progress"
          >
            <div
              style={{
                width: `${swipeProgress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #f472b6, #fef08a)',
              }}
            />
          </div>
          <span style={{ fontSize: '0.82rem', color: '#fef08a' }}>
            Drag or swipe across the cake above ✨
          </span>
        </div>
      )}

      {stage === 'celebrate' && (
        <div
          style={{
            padding: '16px 22px',
            borderRadius: 18,
            background: 'rgba(254, 240, 138, 0.14)',
            border: '1px solid rgba(254, 240, 138, 0.48)',
            maxWidth: 440,
            margin: '0 auto',
            position: 'relative',
            zIndex: 2,
            animation: 'sceneFadeIn 0.55s ease',
          }}
        >
          <p
            className="heading-display"
            style={{ margin: 0, fontSize: '1.45rem', color: '#fef08a', fontWeight: 700 }}
          >
            {SCENE_7_CONTENT.celebrationLine1}
          </p>
          <p style={{ margin: '6px 0 0', color: '#fbcfe8', fontSize: '0.96rem' }}>
            {SCENE_7_CONTENT.celebrationLine2}
          </p>
        </div>
      )}

      <div className="scene-nav-row" style={{ position: 'relative', zIndex: 2 }}>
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
