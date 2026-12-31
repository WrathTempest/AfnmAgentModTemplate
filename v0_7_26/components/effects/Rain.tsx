import Prando from 'prando';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { rainDropProgress, type RainDrop } from './rainMotion';
import { createRainEffect } from './rainRenderer';
import { registerSharedGLEffect, type SharedGLRegistration } from '../contexts/vfx/sharedGL';

const CanvasRain: React.FC = () => {
  const quality = useContext(VfxContext).quality;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (quality === 'off' || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Reuse the original 5x50px elliptical gradient, sampled at 4x resolution.
    // One canvas replaces 80 animated DOM layers and their iteration events.
    const sprite = document.createElement('canvas');
    sprite.width = 20;
    sprite.height = 200;
    const spriteContext = sprite.getContext('2d');
    if (!spriteContext) return;
    const gradient = spriteContext.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(13, 65, 148, 0)');
    gradient.addColorStop(1, 'rgba(66, 134, 199, 1)');
    spriteContext.fillStyle = gradient;
    spriteContext.beginPath();
    spriteContext.ellipse(10, 100, 10, 100, 0, 0, Math.PI * 2);
    spriteContext.fill();

    let drops: RainDrop[] = [];
    let pixelRatio = 1;
    let height = 0;
    let startedAt = 0;
    const resize = () => {
      const rng = new Prando();
      const count = quality === 'high' ? 80 : quality === 'medium' ? 50 : 25;
      const width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = window.devicePixelRatio;
      canvas.width = Math.ceil(width * pixelRatio);
      canvas.height = Math.ceil(height * pixelRatio);
      startedAt = performance.now();
      drops = Array.from({ length: count }, () => {
        const startX = rng.next(10, width - 10);
        return {
          startX,
          endX: startX + rng.next(-50, 50),
          duration: rng.next(0.3, 0.7) * 1000,
          delay: -rng.next(5, 30) * 1000,
        };
      });
    };
    resize();

    let animationFrame = 0;
    const draw = (time: number) => {
      context.resetTransform();
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.globalAlpha = 0.5;
      for (const drop of drops) {
        const progress = rainDropProgress(time - startedAt, drop.duration, drop.delay);
        context.drawImage(
          sprite,
          drop.startX + (drop.endX - drop.startX) * progress,
          -50 + (height + 100) * progress,
          5,
          50,
        );
      }
      animationFrame = requestAnimationFrame(draw);
    };
    animationFrame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
    };
  }, [quality]);

  if (quality === 'off') return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
};

const Rain: React.FC = () => {
  const quality = useContext(VfxContext).quality;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (quality === 'off' || fallback || !canvas) return;
    let registration: SharedGLRegistration | null = null;
    const resize = () => {
      registration?.dispose();
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.ceil(width * window.devicePixelRatio);
      canvas.height = Math.ceil(height * window.devicePixelRatio);
      const rng = new Prando();
      const count = quality === 'high' ? 80 : quality === 'medium' ? 50 : 25;
      const drops = Array.from({ length: count }, (): RainDrop => {
        const startX = rng.next(10, width - 10);
        return {
          startX,
          endX: startX + rng.next(-50, 50),
          duration: rng.next(0.3, 0.7) * 1000,
          delay: -rng.next(5, 30) * 1000,
        };
      });
      registration = registerSharedGLEffect(
        canvas,
        createRainEffect(drops, width, height, () => setFallback(true)),
      );
      if (!registration) setFallback(true);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      registration?.dispose();
    };
  }, [quality, fallback]);

  if (quality === 'off') return null;
  if (fallback) return <CanvasRain />;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
};

export default React.memo(Rain);
