import React from 'react';
import { Box } from '@mui/material';
import { tr } from '../../util/translation';
import type { IncursionKind } from '../../types/breakthrough';
import type { Translatable } from '../../types';
import fallenStarIcon from '../../assets/locations/icon/fallenStar.png';
import skullIcon from '../../assets/screens/mysticalRegion/stepEncounter.png';
import bossSkullIcon from '../../assets/screens/mysticalRegion/stepEncounterBoss.png';

export interface KindVisual {
  title: Translatable;
  description: Translatable;
  bubbleBg: string;
  glowLow: string;
  glowHigh: string;
  symbolFilter: string;
}

export const KIND_VISUALS: Record<IncursionKind, KindVisual> = {
  normal: {
    title: tr('Firmament Incursion', {}, 'lifeScreen'),
    description: 'The firmament has breached into your budding soul world. Push it back.',
    bubbleBg:
      'radial-gradient(circle at 40% 35%, rgba(255, 232, 140, 0.95) 0%, rgba(220, 180, 40, 0.75) 40%, rgba(120, 90, 0, 0.4) 75%, rgba(120, 90, 0, 0) 100%)',
    glowLow:
      '0 0 24px rgba(255, 215, 80, 0.85), 0 0 56px rgba(220, 180, 40, 0.5), inset 0 0 14px rgba(255, 230, 140, 0.7)',
    glowHigh:
      '0 0 38px rgba(255, 225, 100, 1), 0 0 80px rgba(220, 185, 40, 0.7), inset 0 0 16px rgba(255, 235, 160, 0.9)',
    symbolFilter:
      'drop-shadow(0 0 4px rgba(255, 240, 190, 0.9)) drop-shadow(0 0 10px rgba(220, 180, 40, 0.7))',
  },
  horde: {
    title: 'Firmament Horde Incursion',
    description:
      'The firmament has breached into your budding soul world, unleashing a swarm of lesser beasts. Push it back.',
    bubbleBg:
      'radial-gradient(circle at 40% 35%, rgba(255, 190, 120, 0.95) 0%, rgba(220, 130, 30, 0.75) 40%, rgba(130, 60, 0, 0.4) 75%, rgba(130, 60, 0, 0) 100%)',
    glowLow:
      '0 0 24px rgba(255, 170, 60, 0.85), 0 0 56px rgba(220, 130, 30, 0.5), inset 0 0 14px rgba(255, 200, 130, 0.7)',
    glowHigh:
      '0 0 38px rgba(255, 200, 90, 1), 0 0 80px rgba(220, 140, 30, 0.7), inset 0 0 16px rgba(255, 220, 160, 0.9)',
    symbolFilter:
      'drop-shadow(0 0 4px rgba(255, 220, 180, 0.95)) drop-shadow(0 0 10px rgba(220, 130, 30, 0.75))',
  },
  boss: {
    title: 'Firmament Tyrant Incursion',
    description:
      'The firmament has breached into your budding soul world, unleashing a powerful tyrant. Push it back.',
    bubbleBg:
      'radial-gradient(circle at 40% 35%, rgba(255, 110, 90, 0.95) 0%, rgba(210, 25, 25, 0.78) 40%, rgba(110, 0, 0, 0.45) 75%, rgba(110, 0, 0, 0) 100%)',
    glowLow:
      '0 0 26px rgba(255, 50, 50, 0.9), 0 0 60px rgba(220, 25, 25, 0.55), inset 0 0 14px rgba(255, 110, 90, 0.75)',
    glowHigh:
      '0 0 42px rgba(255, 70, 70, 1), 0 0 90px rgba(220, 25, 25, 0.75), inset 0 0 18px rgba(255, 130, 110, 0.95)',
    symbolFilter:
      'drop-shadow(0 0 4px rgba(255, 200, 180, 0.95)) drop-shadow(0 0 12px rgba(220, 30, 30, 0.85))',
  },
};

/**
 * Renders a bubble's inner imagery for a given kind.
 * - normal: a fallen-star orb with a small skull stamped on top of it
 * - horde:  three overlapping skulls clustered together
 * - boss:   a single large boss-skull crest filling the bubble
 */
export const renderIncursionSymbol = (kind: IncursionKind, filter: string): React.ReactNode => {
  if (kind === 'boss') {
    return (
      <Box
        component="img"
        src={bossSkullIcon}
        alt=""
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
        }}
        style={{
          filter: filter,
        }}
      />
    );
  }

  if (kind === 'horde') {
    const skulls: { left: string; top: string; size: string; z: number }[] = [
      { left: '12%', top: '38%', size: '46%', z: 1 },
      { left: '42%', top: '38%', size: '46%', z: 2 },
      { left: '27%', top: '12%', size: '46%', z: 3 },
    ];
    return (
      <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {skulls.map((s, i) => (
          <Box
            key={i}
            component="img"
            src={skullIcon}
            alt=""
            aria-hidden
            sx={{
              position: 'absolute',
              objectFit: 'contain',
            }}
            style={{
              filter: filter,
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              zIndex: s.z,
            }}
          />
        ))}
      </Box>
    );
  }

  // normal
  return (
    <>
      <Box
        component="img"
        src={fallenStarIcon}
        alt=""
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
        }}
        style={{
          filter: filter,
        }}
      />
      <Box
        component="img"
        src={skullIcon}
        alt=""
        aria-hidden
        sx={{
          position: 'absolute',
          right: '-10%',
          bottom: '-10%',
          width: '70%',
          height: '70%',
          objectFit: 'contain',
          filter:
            'drop-shadow(0 0 4px rgba(0, 0, 0, 1)) drop-shadow(0 0 8px rgba(255, 240, 200, 0.95)) drop-shadow(0 0 14px rgba(255, 80, 60, 0.9))',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />
    </>
  );
};
