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
import type { LocalMapTooltipProps } from '../../types/components';

export const LocalMapTooltip: React.FC<LocalMapTooltipProps> = ({ item, isAux }) => {
  const { encounterCount, modifier, realm } = item;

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
          <Typography>{t(`${realmToName[realm]} (${realmToTier[realm]})`)}</Typography>
        </Box>
        <ItemHeaderComponent item={item} />
        <TooltipLine>
          {parseTooltipLine(
            t('<name>Horde size:</name> <num>{min}</num> – <num>{max}</num>', {
              min: encounterCount.min,
              max: encounterCount.max,
            }),
          )}
        </TooltipLine>
        {modifier ? (
          <>
            <TooltipLine>
              {parseTooltipLine(
                t('<name>Modifier:</name> {name}', {
                  name: modifier.displayName ? t(modifier.displayName) : modifier.name,
                }),
              )}
            </TooltipLine>
            <TooltipLine>
              {parseTooltipLine(
                t('<name>Yield:</name> <num>{mult}x</num>', { mult: modifier.yieldMult }),
              )}
            </TooltipLine>
          </>
        ) : (
          <TooltipLine>{parseTooltipLine(t('<name>Modifier:</name> 1x'))}</TooltipLine>
        )}
        <Box
          sx={{
            display: 'flex',
            mt: 1,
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
