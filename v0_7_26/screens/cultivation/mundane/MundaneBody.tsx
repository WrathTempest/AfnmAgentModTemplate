import { Box, useMediaQuery } from '@mui/material';
import React, { useContext, useEffect, useRef } from 'react';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';

// Stable positions keep the field from changing when settings or layout change.
const MOTES = Array.from({ length: 64 }, (_, index) => ({
  x: 0.1 + (((index * 37) % 67) / 67) * 0.8,
  phase: ((index * 23) % 67) / 67,
  duration: 18 + (index % 9) * 2,
  radius: index % 5 === 0 ? 1.5 : 0.7,
  trail: index % 5 === 0,
}));

export const MundaneBody: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animate = !reducedMotion && !accessibilityMode && quality !== 'off';

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const motes = quality === 'low' ? MOTES.slice(0, 40) : MOTES;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    const start = performance.now();

    const paint = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);
      const scale = width / 680;

      // A broad, quiet pool in the lap, with a small warm centre beneath it.
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.89,
        0,
        width * 0.5,
        height * 0.89,
        width * 0.3,
      );
      glow.addColorStop(0, 'rgba(221, 148, 43, 0.22)');
      glow.addColorStop(0.3, 'rgba(150, 96, 20, 0.12)');
      glow.addColorStop(1, 'rgba(100, 65, 12, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      for (const mote of motes) {
        const phase = (mote.phase + elapsed / mote.duration) % 1;
        const opacity = Math.sin(phase * Math.PI) * (mote.trail ? 0.9 : 0.55);
        const x = (mote.x + Math.sin(phase * Math.PI * 2 + mote.phase * 6) * 0.009) * width;
        const y = (0.97 - phase * 0.92) * height;
        const radius = mote.radius * scale;

        if (mote.trail) {
          const length = 18 * scale;
          const trail = ctx.createLinearGradient(x, y, x, y + length);
          trail.addColorStop(0, `rgba(235, 160, 50, ${opacity * 0.45})`);
          trail.addColorStop(1, 'rgba(235, 160, 50, 0)');
          ctx.fillStyle = trail;
          ctx.fillRect(x - scale * 0.35, y, scale * 0.7, length);
        }

        const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 5);
        halo.addColorStop(0, `rgba(255, 173, 51, ${opacity * 0.5})`);
        halo.addColorStop(1, 'rgba(255, 150, 25, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x - radius * 5, y - radius * 5, radius * 10, radius * 10);
        ctx.fillStyle = `rgba(255, 211, 131, ${opacity})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 1000 / 30) return;
      last = now;
      elapsed = (now - start) / 1000;
      paint();
    };
    if (animate) frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [animate, quality]);

  return (
    <Box
      aria-hidden="true"
      sx={{
        flexGrow: 1,
        position: 'relative',
        overflow: 'hidden',
        pointerEvents: 'none',
        background:
          'radial-gradient(ellipse at 50% 90%, #332710 0%, #19170e 32%, #100f0b 65%, #0d0c09 100%)',
      }}
    >
      <Box
        component="canvas"
        ref={canvasRef}
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
    </Box>
  );
};
