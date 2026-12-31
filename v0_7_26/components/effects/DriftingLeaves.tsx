import Prando from 'prando';
import React, { useContext, useEffect, useRef } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { driftingLeafFrames, sampleDriftingLeaf, type LeafFrame } from './driftingLeafMotion';

interface Leaf {
  frames: LeafFrame[];
  scale: number;
  duration: number;
  delay: number;
}

const DriftingLeaves: React.FC = () => {
  const quality = useContext(VfxContext).quality;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (quality === 'off' || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Cache the same 20px leaf shape at 4x resolution. One canvas avoids
    // resampling styles and compositing a separate DOM layer for every leaf.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 80;
    const spriteContext = sprite.getContext('2d');
    if (!spriteContext) return;
    spriteContext.scale(4, 4);
    spriteContext.beginPath();
    spriteContext.roundRect(0.5, 0.5, 19, 19, [0, 19]);
    spriteContext.fillStyle = '#a15c08';
    spriteContext.strokeStyle = '#592202';
    spriteContext.lineWidth = 1;
    spriteContext.fill();
    spriteContext.stroke();

    let leaves: Leaf[] = [];
    let pixelRatio = 1;
    let startedAt = 0;
    const resize = () => {
      const rng = new Prando();
      const count = quality === 'high' ? 15 : quality === 'medium' ? 12 : 8;
      const width = window.innerWidth;
      const height = window.innerHeight;
      pixelRatio = window.devicePixelRatio;
      canvas.width = Math.ceil(width * pixelRatio);
      canvas.height = Math.ceil(height * pixelRatio);
      startedAt = performance.now();
      leaves = Array.from({ length: count }, () => {
        const scale = rng.next(0.1, 1);
        const inverseScale = 1 / scale;
        const startY = rng.next(-100, height + 100);
        const startTurn = rng.next();
        const endTurn = startTurn + rng.next() * inverseScale;
        const duration = rng.next(7, 20) * inverseScale * 1000;
        const frames = driftingLeafFrames({
          start: { x: width + 10, y: startY },
          control: {
            x: rng.next(width * 0.48, width * 0.52),
            y: rng.next(height * 0.3, height * 0.7),
          },
          end: { x: -10, y: rng.next(-100, height + 100) },
          scale,
          startTurn,
          endTurn,
        });
        return { frames, scale, duration, delay: -rng.next(5, 30) * 1000 };
      });
    };
    resize();

    let animationFrame = 0;
    const draw = (time: number) => {
      context.resetTransform();
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const leaf of leaves) {
        const progress = ((time - startedAt - leaf.delay) % leaf.duration) / leaf.duration;
        const point = sampleDriftingLeaf(leaf.frames, progress);
        const scale = leaf.scale * pixelRatio;
        const cosine = Math.cos(point.rotation) * scale;
        const sine = Math.sin(point.rotation) * scale;
        context.setTransform(
          cosine,
          sine,
          -sine,
          cosine,
          point.x * pixelRatio,
          point.y * pixelRatio,
        );
        context.drawImage(sprite, -10, -10, 20, 20);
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

export default React.memo(DriftingLeaves);
