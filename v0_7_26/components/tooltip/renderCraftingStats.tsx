import { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import {
  CraftingStatistic,
  craftingStatToName,
  craftingStatistics,
  fractionalCraftingStats,
  lowerIsBetterCraftingStats,
  percentageCraftingStats,
  unsignedCraftingStats,
  uncommonCraftingStatTooltips,
  uncommonStatTooltips,
  combatStatToName,
  combatStatistics,
} from '../../types/stat';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine, statDiffSuffix } from './tooltipUtils';
import { addedRowSx, removedRowSx } from './renderCombatStats';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';

/** Accepts flat equipment stats and buff scaling expressions, matching combat stat explanations. */
export const renderUncommonCraftingStatTooltips = (
  stats: Partial<Record<CraftingStatistic, unknown>>,
  auxOutput: ReactNode[],
  alreadyCreated: Set<string>,
  isAux = true,
) => {
  for (const stat of craftingStatistics) {
    const description = uncommonCraftingStatTooltips[stat];
    if (!stats[stat] || !description || alreadyCreated.has(stat)) continue;
    alreadyCreated.add(stat);
    auxOutput.push(
      <GameTooltipBox isAux={isAux} key={`uncommon-${stat}`}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
          >
            <Typography sx={{ fontSize: '200%', fontWeight: 600 }}>
              {t(craftingStatToName[stat], {}, 'craftingStat')}
            </Typography>
            {combatStatistics.some(
              (combatStat) =>
                combatStatToName[combatStat] === craftingStatToName[stat] &&
                uncommonStatTooltips[combatStat] &&
                uncommonStatTooltips[combatStat] !== description,
            ) && (
              <Typography color="text.secondary">{t('Crafting', {}, 'statCategory')}</Typography>
            )}
          </Box>
          <TooltipLine>{parseTooltipLine(t(description))}</TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }
};

// Converts a stored crafting stat value to the number actually shown in the tooltip, so that
// comparison diffs are computed in the same units as the displayed value.
const craftingDisplayValue = (stat: CraftingStatistic, statVal: number): number => {
  if (!percentageCraftingStats.has(stat)) return statVal;
  if (fractionalCraftingStats.has(stat)) return Math.floor(statVal * 100);
  if (unsignedCraftingStats.has(stat)) return Math.floor(statVal);
  return statVal;
};

export const renderCraftingStats = (
  stats: Partial<Record<CraftingStatistic, number>>,
  output: ReactNode[],
  // When provided, each stat line shows an inline diff comparing against the other item's value.
  otherStats?: Partial<Record<CraftingStatistic, number>>,
) => {
  const compare = otherStats !== undefined;
  for (const stat of craftingStatistics) {
    const statVal = stats[stat] ?? 0;
    const otherVal = otherStats?.[stat] ?? 0;
    // Skip stats absent from both items; in compare mode a stat only the other item has is still
    // rendered so the loss is visible.
    if (!statVal && !(compare && otherVal)) continue;

    const isPercent = percentageCraftingStats.has(stat);
    const displayVal = craftingDisplayValue(stat, statVal);
    const otherDisplay = compare ? craftingDisplayValue(stat, otherVal) : undefined;
    // A fully added / removed stat colours the whole row AND gets the inline
    // "(+X)" delta appended so the player can see the magnitude of the change
    // as a number rather than only inferring it from the row colour (issue
    // #8826).
    const isAdded = compare && statVal !== 0 && otherVal === 0;
    const isRemoved = compare && statVal === 0 && otherVal !== 0;
    const negativeIsGood = lowerIsBetterCraftingStats.has(stat);
    const diff = compare ? statDiffSuffix(displayVal, otherDisplay, isPercent, negativeIsGood) : '';
    const rowSx = isAdded
      ? negativeIsGood
        ? removedRowSx
        : addedRowSx
      : isRemoved
        ? negativeIsGood
          ? addedRowSx
          : removedRowSx
        : undefined;

    if (isPercent) {
      // successChanceBonus is stored as a fraction (0.05 = 5%); convert for display.
      // Unsigned percentages floor first so
      // the result is a clean integer (e.g. "100%"), while signed percentages defer
      // rounding to formatNumber's own handling.
      const unsigned = unsignedCraftingStats.has(stat);
      const sign = unsigned ? '' : displayVal > 0 ? '+' : '';
      output.push(
        <TooltipLine sx={rowSx}>
          {parseTooltipLine(
            t('{name}: <num>{value}%</num>', {
              name: t(craftingStatToName[stat], {}, 'craftingStat'),
              value: sign + formatNumber(displayVal),
            }) + diff,
          )}
        </TooltipLine>,
      );
    } else {
      output.push(
        <TooltipLine sx={rowSx}>
          {parseTooltipLine(
            t('{name}: <num>{value}</num>', {
              name: t(craftingStatToName[stat], {}, 'craftingStat'),
              value: statVal > 0 ? '+' + formatNumber(statVal) : formatNumber(statVal),
            }) + diff,
          )}
        </TooltipLine>,
      );
    }
  }
};
