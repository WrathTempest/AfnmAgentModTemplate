import { useContext } from 'react';
import { Box } from '@mui/material';
import type { ShieldCombatImage } from '../../types/buff';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';

/** Classic combat's attached shield. It has no avatar, attacks, movement or HP bar. */
export function BuffShield({
  image,
  stacks,
  left,
}: {
  image: ShieldCombatImage;
  stacks: number;
  left: boolean;
}) {
  const { vfxScale } = useContext(GameSettings);
  if (stacks <= 0) return null;
  const url =
    image.imageOverrides?.findLast((entry) => entry.stacks <= stacks)?.image ?? image.image;
  return (
    <Box
      component="img"
      src={url}
      alt=""
      aria-hidden="true"
      sx={{
        position: 'absolute',
        left: left ? '60%' : '-5%',
        top: '10%',
        width: '45%',
        height: '75%',
        objectFit: 'contain',
        pointerEvents: 'none',
        zIndex: 6,
      }}
      style={{ transform: `scale(${(image.scale ?? 1) * vfxScale})` }}
    />
  );
}
