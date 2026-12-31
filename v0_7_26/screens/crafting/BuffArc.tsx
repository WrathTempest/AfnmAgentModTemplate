import { Box } from '@mui/material';
import React, { ReactNode } from 'react';
import { CraftingBuff } from '../../types/craftingBuff';
import { BuffComparer } from './BuffComparer';
import BuffImageComponent from './BuffImageComponent';
import { BindPoint } from './bindPoint';

interface BuffArcProps {
  buffs: CraftingBuff[];
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}

const BuffArc: React.FC<BuffArcProps> = ({ buffs, getPosition }) => {
  const addBuffArcImages = () => {
    const output: ReactNode[] = [];

    let current = 0;
    let flip = false;
    for (let i = 0; i < buffs.length; i++) {
      const angle = flip ? 180 - current : current - 15;
      const radians = angle * (Math.PI / 180);

      current -= 40;

      const x = Math.cos(radians);
      const y = Math.sin(radians);

      const e = buffs[i];

      output.push(
        <Box
          key={e.name}
          style={{
            left: `calc(10vw*${x} + 10vw)`,
            top: `calc(10vw*${y} + 10vw)`,
          }}
          sx={{
            position: 'absolute',
            transition: '0.5s left, 0.5s top',
          }}
        >
          <BuffImageComponent key={e.name} size="80px" buff={e} getPosition={getPosition} />
        </Box>,
      );
    }

    return output;
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        zIndex: 2,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          pointerEvents: 'none',
        }}
      >
        {addBuffArcImages()}
      </Box>
    </Box>
  );
};

export default React.memo(BuffArc, BuffComparer);
