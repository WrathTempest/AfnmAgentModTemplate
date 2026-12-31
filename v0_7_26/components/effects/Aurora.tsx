import React, { useContext, useEffect, useRef } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { createAuroraLayers, drawAuroraLayers, type AuroraLayer } from './auroraRenderer';

const NorthernLights: React.FC = () => {
  const quality = useContext(VfxContext).quality;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (quality === 'off' || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    let layers: AuroraLayer[] = [];
    let scaleX = 1;
    let scaleY = 1;
    let startedAt = 0;
    const resize = () => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      // Blend the entire field at reduced resolution. Scaling a DOM container
      // still let Chromium composite each translucent curtain at screen size.
      const scale = Math.min(1 / 3, 768 / Math.max(width, height));
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      scaleX = canvas.width / width;
      scaleY = canvas.height / height;
      layers = createAuroraLayers(quality, width, height);
      startedAt = performance.now();
    };
    resize();

    let animationFrame = 0;
    const draw = (time: number) => {
      context.resetTransform();
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      drawAuroraLayers(context, layers, Math.max(0, time - startedAt) / 1000);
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

export default React.memo(NorthernLights);
