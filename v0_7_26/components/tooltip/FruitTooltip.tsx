import { Box, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { elementToName, techniqueElements } from '../../types/element';
import { itemKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import type { FruitTooltipProps } from '../../types/components';

export const FruitTooltip: React.FC<FruitTooltipProps> = ({ fruit, player, isAux }) => {
  const statLines: ReactNode[] = [];

  if (fruit.subKind === 'affinity') {
    statLines.push(
      ...techniqueElements.map((e) => {
        const val = fruit.amounts[e];
        if (!val) {
          return null;
        }

        return (
          <TooltipLine>
            {parseTooltipLine(
              t(`${elementToName[e]}: <num>+{val}</num> (Currently <num>{current}</num>)`, {
                val: val,
                current: formatNumber(player?.affinities[e]),
              }),
            )}
          </TooltipLine>
        );
      }),
    );
  } else if (fruit.subKind === 'lifespan') {
    statLines.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Lifespan: <num>+{years}</num> [[{years} | 1 : year | years]]', {
            years: fruit.years,
          }),
        )}
      </TooltipLine>,
    );
  }

  return (
    <GameTooltipBox isAux={isAux}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column"
        }}>
        <Box sx={{
          display: "flex"
        }}>
          <Typography>{t(`${realmToName[fruit.realm]} (${realmToTier[fruit.realm]})`)}</Typography>
        </Box>
        <ItemHeaderComponent item={fruit} />
        {statLines}
        <Box sx={{
          display: "flex"
        }}>
          <Typography>{t(rarityToName[fruit.rarity], {}, 'rarity')}</Typography>
          <Box sx={{
            flexGrow: 1
          }} />
          <Typography sx={{
            ml: 1
          }}>{t(itemKindToName[fruit.kind], {}, 'itemKind')}</Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
