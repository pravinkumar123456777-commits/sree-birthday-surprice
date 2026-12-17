import { useEffect, useRef } from 'react';

export default function GalaxyCanvas({ intensity = 'normal' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = null;
    let width = 0;
    let height = 0;
    let stars = [];

    const colors = [
      '255, 250, 255', // white
      '233, 213, 255', // lavender
      '251, 207, 232', // soft pink
      '254, 240, 138', // subtle gold
    ];

    const initStars = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const baseCount = width < 640 ? 68 : width < 1024 ? 105 : 145;
      const count = intensity === 'rich' ? Math.round(baseCount * 1.35) : baseCount;

      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.7 + 0.45,
        alpha: Math.random() * 0.65 + 0.25,
        delta: (Math.random() * 0.015 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        driftY: -(Math.random() * 0.09 + 0.02),
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: Math.random() > 0.86,
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          s.alpha += s.delta;
          if (s.alpha >= 0.98 || s.alpha <= 0.16) {
            s.delta *= -1;
          }
          s.y += s.driftY;
          if (s.y < -4) {
            s.y = height + 4;
            s.x = Math.random() * width;
          }
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${s.alpha.toFixed(2)})`;
        ctx.fill();

        if (s.sparkle && s.alpha > 0.65) {
          const arm = s.r * 3.2;
          ctx.strokeStyle = `rgba(${s.color}, ${(s.alpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    initStars();
    drawFrame();

    const handleResize = () => {
      initStars();
      if (prefersReducedMotion) drawFrame();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}
