import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Box, keyframes } from '@mui/material';
import Prando from 'prando';

import screenImage from '../../assets/dualCultivation/screen.png';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';

interface DualCultivationVisualEffectProps {
  satisfaction: number;
  maxSatisfaction: number;
  animations: string;
}

const shakeAnimation = keyframes`
  0% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(5px, 5px) rotate(2deg); }
  50% { transform: translate(0, 0) rotate(0eg); }
  75% { transform: translate(-5px, 5px) rotate(-2deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
`;

// Inline style carrying CSS custom properties alongside normal style props.
type StyleWithVars = React.CSSProperties & Record<`--${string}`, string | number>;

const DualCultivationVisualEffect: React.FC<DualCultivationVisualEffectProps> = ({
  satisfaction,
  maxSatisfaction,
  animations,
}) => {
  const vfxQuality = useContext(VfxContext).quality;
  const safeMaxSatisfaction = maxSatisfaction > 0 ? maxSatisfaction : 0;
  const satisfactionPercentage =
    safeMaxSatisfaction > 0 ? Math.max(0, satisfaction / safeMaxSatisfaction) : 0;

  const [satisfactionAnim, setSatisfactionAnim] = useState(false);

  useEffect(() => {
    const split = animations.split(',');

    if (split.includes('satisfaction')) {
      setSatisfactionAnim(true);
      setTimeout(() => setSatisfactionAnim(false), 500);
    }
  }, [animations]);

  const getHeartCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 10;
      case 'medium':
        return 30;
      case 'high':
        return 60;
    }
  };

  const hearts = useMemo(() => {
    if (vfxQuality === 'off') return [];

    const rng = new Prando();
    const heartCount = Math.max(5, getHeartCount() * satisfactionPercentage);
    const w = window.innerWidth;
    const h = window.innerHeight;

    return Array.from({ length: heartCount }, (_, i) => {
      const startX = w * 0.5;
      const startY = h * 0.5;
      const angle = rng.next(0, -Math.PI);
      const distance = rng.next(w * 0.1, w * 0.3);
      const endX = startX + Math.cos(angle) * distance;
      const endY = startY + Math.sin(angle) * distance;

      // Calculate the rotation angle based on the movement direction
      const rotationAngle = (Math.atan2(endY - startY, endX - startX) * 180) / Math.PI + 90;

      const size = rng.next(10, 30);
      const animDur = rng.next(2, 4) / (0.5 + satisfactionPercentage * 0.5);
      const delay = rng.next(0, 5);

      // The per-heart trajectory rides on inline `style` via CSS variables so
      // every heart shares one static `moveHeart` keyframe and one emotion
      // class. Interpolating these continuous values into `sx`/keyframes
      // instead would mint a fresh, never-evicted rule per heart on every
      // satisfaction change.
      const style: StyleWithVars = {
        width: `${size}px`,
        height: `${size}px`,
        animationDuration: `${animDur}s`,
        animationDelay: `-${delay}s`,
        '--start-x': `${startX}px`,
        '--start-y': `${startY}px`,
        '--end-x': `${endX}px`,
        '--end-y': `${endY}px`,
        '--rot': `${rotationAngle}deg`,
      };

      return { key: i, style };
    });
  }, [vfxQuality, satisfactionPercentage]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '40vw',
        height: '40vw',
      }}
    >
      {hearts.map((heart) => (
        <Box
          key={heart.key}
          style={heart.style}
          sx={{
            position: 'absolute',
            top: '-30%',
            left: '-75%',
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M10 3.22l-.61-.6a5.5 5.5 0 0 0-7.78 7.77L10 18.78l8.39-8.4a5.5 5.5 0 0 0-7.78-7.77l-.61.61z' fill='%23ff69b4'/%3E%3C/svg%3E\")",
            backgroundSize: 'contain',
            animationName: 'moveHeart',
            animationTimingFunction: 'ease-out',
            animationIterationCount: 'infinite',
            opacity: 0,
            '@keyframes moveHeart': {
              '0%': {
                transform: 'translate(var(--start-x), var(--start-y)) scale(0) rotate(var(--rot))',
                opacity: 1,
              },
              '80%': {
                opacity: 1,
              },
              '100%': {
                transform: 'translate(var(--end-x), var(--end-y)) scale(1) rotate(var(--rot))',
                opacity: 0,
              },
            },
          }}
        />
      ))}
      <Box
        component="img"
        src={screenImage}
        style={{
          animation: satisfactionAnim ? `${shakeAnimation} 500ms ease-in-out` : undefined,
        }}
        sx={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
          objectFit: 'contain',
          borderRadius: '10px',
        }}
      />
    </Box>
  );
};

export default React.memo(DualCultivationVisualEffect);
