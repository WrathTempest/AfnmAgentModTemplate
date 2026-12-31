import { Box } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useAnimSfx } from '../../../components/audio/useAnimSfx';
import { entityAnchor } from './entityAnchor';

interface WeaponShrapnelEffectProps {
  source: DOMRect;
  target: DOMRect;
  getSafeDuration: (baseDuration: number) => number;
}

// Inline style carrying a CSS custom property alongside normal style props.
type StyleWithVars = React.CSSProperties & Record<`--${string}`, string | number>;

const WeaponShrapnelEffect: React.FC<WeaponShrapnelEffectProps> = ({
  source,
  target,
  getSafeDuration,
}) => {
  const playSfx = usePlaySfx();
  useAnimSfx('WeaponAttack', true, playSfx);

  const { x: sx, y: sy } = entityAnchor(source);
  const { x: tx, y: ty } = entityAnchor(target);

  const distance = Math.sqrt((tx - sx) ** 2 + (ty - sy) ** 2);
  const angle = Math.atan2(ty - sy, tx - sx) * (180 / Math.PI);
  const duration = getSafeDuration(250);

  // Per-shard geometry varies with the combatants' on-screen positions. It is
  // applied through inline `style` (and a `--beam-len` CSS variable consumed by
  // the otherwise-static keyframes) so it never mints a new emotion class /
  // keyframe per attack, which would accumulate for the whole session.
  const beamLen = `${distance}px`;
  const shardStyle: StyleWithVars = {
    left: sx,
    top: sy,
    width: beamLen,
    transform: `rotate(${angle}deg) translateY(-6px)`,
    '--beam-len': beamLen,
  };
  const coreStyle: StyleWithVars = {
    left: sx,
    top: sy,
    width: beamLen,
    transform: `rotate(${angle}deg) translateY(-1.5px)`,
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
      {/* Single metallic shard with gradient */}
      <Box
        style={{
          animation: `shardStrike ${duration}ms ease-in forwards`,
          ...shardStyle,
        }}
        sx={{
          position: 'absolute',
          height: '12px',
          background: `linear-gradient(90deg,
            transparent 0%,
            rgba(255,255,255,0.5) 10%,
            #c0c0c0 20%,
            #808080 50%,
            #808080 70%,
            #404040 90%,
            transparent 100%)`,
          borderRadius: '2px 50% 50% 2px',
          transformOrigin: '0 50%',
          filter: 'drop-shadow(0 0 6px rgba(192,192,192,0.8))',
          '@keyframes shardStrike': {
            '0%': {
              opacity: 1,
              width: 'var(--beam-len)',
            },
            '70%': {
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

      {/* Bright metallic core */}
      <Box
        style={{
          animation: `shardCore ${duration}ms ease-in forwards`,
          ...coreStyle,
        }}
        sx={{
          position: 'absolute',
          height: '3px',
          background: `linear-gradient(90deg,
            transparent 0%,
            rgba(255,255,255,0.8) 15%,
            rgba(255,255,255,1) 30%,
            rgba(255,255,255,1) 80%,
            transparent 100%)`,
          borderRadius: '1px 50% 50% 1px',
          transformOrigin: '0 50%',
          '@keyframes shardCore': {
            '0%': {
              opacity: 1,
              width: 'var(--beam-len)',
            },
            '65%': {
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

export default React.memo(WeaponShrapnelEffect);
