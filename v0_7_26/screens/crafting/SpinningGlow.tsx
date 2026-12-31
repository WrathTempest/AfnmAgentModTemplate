import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import React, { ReactNode, useContext } from 'react';
import Prando from 'prando';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';

const SpinningGlow: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;

  const getQualitySettings = () => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return { beams: 3, particles: 6, layers: 2 };
      case 'medium':
        return { beams: 5, particles: 12, layers: 3 };
      case 'high':
        return { beams: 8, particles: 20, layers: 4 };
      default:
        return { beams: 8, particles: 20, layers: 4 };
    }
  };

  const settings = getQualitySettings();

  // Create pulsing shockwaves from the core
  const createPulsingShockwaves = () => {
    const shockwaves: ReactNode[] = [];

    for (let i = 0; i < settings.beams; i++) {
      const pulseSpeed = 10 + (i % 3) * 0.5;
      const maxRadius = 60 + i * 25;
      const delay = i * 0.3;
      const opacity = 0.35 + (i % 2) * 0.05;

      shockwaves.push(
        <Box
          key={`shockwave-${i}`}
          style={cssVariableStyle({
            border: `3px solid rgba(255, 245, 0, ${opacity})`,
            animation: `afnm-spinningglow-0-animation-0 ${pulseSpeed}s ease-out infinite`,
            animationDelay: `${delay}s`,
            '--afnm-spinningglow-0-2': opacity,
            '--afnm-spinningglow-0-3': `0 0 15px rgba(255, 245, 0, ${opacity})`,
            '--afnm-spinningglow-0-4': opacity * 0.8,
            '--afnm-spinningglow-0-5': `0 0 25px rgba(255, 245, 0, ${opacity * 0.9})`,
            '--afnm-spinningglow-0-6': opacity * 0.4,
            '--afnm-spinningglow-0-7': `0 0 30px rgba(255, 245, 0, ${opacity * 0.6})`,
          })}
          sx={{
            position: "absolute",
            width: `${maxRadius * 2}px`,
            height: `${maxRadius * 2}px`,
            ml: `-${maxRadius}px`,
            mt: `-${maxRadius}px`,
            borderRadius: '50%',
            willChange: 'transform, opacity',
            filter: 'blur(5px)',

            '@keyframes afnm-spinningglow-0-animation-0': {
              '0%': {
                transform: 'scale(0)',
                opacity: 'var(--afnm-spinningglow-0-2)',
                borderWidth: '4px',
                boxShadow: 'var(--afnm-spinningglow-0-3)',
              },
              '30%': {
                opacity: 'var(--afnm-spinningglow-0-4)',
                borderWidth: '3px',
                boxShadow: 'var(--afnm-spinningglow-0-5)',
              },
              '70%': {
                opacity: 'var(--afnm-spinningglow-0-6)',
                borderWidth: '2px',
                boxShadow: 'var(--afnm-spinningglow-0-7)',
              },
              '100%': {
                transform: 'scale(1)',
                opacity: 0,
                borderWidth: '1px',
                boxShadow: `0 0 10px rgba(255, 245, 0, 0)`,
              },
            }
          }} />,
      );
    }

    return shockwaves;
  };

  // Create orbiting energy particles
  const createOrbitingParticles = () => {
    const rng = new Prando('spinning-glow-particles');
    const particles: ReactNode[] = [];

    for (let i = 0; i < settings.particles; i++) {
      const orbitRadius = 100 + rng.next(0, 100); // Even further out to clear all crafting items
      const particleSize = 3 + rng.next(0, 2); // Slightly larger to be more visible
      const orbitSpeed = 62 + rng.next(0, 30);
      const startAngle = (360 / settings.particles) * i + rng.next(-45, 45);
      const pulseSpeed = 1.5 + rng.next(0, 1);

      particles.push(
        <Box
          key={`particle-${i}`}
          style={cssVariableStyle({
            '--afnm-spinningglow-1-0': `rotate(${startAngle}deg) translate(${orbitRadius}px, 0)`,
            '--afnm-spinningglow-1-1': `rotate(${startAngle + 360}deg) translate(${orbitRadius}px, 0)`,
            '--afnm-spinningglow-1-2': `0 0 ${particleSize * 4}px rgba(255, 245, 0, 0.6)`,
            '--afnm-spinningglow-1-3': `0 0 ${particleSize * 8}px rgba(255, 245, 0, 1)`,
            '--afnm-spinningglow-1-4': `0 0 ${particleSize * 4}px rgba(255, 245, 0, 0.6)`,
            animation:
              `afnm-spinningglow-1-animation-0 ${orbitSpeed}s linear infinite, particlePulse${i} ${pulseSpeed}s ease-in-out infinite`.replaceAll(
                `@keyframes particlePulse${i}`.slice(11),
                'afnm-spinningglow-1-animation-1',
              ),
            width: `${particleSize}px`,
            height: `${particleSize}px`,
          })}
          sx={{
            position: "absolute",
            ml: `-${particleSize / 2}px`,
            mt: `-${particleSize / 2}px`,
            background: 'rgba(89, 244, 255, 0.35)',
            borderRadius: '50%',

            '@keyframes afnm-spinningglow-1-animation-0': {
              '0%': {
                transform: 'var(--afnm-spinningglow-1-0)',
              },
              '100%': {
                transform: 'var(--afnm-spinningglow-1-1)',
              },
            },

            '@keyframes afnm-spinningglow-1-animation-1': {
              '0%': {
                opacity: 0.7,
                boxShadow: 'var(--afnm-spinningglow-1-2)',
              },
              '50%': {
                opacity: 1,
                boxShadow: 'var(--afnm-spinningglow-1-3)',
              },
              '100%': {
                opacity: 0.7,
                boxShadow: 'var(--afnm-spinningglow-1-4)',
              },
            }
          }} />,
      );
    }

    return particles;
  };

  // Create layered central core
  const createCentralCore = () => {
    const layers: ReactNode[] = [];

    for (let i = 0; i < settings.layers; i++) {
      const layerSize = 15 - i * 2;
      const layerOpacity = 1 - i * 0.15;
      const _pulseSpeed = 6 + i * 0.3;
      const blurAmount = i * 1.5;

      layers.push(
        <Box
          key={`core-layer-${i}`}
          style={cssVariableStyle({
            boxShadow: `0 0 ${layerSize * 3}px ${layerSize}px rgba(255, 245, 0, ${layerOpacity * 0.6})`,
            '--afnm-spinningglow-2-1': layerOpacity * 0.9,
            '--afnm-spinningglow-2-2': `0 0 ${layerSize * 2}px ${layerSize / 2}px rgba(255, 245, 0, ${layerOpacity * 0.4})`,
            '--afnm-spinningglow-2-3': layerOpacity,
            '--afnm-spinningglow-2-4': `0 0 ${layerSize * 5}px ${layerSize * 1.5}px rgba(255, 245, 0, ${layerOpacity * 0.8})`,
            '--afnm-spinningglow-2-5': layerOpacity * 0.9,
            '--afnm-spinningglow-2-6': `0 0 ${layerSize * 2}px ${layerSize / 2}px rgba(255, 245, 0, ${layerOpacity * 0.4})`,
            background:
              i === 0
                ? 'radial-gradient(circle, rgba(255, 255, 255, 1) 0%, rgba(255, 245, 0, 1) 50%, rgba(255, 200, 0, 0.8) 100%)'
                : 'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 245, 0, 0.7) 60%, rgba(255, 200, 0, 0.4) 100%)',
            filter: blurAmount > 0 ? `blur(${blurAmount}px)` : 'none',
          })}
          sx={{
            position: "absolute",
            width: `${layerSize * 2}px`,
            height: `${layerSize * 2}px`,
            ml: `-${layerSize}px`,
            mt: `-${layerSize}px`,
            borderRadius: '50%',

            '@keyframes afnm-spinningglow-2-animation-0': {
              '0%': {
                opacity: 'var(--afnm-spinningglow-2-1)',
                transform: `scale(0.8)`,
                boxShadow: 'var(--afnm-spinningglow-2-2)',
              },
              '50%': {
                opacity: 'var(--afnm-spinningglow-2-3)',
                transform: `scale(1.2)`,
                boxShadow: 'var(--afnm-spinningglow-2-4)',
              },
              '100%': {
                opacity: 'var(--afnm-spinningglow-2-5)',
                transform: `scale(0.8)`,
                boxShadow: 'var(--afnm-spinningglow-2-6)',
              },
            }
          }} />,
      );
    }

    return layers;
  };

  if (vfxQuality === 'off') return null;

  return (
    <>
      {/* Pulsing shockwaves */}
      {createPulsingShockwaves()}

      {/* Orbiting particles */}
      {createOrbitingParticles()}

      {/* Central core layers */}
      {createCentralCore()}
    </>
  );
};
export const MemoSpinningGlow = React.memo(SpinningGlow);
