import { Box } from '@mui/material';
import React, { useEffect, useRef } from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useAnimSfx } from '../../../components/audio/useAnimSfx';
import { entityAnchor } from './entityAnchor';

interface BlossomPetalsEffectProps {
  source: DOMRect;
  target: DOMRect;
  getSafeDuration: (baseDuration: number) => number;
}

const BlossomPetalsEffect: React.FC<BlossomPetalsEffectProps> = ({
  source,
  target,
  getSafeDuration,
}) => {
  const playSfx = usePlaySfx();
  useAnimSfx('BlossomAttack', true, playSfx);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const { x: sx, y: sy } = entityAnchor(source);
    const { x: tx, y: ty } = entityAnchor(target);

    const numPetals = 3 + Math.random() * 2;
    const duration = getSafeDuration(90 + Math.random() * 15);
    const effectId = Math.random().toString(36).substring(2, 15);

    const petals: HTMLDivElement[] = [];
    const styleElements: HTMLStyleElement[] = [];

    for (let i = 0; i < numPetals; i++) {
      const angle = (i / numPetals) * Math.PI * 2;
      const spread = 20;
      const offsetX = Math.cos(angle) * spread + (Math.random() - 0.5) * 15;
      const offsetY = Math.sin(angle) * spread + (Math.random() - 0.5) * 15;
      const delay = getSafeDuration(i * 15 + Math.random() * 2);
      const rotation = Math.random() * 360;
      const size = 0.8 + Math.random() * 0.6;

      const styleId = `petal-anim-${effectId}-${i}`;
      const styleElement = document.createElement('style');
      styleElement.textContent = `
        @keyframes ${styleId} {
          0% {
            opacity: 0;
            transform: translate(${sx + offsetX - 6}px, ${sy + offsetY - 10}px) rotate(${rotation}deg) scale(${size});
          }
          20% {
            opacity: 1;
          }
          80% {
            opacity: 1;
            transform: translate(${tx + offsetX - 6}px, ${ty + offsetY - 10}px) rotate(${rotation + 180}deg) scale(${size});
          }
          100% {
            opacity: 0;
            transform: translate(${tx + offsetX - 6}px, ${ty + offsetY - 10}px) rotate(${rotation + 360}deg) scale(0);
          }
        }
      `;
      document.head.appendChild(styleElement);
      styleElements.push(styleElement);

      const petal = document.createElement('div');
      petal.style.cssText = `
        position: absolute;
        width: 12px;
        height: 20px;
        left: 0;
        top: 0;
        pointer-events: none;
        will-change: transform, opacity;
        background: linear-gradient(to bottom, #ff9ee8 0%, #ff63dd 50%, #e91e63 100%);
        clip-path: polygon(50% 5%, 75% 30%, 80% 60%, 60% 85%, 50% 95%, 40% 85%, 20% 60%, 25% 30%);
        filter: drop-shadow(0 0 4px #ff63dd);
        animation: ${styleId} ${duration}ms ease-out ${delay}ms forwards;
      `;

      containerRef.current.appendChild(petal);
      petals.push(petal);
    }

    const cleanup = setTimeout(() => {
      petals.forEach((petal) => petal.remove());
      styleElements.forEach((style) => style.remove());
    }, duration + 200);

    return () => {
      clearTimeout(cleanup);
      petals.forEach((petal) => petal.remove());
      styleElements.forEach((style) => style.remove());
    };
  }, [source, target, getSafeDuration]);

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        zIndex: 9999,
        pointerEvents: 'none',
        contain: 'layout style paint',
      }}
    />
  );
};

export default React.memo(BlossomPetalsEffect);
