import { Box } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useAnimSfx } from '../../../components/audio/useAnimSfx';
import { entityAnchor } from './entityAnchor';

interface CelestialBeamEffectProps {
  source: DOMRect;
  target: DOMRect;
  getSafeDuration: (baseDuration: number) => number;
}

// Inline style carrying a CSS custom property alongside normal style props.
type StyleWithVars = React.CSSProperties & Record<`--${string}`, string | number>;

const CelestialBeamEffect: React.FC<CelestialBeamEffectProps> = ({
  source,
  target,
  getSafeDuration,
}) => {
  const playSfx = usePlaySfx();
  useAnimSfx('CelestialAttack', true, playSfx);

  const { x: sx, y: sy } = entityAnchor(source);
  const { x: tx, y: ty } = entityAnchor(target);

  const distance = Math.sqrt((tx - sx) ** 2 + (ty - sy) ** 2);
  const angle = Math.atan2(ty - sy, tx - sx) * (180 / Math.PI);
  const duration = getSafeDuration(180);

  // Beam geometry varies with the combatants' on-screen positions. It is applied
  // through inline `style` (and a `--beam-len` CSS variable consumed by the
  // otherwise-static keyframes) so it never mints a new emotion class / keyframe
  // per attack, which would accumulate for the whole session.
  const beamLen = `${distance}px`;
  const beamStyle: StyleWithVars = {
    left: sx,
    top: sy,
    width: beamLen,
    transform: `rotate(${angle}deg) translateY(-15px)`,
    '--beam-len': beamLen,
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      {/* Single beam with gradient */}
      <Box
        style={{
          animation: `celestialBeam ${duration}ms ease-in forwards`,
          ...beamStyle,
        }}
        sx={{
          position: 'absolute',
          height: '30px',
          background: `linear-gradient(to bottom,
            transparent 0%,
            rgba(255,255,255,0.8) 15%,
            rgba(240,240,240,1) 35%,
            rgba(0,0,0,1) 50%,
            rgba(240,240,240,1) 65%,
            rgba(255,255,255,0.8) 85%,
            transparent 100%)`,
          borderRadius: '15px',
          transformOrigin: '0 50%',
          filter: 'blur(2px) drop-shadow(0 0 10px white)',
          '@keyframes celestialBeam': {
            '0%': {
              opacity: 1,
              width: 'var(--beam-len)',
            },
            '60%': {
              opacity: 1,
              width: 'var(--beam-len)',
            },
            '100%': {
              opacity: 0,
              width: '0px',
            },
          },
        }}
      />
    </Box>
  );
};

export default React.memo(CelestialBeamEffect);
