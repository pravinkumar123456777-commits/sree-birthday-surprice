import confetti from 'canvas-confetti';

const ROMANTIC_COLORS = ['#e9d5ff', '#c084fc', '#f9a8d4', '#f472b6', '#fef08a', '#ffffff'];

export function burstSparkleConfetti(origin = { x: 0.5, y: 0.55 }) {
  try {
    confetti({
      particleCount: 55,
      spread: 72,
      startVelocity: 28,
      ticks: 140,
      origin,
      colors: ROMANTIC_COLORS,
    });
  } catch {
    // Ignore in headless/non-canvas environments
  }
}

export function launchBirthdayFireworks() {
  try {
    const duration = 2200;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 22,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.65 },
        colors: ROMANTIC_COLORS,
      });
      confetti({
        particleCount: 22,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.65 },
        colors: ROMANTIC_COLORS,
      });

      if (Date.now() < end) {
        window.setTimeout(frame, 360);
      }
    };

    frame();
  } catch {
    // Ignore in headless/non-canvas environments
  }
}
