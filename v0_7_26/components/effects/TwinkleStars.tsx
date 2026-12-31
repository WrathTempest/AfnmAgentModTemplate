import { Box } from '@mui/material';
import React, { useEffect, useRef } from 'react';

/**
 * A field of softly twinkling dots, drawn on a single 2D canvas.
 *
 * Replaces the copy-pasted "loop of N absolutely-positioned divs each with its
 * own `@keyframes twinkle`" pattern, which made the browser composite N separate
 * layers/timelines. Here it is one element and one RAF (capped to 30fps; the
 * twinkle is slow). Each star has a random position, a static base brightness,
 * and a 0 -> 1 -> 0 twinkle over a random 3-9s period, matching the CSS look.
 *
 * Fills its nearest positioned ancestor. Sizing uses the layout box
 * (clientWidth/Height), not getBoundingClientRect, so it is correct even inside
 * a CSS-transformed (e.g. slowly rotating) parent.
 */

interface TwinkleStarsProps {
  /** Number of stars. Default 200. */
  count?: number;
  /** Dot diameter in CSS px. Default 4. */
  size?: number;
  /** Dot colour. Default 'gold'. */
  color?: string;
}

interface Star {
  x: number; // 0..1 of width
  y: number; // 0..1 of height
  base: number; // static brightness multiplier
  period: number; // seconds per twinkle cycle
  phase: number; // 0..1 start offset
}

const TwinkleStars: React.FC<TwinkleStarsProps> = ({ count = 200, size = 4, color = 'gold' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Prefer CPU rasterization for these sparse dots. In the cultivation chamber
    // an accelerated full-screen star canvas stalls the shared WebGL effects.
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const radius = (size / 2) * dpr;

    const stars: Star[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      base: Math.random(),
      period: Math.random() * 6 + 3,
      phase: Math.random(),
    }));

    const resize = () => {
      // Layout size (pre-transform), so rotation of a parent doesn't distort it.
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const start = performance.now();
    const FRAME_MS = 1000 / 30;
    let raf = 0;
    let last = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < FRAME_MS) return;
      last = now;

      const t = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const s of stars) {
        const ph = (t / s.period + s.phase) % 1;
        // Triangle wave 0 -> 1 -> 0, matching the CSS keyframes.
        const twinkle = ph < 0.5 ? ph * 2 : (1 - ph) * 2;
        const alpha = s.base * twinkle;
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
    };
  }, [count, size, color]);

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      aria-hidden="true"
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
};

export default React.memo(TwinkleStars);
