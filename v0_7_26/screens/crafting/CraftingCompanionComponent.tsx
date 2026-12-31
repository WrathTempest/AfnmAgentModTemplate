import { Box } from '@mui/material';
import React from 'react';
import type { CraftingBuff } from '../../types/craftingBuff';
import Prando from 'prando';

interface CraftingCompanionComponentProps {
  buff: CraftingBuff;
  index: number;
}

const CraftingCompanionComponent: React.FC<CraftingCompanionComponentProps> = ({ buff, index }) => {
  const image = buff.companionImage ?? buff.icon;

  const rng = new Prando(buff.name + index);

  return (
    <Box
      style={{
        animation: `companionBreathing ${rng.next(4.5, 5.5)}s infinite`,
        animationDelay: `${rng.next(1.3, 1.6)}s`,
      }}
      sx={{
        width: '27vw',
        height: '27vw',
        position: 'relative',
        mb: '-6vw',
        left: '2vw',
        transformOrigin: 'bottom center',

        '@keyframes companionBreathing': {
          '0%': { transform: 'scale3d(1, 1, 1)' },
          '25%, 30%': { transform: 'scale3d(1.01, 1.01, 1)' },
          '60%': { transform: 'scale3d(1, 1, 1)' },
          '100%': { transform: 'scale3d(1, 1, 1)' },
        },
      }}
    >
      <Box
        component="img"
        src={image}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          bottom: 0,
          objectFit: 'contain',
        }}
      />
    </Box>
  );
};

export default React.memo(CraftingCompanionComponent);
