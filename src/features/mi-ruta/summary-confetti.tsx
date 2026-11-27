import { useEffect, useRef } from "react";

const loadConfetti = () => import("canvas-confetti");
const reducedMotion = "(prefers-reduced-motion: reduce)";
const burstOrigins = [
  { x: 0.14, y: 0.34 },
  { x: 0.5, y: 0.31 },
  { x: 0.86, y: 0.36 },
  { x: 0.14, y: 0.78 },
  { x: 0.5, y: 0.75 },
  { x: 0.86, y: 0.8 },
];

interface SummaryConfettiProps {
  active: boolean;
  onComplete: () => void;
}

export const SummaryConfetti = ({
  active,
  onComplete,
}: SummaryConfettiProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) {
      if (!window.matchMedia(reducedMotion).matches) {
        loadConfetti().catch(() => null);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let disposed = false;
    let reset: (() => void) | undefined;

    const celebrate = async () => {
      try {
        const { default: confetti } = await loadConfetti();
        if (disposed) {
          return;
        }

        const burst = confetti.create(canvas, {
          disableForReducedMotion: true,
          resize: true,
        });
        ({ reset } = burst);
        await Promise.all(
          burstOrigins.map((origin) =>
            burst({
              angle: 90,
              colors: ["#8e2458", "#f58a72"],
              decay: 0.88,
              gravity: 0.45,
              origin,
              particleCount: 10,
              scalar: 0.9,
              spread: 145,
              startVelocity: 22,
              ticks: 90,
            })
          )
        );
      } catch {
        // The summary is already usable if the animation cannot be loaded.
      }

      if (!disposed) {
        onComplete();
      }
    };

    celebrate();
    return () => {
      disposed = true;
      reset?.();
    };
  }, [active, onComplete]);

  return active ? (
    <canvas aria-hidden="true" className="summary-confetti" ref={canvasRef} />
  ) : null;
};
