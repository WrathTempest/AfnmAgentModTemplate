import { Box } from '@mui/material';
import React, { useContext } from 'react';
import { Buff, FloatingCombatImage, ScatterCombatImage } from '../../types/buff';
import { BuffComparer } from './BuffComparer';
import { BuffFloat } from './BuffFloat';
import { MemoBuffScatter } from './BuffScatter';
import { RenderBounds } from './RenderBounds';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';

interface BuffImagesProps {
  buffs: Buff[];
  enemyBounds: React.MutableRefObject<RenderBounds>;
  left: boolean;
}
const BuffImages: React.FC<BuffImagesProps> = ({ buffs, enemyBounds, left }) => {
  const vfxContext = useContext(VfxContext);

  if (vfxContext.accessibilityMode) {
    return null;
  }

  const mergeBuffs = new Set<string>();
  buffs
    .filter((e) => e.combatImage?.position === 'floating' && e.stacks > 0)
    .forEach((e) => {
      const mergedImage = (e.combatImage as FloatingCombatImage).mergedImage;
      if (mergedImage && buffs.find((e) => e.name === mergedImage.otherBuff)) {
        mergeBuffs.add(mergedImage.otherBuff);
      }
    });

  return (
    <Box
      id="buffImage"
      aria-hidden="true"
      sx={{
        maxHeight: 0,
        position: 'relative',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      {buffs
        .filter((e) => !mergeBuffs.has(e.name))
        .filter((e) => e.combatImage?.position === 'floating')
        .map((e, i) => {
          if (e.combatImage?.position !== 'floating') {
            return;
          }

          const mergedImage = e.combatImage.mergedImage;
          const otherBuff = mergedImage
            ? buffs.find((e) => e.name === mergedImage.otherBuff)
            : undefined;
          if (mergedImage && otherBuff?.stacks && e.stacks) {
            return (
              <BuffFloat
                key={e.uniqueId ?? e.name + i}
                name={e.name}
                stacks={(e.stacks + otherBuff.stacks) / 2}
                combatImage={{ ...e.combatImage, image: mergedImage.image } as FloatingCombatImage}
                enemyBounds={enemyBounds}
                needsFlip={!left}
                offset={e.combatImage.offset}
              />
            );
          }

          return (
            <BuffFloat
              key={e.uniqueId ?? e.name + i}
              name={e.name}
              stacks={e.stacks}
              combatImage={e.combatImage as FloatingCombatImage}
              enemyBounds={enemyBounds}
              needsFlip={!left}
              offset={e.combatImage.offset}
            />
          );
        })}
      {buffs
        .filter((e) => e.combatImage?.position === 'scatter')
        .map((e, i) => {
          const combatImage = e.combatImage as ScatterCombatImage;
          return (
            <MemoBuffScatter
              key={e.uniqueId ?? e.name + i}
              stacks={Math.min(25, e.stacks)}
              name={e.name}
              image={combatImage.image}
              enemyBounds={enemyBounds}
              needsFlip={!left}
            />
          );
        })}
    </Box>
  );
};
export const MemoBuffImages = React.memo(BuffImages, BuffComparer);
