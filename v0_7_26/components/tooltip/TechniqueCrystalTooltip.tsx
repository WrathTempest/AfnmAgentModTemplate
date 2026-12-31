import { Box, Typography } from '@mui/material';
import React from 'react';
import { techniqueMap } from '../../data/techniques/techniques';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import type { TechniqueCrystalTooltipProps } from '../../types/components';

export const TechniqueCrystalTooltip: React.FC<TechniqueCrystalTooltipProps> = ({
  item,
  player,
}) => {
  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <ItemHeaderComponent item={item} />
          <Box sx={{
            display: "flex"
          }}>
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography sx={{
              ml: 1
            }}>{t('Technique Crystal')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      <GameTooltipBox isAux={true}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Typography
            sx={{
              fontSize: "200%",
              fontWeight: 600
            }}>
            {t('Possible Techniques')}
          </Typography>
          {item.techniques.map((e) => (
            <TooltipLine>
              {player.knownTechniques.find((k) => k.name === e)
                ? t(techniqueMap[e]?.displayName ?? techniqueMap[e]?.name ?? e)
                : '????'}
            </TooltipLine>
          ))}
          {item.fallbackTechniques.length > 0 && (
            <TooltipLine>
              {t('+ {count} lower realm technique(s) if all above are known', {
                count: item.fallbackTechniques.length,
              })}
            </TooltipLine>
          )}
        </Box>
      </GameTooltipBox>
    </>
  );
};
