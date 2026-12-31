import { Box, Typography, Avatar } from '@mui/material';
import React, { ReactNode } from 'react';
import { itemKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { soilConditionMap } from '../../data/crops/soilConditions';
import type { DeviceTooltipProps } from '../../types/components';

export const DeviceTooltip: React.FC<DeviceTooltipProps> = ({ device, isAux }) => {
  const effectLines: ReactNode[] = [];

  device.deviceEffects.forEach((effect, index) => {
    let effectText = '';
    switch (effect.type) {
      case 'harvester':
        effectText = t(
          'Automatically harvests <num>1</num> adjacent mature crop every <num>{interval}</num> days. Harvested items are stored within.',
          { interval: effect.harvestInterval ?? 0 },
        );
        break;
      case 'growthBoost':
        effectText = t(
          'Growth speed <num>{sign}{percent}%</num> for adjacent crops',
          {
            sign: effect.boostAmount! >= 0 ? '+' : '',
            percent: (effect.boostAmount! * 100).toFixed(0),
          },
        );
        break;
      case 'yieldBoost':
        effectText = t('Harvest yield <num>{sign}{percent}%</num> for adjacent crops', {
          sign: effect.boostAmount! >= 0 ? '+' : '',
          percent: (effect.boostAmount! * 100).toFixed(0),
        });
        break;
      case 'universalSoil':
        effectText = t('Provides <name>soil conditions</name> to adjacent crops:');
        break;
    }

    effectLines.push(<TooltipLine key={index}>{parseTooltipLine(effectText)}</TooltipLine>);

    // For universal soil, show each condition with its icon and a plus symbol
    if (effect.type === 'universalSoil' && effect.soilConditions) {
      effect.soilConditions.forEach((condition, condIndex) => {
        const soilCondition = soilConditionMap[condition];
        if (soilCondition) {
          effectLines.push(
            <Box
              key={`${index}-condition-${condIndex}`}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                ml: 2,
                mt: 0.5
              }}>
              <Typography sx={{ color: '#4ade80', fontWeight: 'bold', fontSize: '14px' }}>
                {t('+')}
              </Typography>
              <Avatar
                src={soilCondition.icon}
                sx={{
                  width: 20,
                  height: 20,
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                }}
              />
              <TooltipLine>{t(soilCondition.displayName ?? soilCondition.name)}</TooltipLine>
            </Box>,
          );
        }
      });
    }
  });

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
          <Typography>
            {t(`${realmToName[device.realm]} (${realmToTier[device.realm]})`)}
          </Typography>
        </Box>
        <ItemHeaderComponent item={device} />
        {effectLines}
        <Box sx={{
          display: "flex"
        }}>
          <Typography>{t(rarityToName[device.rarity], {}, 'rarity')}</Typography>
          <Box sx={{
            flexGrow: 1
          }} />
          <Typography sx={{
            ml: 1
          }}>{t(itemKindToName[device.kind], {}, 'itemKind')}</Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
