import { Box } from '@mui/material';
import React, { useContext } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { ForegroundCombatImage } from '../../types/buff';

interface BuffForegroundProps {
  buffName: string;
  stacks: number;
  combatImage: ForegroundCombatImage;
  needsFlip: boolean;
}

const BuffForeground: React.FC<BuffForegroundProps> = ({
  buffName,
  stacks,
  combatImage,
  needsFlip,
}) => {
  const speedMult = useContext(CombatContext).speedMult;

  const getImage = (): string => {
    if (combatImage.imageOverrides) {
      const override = combatImage.imageOverrides.findLast((e) => e.stacks <= stacks);
      if (override) {
        return override.image;
      }
    }

    return combatImage.image;
  };
  const image = getImage();
  const scale = (combatImage.scale ?? 1) + Math.min(stacks * (combatImage.stacksScale ?? 0), 2);
  const opacity =
    stacks === 0
      ? 0
      : (combatImage.baseOpacity ?? 0.5) + (combatImage.stacksOpacity ?? 0.3) * stacks;

  return (
    <Box
      key={buffName}
      aria-hidden="true"
      style={{
        transform: needsFlip ? 'scale3d(-1,1,1)' : undefined,
      }}
      sx={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <Box
        component="img"
        src={image}
        sx={{
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain',
        }}
        style={{
          transform: `scale3d(${scale},${scale},1)`,
          opacity: opacity,
          transition: `${0.5 * speedMult}s opacity, ${0.5 * speedMult}s transform`,
        }}
      />
    </Box>
  );
};

export default React.memo(BuffForeground);
