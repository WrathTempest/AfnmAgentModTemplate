import { Box, Typography } from '@mui/material';
import React from 'react';
import { itemKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import type { OreExtractorTooltipProps } from '../../types/components';

export const OreExtractorTooltip: React.FC<OreExtractorTooltipProps> = ({ extractor, isAux }) => {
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
          <Typography>
            {t(`${realmToName[extractor.realm]} (${realmToTier[extractor.realm]})`)}
          </Typography>
        </Box>
        <ItemHeaderComponent item={extractor} />
        <TooltipLine>
          {parseTooltipLine(
            t(
              'Installed into an ore vein of this realm or lower, mines <num>{rate}</num> ore each month.',
              { rate: extractor.extractionSpeed },
            ),
          )}
        </TooltipLine>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography>{t(rarityToName[extractor.rarity], {}, 'rarity')}</Typography>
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
            {t(itemKindToName[extractor.kind], {}, 'itemKind')}
          </Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
