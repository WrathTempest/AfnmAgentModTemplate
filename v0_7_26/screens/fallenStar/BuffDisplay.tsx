import React from 'react';
import { Buff } from '../../types';
import { BuffIcon } from '../../components/game/BuffIcon';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { PlayerEntity } from '../../types';
import { BreakthroughState } from '../../types/breakthrough';
import { Box } from '@mui/material';

interface BuffDisplayProps {
  buffs: Buff[];
  showCountered: boolean;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  characterBuffMap?: Record<string, number>;
  isPositive?: boolean;
}

export const BuffDisplay: React.FC<BuffDisplayProps> = ({ buffs, showCountered, characterBuffMap = {} }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  return (
    <>
      {buffs.map((buff, index) => {
        const isCountered = showCountered && Object.values(characterBuffMap).includes(index);
        return (
          <Box
            key={`${buff.name}-${index}`}
            sx={{
              display: 'flex',
              ml: '2px',
              mr: '2px',
            }}
          >
            <BuffIcon
              buff={buff}
              entity={() => getPlayerCombatEntity()}
              size={50}
              background={'darkred'}
              avatarSx={{
                border: '2px outset gold',
                opacity: isCountered ? 0.3 : 1,
                filter: isCountered ? 'grayscale(100%)' : 'none',
              }}
            />
          </Box>
        );
      })}
    </>
  );
};
