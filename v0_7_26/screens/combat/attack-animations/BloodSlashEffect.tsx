import { Box } from '@mui/material';
import React, { useEffect, useRef } from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useAnimSfx } from '../../../components/audio/useAnimSfx';
import { entityAnchor } from './entityAnchor';

interface BloodSlashEffectProps {
  source: DOMRect;
  target: DOMRect;
  getSafeDuration: (baseDuration: number) => number;
}

const BloodSlashEffect: React.FC<BloodSlashEffectProps> = ({ source, target, getSafeDuration }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const playSfx = usePlaySfx();
  useAnimSfx('BloodAttack', true, playSfx);

  useEffect(() => {
    if (!containerRef.current) return;

    const { x: sx, y: sy } = entityAnchor(source);
    const { x: tx, y: ty } = entityAnchor(target);

    const numDroplets = 4 + Math.random() * 3;
    const duration = getSafeDuration(120 + Math.random() * 40);
    const effectId = Math.random().toString(36).substring(2, 15);

    const drops: HTMLDivElement[] = [];
    const styleElements: HTMLStyleElement[] = [];

    // Main blood drop
    const mainDrop = document.createElement('div');
    const mainStyleId = `blood-main-${effectId}`;
    const mainStyleElement = document.createElement('style');
    mainStyleElement.textContent = `
      @keyframes ${mainStyleId} {
        0% {
          opacity: 0;
          transform: translate(${sx - 10}px, ${sy - 6}px) scale(0.3);
        }
        20% {
          opacity: 1;
          transform: translate(${sx - 10}px, ${sy - 6}px) scale(1);
        }
        80% {
          opacity: 1;
          transform: translate(${tx - 10}px, ${ty - 6}px) scale(1);
        }
        100% {
          opacity: 0;
          transform: translate(${tx - 10}px, ${ty - 6}px) scale(0.5);
        }
      }
    `;
    document.head.appendChild(mainStyleElement);
    styleElements.push(mainStyleElement);

    mainDrop.style.cssText = `
      position: absolute;
      width: 20px;
      height: 12px;
      left: 0;
      top: 0;
      pointer-events: none;
      opacity: 0;
      will-change: transform, opacity;
      background: radial-gradient(ellipse at 30% 30%, #ff4444, #cc0000, #660000);
      border-radius: 0 50% 50% 50%;
      filter: drop-shadow(0 0 6px #cc0000);
      animation: ${mainStyleId} ${duration}ms ease-out forwards;
    `;

    containerRef.current.appendChild(mainDrop);
    drops.push(mainDrop);

    // Trailing droplets
    for (let i = 0; i < numDroplets; i++) {
      const progress = (i + 1) / (numDroplets + 1);
      const trailX = sx + (tx - sx) * progress + (Math.random() - 0.5) * 30;
      const trailY = sy + (ty - sy) * progress + (Math.random() - 0.5) * 20;
      const fallY = trailY + 40 + Math.random() * 80;
      const delay = getSafeDuration(duration * 0.3 + i * 20);
      const size = 3 + Math.random() * 4;

      const styleId = `blood-drop-${effectId}-${i}`;
      const styleElement = document.createElement('style');
      styleElement.textContent = `
        @keyframes ${styleId} {
          0% {
            opacity: 0;
            transform: translate(${trailX - size / 2}px, ${trailY - size / 2}px) scale(0.8);
          }
          30% {
            opacity: 0.9;
          }
          70% {
            opacity: 0.7;
            transform: translate(${trailX - size / 2}px, ${fallY - size / 2}px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(${trailX - size / 2}px, ${fallY + 20 - size / 2}px) scale(0.3);
          }
        }
      `;
      document.head.appendChild(styleElement);
      styleElements.push(styleElement);

      const droplet = document.createElement('div');
      droplet.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size * 1.3}px;
        left: 0;
        top: 0;
        pointer-events: none;
        opacity: 0;
        will-change: transform, opacity;
        background: radial-gradient(ellipse at 40% 20%, #ff6666, #990000);
        border-radius: 50% 50% 50% 50%;
        filter: drop-shadow(0 0 3px #990000);
        animation: ${styleId} ${getSafeDuration(250 + Math.random() * 100)}ms ease-in ${delay}ms forwards;
      `;

      containerRef.current.appendChild(droplet);
      drops.push(droplet);
    }

    // Impact burst
    const numBurstDrops = 6 + Math.random() * 4;
    const impactDelay = getSafeDuration(duration * 0.8);

    for (let i = 0; i < numBurstDrops; i++) {
      const angle = (i / numBurstDrops) * Math.PI * 2;
      const force = 40 + Math.random() * 60;
      const burstX = tx + Math.cos(angle) * force;
      const burstY = ty + Math.sin(angle) * force * 0.6; // Slightly flattened burst
      const fallDistance = 60 + Math.random() * 100;
      const size = 2 + Math.random() * 3;

      const burstStyleId = `blood-burst-${effectId}-${i}`;
      const burstStyleElement = document.createElement('style');
      burstStyleElement.textContent = `
        @keyframes ${burstStyleId} {
          0% {
            opacity: 0;
            transform: translate(${tx - size / 2}px, ${ty - size / 2}px) scale(1.5);
          }
          20% {
            opacity: 1;
            transform: translate(${burstX - size / 2}px, ${burstY - size / 2}px) scale(1);
          }
          80% {
            opacity: 0.6;
            transform: translate(${burstX - size / 2}px, ${burstY + fallDistance - size / 2}px) scale(0.8);
          }
          100% {
            opacity: 0;
            transform: translate(${burstX - size / 2}px, ${burstY + fallDistance + 30 - size / 2}px) scale(0.2);
          }
        }
      `;
      document.head.appendChild(burstStyleElement);
      styleElements.push(burstStyleElement);

      const burstDrop = document.createElement('div');
      burstDrop.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size * 1.2}px;
        left: 0;
        top: 0;
        pointer-events: none;
        opacity: 0;
        will-change: transform, opacity;
        background: radial-gradient(ellipse at 30% 20%, #ff3333, #bb0000);
        border-radius: 60% 40% 60% 40%;
        filter: drop-shadow(0 0 4px #bb0000);
        animation: ${burstStyleId} ${getSafeDuration(400 + Math.random() * 200)}ms ease-out ${impactDelay}ms forwards;
      `;

      containerRef.current.appendChild(burstDrop);
      drops.push(burstDrop);
    }

    const cleanup = setTimeout(() => {
      drops.forEach((drop) => drop.remove());
      styleElements.forEach((style) => style.remove());
    }, duration + 400);

    return () => {
      clearTimeout(cleanup);
      drops.forEach((drop) => drop.remove());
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

export default React.memo(BloodSlashEffect);
