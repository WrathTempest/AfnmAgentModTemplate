import React from 'react';
import { ItemTooltip } from './ItemTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { Box, Avatar } from '@mui/material';
import { soilConditionMap } from '../../data/crops/soilConditions';
import { TooltipLine } from './TooltipLine';
import { getFullItem } from '../../util/getFullItem';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { parseTooltipLine } from './tooltipUtils';
import { t } from '../../util/translation';
import ItemComponent from '../game/ItemComponent';
import { getCropByRef } from '../../util/getCropByRef';
import type { CropTooltipProps } from '../../types/components';

export const CropTooltip: React.FC<CropTooltipProps> = ({
  cropRef,
  player,
  inventory,
  growthBoost = 0,
  yieldBoost = 0,
  showEffectPreview = false,
  showItemPreview = true,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  // Look up the crop data
  const crop = getCropByRef(cropRef);
  if (!crop) {
    return null;
  }

  // Calculate effective values with boosts
  const effectiveYield = Math.floor(crop.yield * (1 + yieldBoost));
  const effectiveGrowthDays = Math.ceil(crop.growthDays / (1 + growthBoost));

  return (
    <>
      <GameTooltipBox>
        <Box>
          <Box
            sx={{
              display: 'flex',
              gap: 1,
            }}
          >
            <ItemComponent item={getFullItem({ name: crop.item })} equipped={false} size="60px" />
            <Box
              sx={{
                alignSelf: 'center',
              }}
            >
              <TooltipLine>
                {parseTooltipLine(
                  t('{item} <num>x{yield}</num>{suffix} (<num>{held}</num> {heldLabel})', {
                    item: crop.item,
                    yield: effectiveYield,
                    suffix: yieldBoost > 0 ? ` <num>(+${Math.round(yieldBoost * 100)}%)</num>` : '',
                    held: inventory.items.find((e) => e.name === crop.item)?.stacks ?? 0,
                    heldLabel: t('Held'),
                  }),
                )}
              </TooltipLine>
              <TooltipLine>
                {parseTooltipLine(
                  t('Growth days: <num>{days}</num>{suffix}', {
                    days: effectiveGrowthDays,
                    suffix:
                      growthBoost > 0
                        ? ` <num>(-${Math.round(100 - (effectiveGrowthDays / crop.growthDays) * 100)}%)</num>`
                        : '',
                  }),
                )}
              </TooltipLine>
            </Box>
          </Box>

          {showEffectPreview && (growthBoost > 0 || yieldBoost > 0) && (
            <Box
              sx={{
                mt: 1,
                borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                paddingTop: 1,
              }}
            >
              {crop.yield !== effectiveYield && (
                <TooltipLine>
                  {parseTooltipLine(
                    t('Base yield: <num>{base}</num> → Boosted: <num>{boosted}</num>', {
                      base: crop.yield,
                      boosted: effectiveYield,
                    }),
                  )}
                </TooltipLine>
              )}
              {crop.growthDays !== effectiveGrowthDays && (
                <TooltipLine>
                  {parseTooltipLine(
                    t('Base growth: <num>{base}</num> days → Boosted: <num>{boosted}</num> days', {
                      base: crop.growthDays,
                      boosted: effectiveGrowthDays,
                    }),
                  )}
                </TooltipLine>
              )}
            </Box>
          )}
          {crop.cost && (
            <Box
              aria-label={t('Cost: {cost}', { cost: crop.cost })}
              sx={{
                display: 'flex',
                mt: 1,
                gap: 1,
              }}
            >
              <TooltipLine
                sx={{
                  alignSelf: 'center',
                }}
              >
                {t('Cost:')}
              </TooltipLine>
              <Avatar src={soilConditionMap[crop.cost].icon} sx={{ border: '2px solid black' }} />
              <TooltipLine
                sx={{
                  alignSelf: 'center',
                }}
              >
                {t(soilConditionMap[crop.cost].displayName ?? soilConditionMap[crop.cost].name)}
              </TooltipLine>
            </Box>
          )}
          {crop.change && (
            <Box
              aria-label={t('Produces: {change}', { change: crop.change })}
              sx={{
                display: 'flex',
                mt: 1,
                gap: 1,
              }}
            >
              <TooltipLine
                sx={{
                  alignSelf: 'center',
                }}
              >
                {t('Produces:')}
              </TooltipLine>
              <Avatar src={soilConditionMap[crop.change].icon} sx={{ border: '2px solid black' }} />
              <TooltipLine
                sx={{
                  alignSelf: 'center',
                }}
              >
                {t(soilConditionMap[crop.change].displayName ?? soilConditionMap[crop.change].name)}
              </TooltipLine>
            </Box>
          )}
        </Box>
      </GameTooltipBox>
      {showItemPreview && (
        <ItemTooltip
          item={getFullItem({ name: crop.item })}
          equipped={undefined}
          entity={getPlayerCombatEntity()}
          craftingEntity={getPlayerCraftingEntity()}
          player={player}
          isAux
        />
      )}
    </>
  );
};
