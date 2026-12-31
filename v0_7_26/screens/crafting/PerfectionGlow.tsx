import { Box } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { MemoSpinningGlow } from './SpinningGlow';
import { getBonusAndChance } from '../../util/craftingUtils';

const PerfectionGlow: React.FC = () => {
  const perfection = useSelector(
    (state: RootState) => state.crafting.progressState?.perfection ?? 0,
  );
  const recipePerfection = useSelector(
    (state: RootState) => state.crafting.recipeStats?.perfection ?? 1,
  );

  const perfectionChance = getBonusAndChance(perfection, recipePerfection);

  const opacity = (perfectionChance.guaranteed + perfectionChance.bonusChance) * 0.7;
  if (opacity < 0.1) {
    return null;
  }

  return (
    <Box
      id="spinningGlow"
      sx={{
        transition: 'opacity 1s linear',
      }}
      style={{
        opacity: opacity,
        filter: `hue-rotate(${-40 + 80 * opacity}deg)`,
      }}
    >
      <MemoSpinningGlow />
    </Box>
  );
};
export const MemoPerfectionGlow = React.memo(PerfectionGlow);
