import { Box, Typography } from '@mui/material';
import { TooltipLine } from './TooltipLine';
import { GameTooltipBox } from './GameTooltipBox';
import { ReactNode } from 'react';
import { renderCombatStats } from './renderCombatStats';
import { parseTooltipLine } from './tooltipUtils';
import { t } from '../../util/translation';
import { CombatStatistic, CraftingStatistic } from '../../types';
import { evaluateScaling } from '../../util/evaluateScaling';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import type { DestinyTooltipProps } from '../../types/components';

export const DestinyTooltip: React.FC<DestinyTooltipProps> = ({
  destiny,
  isAux,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const effects: ReactNode[] = [];
  const aux: ReactNode[] = [];
  const alreadyCreated = new Set<string>();

  if (destiny.combatStats) {
    const newMap: Partial<Record<CombatStatistic, number>> = {};

    Object.entries(destiny.combatStats).forEach(([key, value]) => {
      const newval = evaluateScaling(
        value,
        { ...getPlayerCombatEntity().stats, stacks: 1 },
        1,
      );
      newMap[key] = newval;
    });
    renderCombatStats(newMap, effects, aux, alreadyCreated);
  }

  if (destiny.craftingStats) {
    const newMap: Partial<Record<CraftingStatistic, number>> = {};

    Object.entries(destiny.craftingStats).forEach(([key, value]) => {
      const newval = evaluateScaling(
        value,
        { ...getPlayerCraftingEntity().stats, stacks: 1 },
        1,
      );
      newMap[key] = newval;
    });
    renderCombatStats(newMap, effects, aux, alreadyCreated);
  }

  if (destiny.charisma) {
    effects.push(
      <TooltipLine>
        {parseTooltipLine(t('Charisma: <num>+{value}</num>', { value: destiny.charisma }))}
      </TooltipLine>,
    );
  }

  if (destiny.lifespan) {
    effects.push(
      <TooltipLine>
        {parseTooltipLine(t('Lifespan: <num>+{value}</num>', { value: destiny.lifespan }))}
      </TooltipLine>,
    );
  }

  if (destiny.qiAbsorption) {
    effects.push(
      <TooltipLine>
        {parseTooltipLine(t('Qi Absorption: <num>+{value}</num>', { value: destiny.qiAbsorption }))}
      </TooltipLine>,
    );
  }

  if (destiny.masteryPoints) {
    effects.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Mastery Points: <num>+{value}</num>', { value: destiny.masteryPoints }),
        )}
      </TooltipLine>,
    );
  }

  if (destiny.locationDiscount) {
    for (const entry of Object.entries(destiny.locationDiscount)) {
      effects.push(
        <TooltipLine>
          {parseTooltipLine(
            t('{name} Discount: <num>+{value}%</num>', {
              name: entry[0],
              value: Math.floor(entry[1] * 100),
            }),
          )}
        </TooltipLine>,
      );
    }
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            sx={{
              fontSize: '200%',
              fontWeight: 600,
            }}
          >
            {t(destiny.name)}
          </Typography>
          <TooltipLine>{parseTooltipLine(t(destiny.description))}</TooltipLine>
          {effects}
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
