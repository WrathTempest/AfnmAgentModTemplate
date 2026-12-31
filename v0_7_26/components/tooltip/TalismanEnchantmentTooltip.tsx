import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { rarityToColour } from '../../types/rarity';
import { getEnchantmentDisplayName } from '../../util/getEnchantmentDisplayName';
import { realmToTier } from '../../types/realm';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { t, translateItemBuffGain } from '../../util/translation';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { renderCombatStats } from './renderCombatStats';
import { calculateActualNumber, parseTooltipLine } from './tooltipUtils';
import type { TalismanEnchantmentTooltipProps } from '../../types/components';

export const TalismanEnchantmentTooltip: React.FC<TalismanEnchantmentTooltipProps> = ({
  enchantment,
  standalone,
  entity,
  addBuff,
  alreadyCreated = new Set<string>(),
}) => {
  const statLines: ReactNode[] = [];
  const buffs: ReactNode[] = [];

  renderCombatStats(enchantment.combatStats, statLines, buffs, alreadyCreated);

  if (enchantment.restoredDroplets) {
    statLines.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Qi Droplet Regeneration: <num>{value}</num>', {
            value:
              enchantment.restoredDroplets > 0
                ? '+' + enchantment.restoredDroplets
                : enchantment.restoredDroplets,
          }),
        )}
      </TooltipLine>,
    );
  }

  const variables = getVariablesFromEntity(entity).asRecord();
  if (!addBuff) {
    addBuff = (buff: Buff) => {
      if (!alreadyCreated.has(buff.name)) {
        alreadyCreated.add(buff.name);
        buffs.push(
          <BuffTooltip
            key={'buff' + buff.name}
            buff={buff}
            entity={entity}
            alreadyCreated={alreadyCreated}
            isAux
          />,
        );
      }
    };
  }

  const effects: ReactNode[] = [];
  if (enchantment.buffs) {
    effects.push(
      <TooltipLine
        sx={{
          mt: 1,
        }}
      >
        {t('On combat start:')}
      </TooltipLine>,
    );
    for (const buff of enchantment.buffs) {
      const stackCount = calculateActualNumber(buff.buffStacks, variables, entity);
      effects.push(
        <TooltipLine
          sx={{
            ml: 2,
          }}
        >
          {parseTooltipLine(
            translateItemBuffGain(stackCount, buff.buff.displayName ?? buff.buff.name),
          )}
        </TooltipLine>,
      );
      addBuff(buff.buff);
    }
  }

  const title = (
    <>
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          style={{
            background: rarityToColour[enchantment.rarity],
          }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            border: '1px outset black',
            alignSelf: 'center',
          }}
        >
          <Typography
            sx={{
              color: 'gold',
              textAlign: 'center',
              mb: '-3px',
              fontSize: '70%',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {realmToTier[enchantment.realm]}
          </Typography>
        </Box>
        <Typography
          sx={{
            ml: 1,
            fontSize: '150%',
            fontWeight: 600,
            alignSelf: 'center',
          }}
        >
          {t(getEnchantmentDisplayName(enchantment))}
        </Typography>
      </Box>
    </>
  );

  if (standalone) {
    return (
      <>
        <GameTooltipBox>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {title}
            {statLines}
            {effects}
          </Box>
        </GameTooltipBox>
        {buffs}
      </>
    );
  } else {
    return (
      <>
        {title}
        {statLines}
        {effects}
        {buffs}
      </>
    );
  }
};
