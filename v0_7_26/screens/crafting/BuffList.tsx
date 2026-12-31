import { Box } from '@mui/material';
import React from 'react';
import { CraftingBuff } from '../../types/craftingBuff';
import { BuffComparer } from './BuffComparer';
import BuffImageComponent from './BuffImageComponent';
import { BindPoint } from './bindPoint';

interface BuffListProps {
  buffs: CraftingBuff[];
  direction: 'row' | 'row-reverse';
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}

const BuffList: React.FC<BuffListProps> = ({ buffs, direction, getPosition }) => {
  return (
    <Box
      sx={{
        position: 'relative',
        mt: '15px',
      }}
    >
      <Box
        style={{
          flexDirection: direction,
          left: direction === 'row' ? 0 : undefined,
          right: direction === 'row-reverse' ? 0 : undefined,
        }}
        sx={{
          position: 'absolute',
          display: 'flex',
          top: 0,
          gap: '5px',
          pointerEvents: 'none',
        }}
      >
        {buffs
          .filter((e) => e.stacks > 0)
          .map((e) => (
            <BuffImageComponent key={e.name} size="60px" buff={e} getPosition={getPosition} />
          ))}
      </Box>
    </Box>
  );
};

export default React.memo(BuffList, BuffComparer);
