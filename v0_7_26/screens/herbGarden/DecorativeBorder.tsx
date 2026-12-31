import { Box } from '@mui/material';
import { useState, useEffect } from 'react';
import { particleColors } from './constants';

import borderFrame from '../../assets/screens/herbField/border.png';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  opacity: number;
}

interface Sparkle {
  id: number;
  x: number;
  y: number;
  timestamp: number;
}

export const DecorativeBorder: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    // Generate ambient particles around the border - optimized to 50 particles
    const newParticles: Particle[] = [];

    // Border edge particles - 25 particles
    for (let i = 0; i < 25; i++) {
      const edge = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
      let x = 0;
      let y = 0;

      if (edge === 0) {
        x = Math.random() * 100;
        y = Math.random() * 12;
      } else if (edge === 1) {
        x = 88 + Math.random() * 12;
        y = Math.random() * 100;
      } else if (edge === 2) {
        x = Math.random() * 100;
        y = 88 + Math.random() * 12;
      } else {
        x = Math.random() * 12;
        y = Math.random() * 100;
      }

      newParticles.push({
        id: i,
        x,
        y,
        size: Math.random() * 3 + 1.5,
        duration: Math.random() * 5 + 3,
        delay: Math.random() * 4,
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    // Corner concentration particles - 12 particles
    for (let i = 25; i < 37; i++) {
      const corner = Math.floor(Math.random() * 4);
      let x = 0;
      let y = 0;

      if (corner === 0) {
        x = Math.random() * 20;
        y = Math.random() * 20;
      } else if (corner === 1) {
        x = 80 + Math.random() * 20;
        y = Math.random() * 20;
      } else if (corner === 2) {
        x = 80 + Math.random() * 20;
        y = 80 + Math.random() * 20;
      } else {
        x = Math.random() * 20;
        y = 80 + Math.random() * 20;
      }

      newParticles.push({
        id: i,
        x,
        y,
        size: Math.random() * 4 + 2,
        duration: Math.random() * 4 + 3,
        delay: Math.random() * 3,
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        opacity: Math.random() * 0.6 + 0.3,
      });
    }

    // Scattered ambient particles - 13 particles
    for (let i = 37; i < 50; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 2,
        duration: Math.random() * 3 + 3,
        delay: Math.random() * 2,
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        opacity: Math.random() * 0.3 + 0.1,
      });
    }

    setParticles(newParticles);
  }, []);

  // Generate random sparkles periodically
  useEffect(() => {
    const sparkleInterval = setInterval(() => {
      // Generate 1-2 sparkles at once
      const sparkleCount = Math.floor(Math.random() * 2) + 1;

      for (let i = 0; i < sparkleCount; i++) {
        const edge = Math.floor(Math.random() * 4);
        let x = 0;
        let y = 0;

        if (edge === 0) {
          x = Math.random() * 100;
          y = Math.random() * 10;
        } else if (edge === 1) {
          x = 90 + Math.random() * 10;
          y = Math.random() * 100;
        } else if (edge === 2) {
          x = Math.random() * 100;
          y = 90 + Math.random() * 10;
        } else {
          x = Math.random() * 10;
          y = Math.random() * 100;
        }

        const newSparkle = {
          id: Date.now() + Math.random() + i,
          x,
          y,
          timestamp: Date.now(),
        };

        setSparkles((prev) => [...prev, newSparkle]);

        // Remove sparkle after animation completes
        setTimeout(() => {
          setSparkles((prev) => prev.filter((s) => s.id !== newSparkle.id));
        }, 2000);
      }
    }, 800);

    return () => clearInterval(sparkleInterval);
  }, []);

  return (
    <Box
      sx={{
        position: 'absolute',
        top: '-20px',
        left: '-20px',
        right: '-20px',
        bottom: '-20px',
        zIndex: 1,
        filter: 'drop-shadow(0 0 20px rgba(139, 90, 43, 0.6))',
        display: 'flex',
      }}
      style={{
        background: `url(${borderFrame}) center/100% 100% no-repeat`,
      }}
    >
      {/* Vine glow effect layer */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          background: `
            radial-gradient(circle at 10% 10%, rgba(212, 175, 55, 0.15) 0%, transparent 15%),
            radial-gradient(circle at 90% 10%, rgba(212, 175, 55, 0.15) 0%, transparent 15%),
            radial-gradient(circle at 10% 90%, rgba(212, 175, 55, 0.15) 0%, transparent 15%),
            radial-gradient(circle at 90% 90%, rgba(212, 175, 55, 0.15) 0%, transparent 15%),
            radial-gradient(circle at 50% 5%, rgba(139, 111, 71, 0.1) 0%, transparent 10%),
            radial-gradient(circle at 50% 95%, rgba(139, 111, 71, 0.1) 0%, transparent 10%),
            radial-gradient(circle at 5% 50%, rgba(139, 111, 71, 0.1) 0%, transparent 10%),
            radial-gradient(circle at 95% 50%, rgba(139, 111, 71, 0.1) 0%, transparent 10%)
          `,
          animation: 'vineGlow 4s ease-in-out infinite',
          willChange: 'opacity',
          '@keyframes vineGlow': {
            '0%, 100%': {
              opacity: 0.6,
            },
            '50%': {
              opacity: 1,
            },
          },
        }}
      />

      {/* Ambient particles around the border - optimized with shared animations */}
      <style>
        {`
          @keyframes particleFloat {
            0%, 100% { transform: translateY(0px) scale(1) rotate(0deg); opacity: 0; }
            10% { opacity: 0.6; }
            50% { transform: translateY(-20px) scale(1.3) rotate(180deg); opacity: 0.8; }
            90% { opacity: 0.6; }
          }
          @keyframes particleDrift {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0; }
            25% { transform: translate(8px, -8px) scale(1.2); opacity: 0.8; }
            50% { transform: translate(0, -16px) scale(1.4); opacity: 0.9; }
            75% { transform: translate(-8px, -8px) scale(1.2); opacity: 0.8; }
          }
          @keyframes particlePulse {
            0%, 100% { transform: scale(1); opacity: 0; }
            50% { transform: scale(1.8); opacity: 0.7; }
          }
        `}
      </style>
      {particles.map((particle, index) => {
        const movementType = index % 3;
        const animationName =
          movementType === 0
            ? 'particleFloat'
            : movementType === 1
              ? 'particleDrift'
              : 'particlePulse';

        return (
          <Box
            key={particle.id}
            sx={{
              position: 'absolute',
              borderRadius: '50%',
              pointerEvents: 'none',
              willChange: 'transform, opacity',
            }}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              opacity: particle.opacity,
              boxShadow: `0 0 ${particle.size * 3}px ${particle.color}, 0 0 ${particle.size * 6}px ${particle.color}40`,
              animation: `${animationName} ${particle.duration}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`,
            }}
          />
        );
      })}

      {/* Dynamic sparkle bursts */}
      {sparkles.map((sparkle) => (
        <Box
          key={sparkle.id}
          sx={{
            position: 'absolute',
            width: '20px',
            height: '20px',
            pointerEvents: 'none',
            willChange: 'transform, opacity',
          }}
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
          }}
        >
          {/* Star shape sparkle */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '100%',
              height: '100%',
              transform: 'translate(-50%, -50%)',
              '&::before, &::after': {
                content: '""',
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '100%',
                height: '2px',
                background: 'linear-gradient(90deg, transparent, #FFD700, transparent)',
                transform: 'translate(-50%, -50%)',
                boxShadow: '0 0 8px #FFD700',
              },
              '&::after': {
                transform: 'translate(-50%, -50%) rotate(90deg)',
              },
              animation: 'sparkle 2s ease-out forwards',
              '@keyframes sparkle': {
                '0%': {
                  opacity: 0,
                  transform: 'translate(-50%, -50%) scale(0) rotate(0deg)',
                },
                '20%': {
                  opacity: 1,
                  transform: 'translate(-50%, -50%) scale(1) rotate(90deg)',
                },
                '100%': {
                  opacity: 0,
                  transform: 'translate(-50%, -50%) scale(0.3) rotate(180deg)',
                },
              },
            }}
          />
          {/* Additional diagonal lines for 8-point star */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '100%',
              height: '100%',
              transform: 'translate(-50%, -50%) rotate(45deg)',
              '&::before, &::after': {
                content: '""',
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '70%',
                height: '1.5px',
                background: 'linear-gradient(90deg, transparent, #FFA500, transparent)',
                transform: 'translate(-50%, -50%)',
                boxShadow: '0 0 6px #FFA500',
              },
              '&::after': {
                transform: 'translate(-50%, -50%) rotate(90deg)',
              },
              animation: 'sparkle 2s ease-out forwards',
            }}
          />
          {/* Center glow */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: '0 0 12px #FFD700, 0 0 24px #FFA500',
              transform: 'translate(-50%, -50%)',
              animation: 'sparkleCenter 2s ease-out forwards',
              '@keyframes sparkleCenter': {
                '0%': {
                  opacity: 0,
                  transform: 'translate(-50%, -50%) scale(0)',
                },
                '20%': {
                  opacity: 1,
                  transform: 'translate(-50%, -50%) scale(1)',
                },
                '100%': {
                  opacity: 0,
                  transform: 'translate(-50%, -50%) scale(0.2)',
                },
              },
            }}
          />
        </Box>
      ))}

      {children}
    </Box>
  );
};
