import React from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Box, Typography } from '@mui/material';
import { itemKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { parseTooltipLine } from './tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import type { ElixirTooltipProps } from '../../types/components';

export const ElixirTooltip: React.FC<ElixirTooltipProps> = ({
  item,
  player,
  breakthrough,
  isAux,
}) => {
  const qiAmount = player
    ? Math.floor(item.qi * getQiAbsorptionMultiplier(player, breakthrough))
    : item.qi;

  return (
    <GameTooltipBox isAux={isAux}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
        </Box>
        <ItemHeaderComponent item={item} />
        <TooltipLine>
          {parseTooltipLine(t('Qi: <num>+{value}</num>', { value: formatNumber(qiAmount) }))}
        </TooltipLine>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              ml: 1,
            }}
          >
            {t(itemKindToName[item.kind], {}, 'itemKind')}
          </Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
