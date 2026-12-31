import { Box, Divider, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { CondensationArtEnchantment } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { t, translateEachCombatBuffGain, translateEachCraftBuffGain } from '../../util/translation';
import { CondensationArtEnchantmentTooltip } from './CondensationArtEnchantmentTooltip';
import { BuffTooltip } from './BuffTooltip';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { defaultProgressState, defaultRecipeStats } from './defaultCraftingState';
import { evaluateScaling } from '../../util/evaluateScaling';
import { physicalStatistics, physicalStatToName } from '../../types';
import type { CondensationArtTooltipProps } from '../../types/components';

export const CondensationArtTooltip: React.FC<CondensationArtTooltipProps> = ({
  item,
  entity,
  craftingEntity,
  isAux,
}) => {
  const aux: ReactNode[] = [];
  const physicalStatChanges = physicalStatistics.flatMap((stat) => {
    const change = item.statChange[stat];
    return change ? [{ stat, change }] : [];
  });

  // Add combat buff tooltips
  if (item.combatBuffs) {
    item.combatBuffs.forEach(({ buff, buffStacks }) => {
      const stacks = evaluateScaling(buffStacks, {}, 1);
      aux.push(
        <BuffTooltip key={'buff' + buff.name} buff={{ ...buff, stacks }} entity={entity} isAux />,
      );
    });
  }

  // Add crafting buff tooltips
  if (item.craftingBuffs) {
    item.craftingBuffs.forEach(({ buff, buffStacks }) => {
      const stacks = evaluateScaling(buffStacks, {}, 1);
      aux.push(
        <CraftingBuffTooltip
          key={'craftingBuff' + buff.name}
          buff={{ ...buff, stacks }}
          entity={craftingEntity}
          recipe={defaultRecipeStats}
          progressState={defaultProgressState}
          isAux
        />,
      );
    });
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            pt: 1,
          }}
        >
          <ItemHeaderComponent item={item} />
          <Box
            sx={{
              display: 'flex',
              mb: 2,
            }}
          >
            {physicalStatChanges.length > 0 && (
              <Box
                sx={{
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  mt: 2,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {physicalStatChanges.map(({ stat, change }) => (
                  <TooltipLine key={stat}>
                    {parseTooltipLine(
                      t('{stat}: <num>+{num}</num>', {
                        stat: t(physicalStatToName[stat], {}, 'physicalStat'),
                        num: change,
                      }),
                    )}
                  </TooltipLine>
                ))}
              </Box>
            )}
            <Box
              sx={{
                flexGrow: 1,
                flexBasis: 0,
                display: 'flex',
                flexDirection: 'column',
                mt: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <TooltipLine>
                {parseTooltipLine(t('Max Droplets: <num>{max}</num>', { max: item.maxDroplets }))}
              </TooltipLine>
              {item.restoredDroplets && (
                <TooltipLine>
                  {parseTooltipLine(
                    t('Qi Droplet Regeneration: <num>{amount}</num>', {
                      amount:
                        item.restoredDroplets > 0
                          ? '+' + item.restoredDroplets
                          : item.restoredDroplets,
                    }),
                  )}
                </TooltipLine>
              )}
            </Box>
          </Box>
          {(item.combatBuffs || item.craftingBuffs) && (
            <>
              <Divider sx={{ my: 1 }} />
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  mt: 2,
                }}
              >
                {item.combatBuffs &&
                  item.combatBuffs.length > 0 &&
                  item.combatBuffs.map(({ buff, buffStacks }) => {
                    const stacks = evaluateScaling(buffStacks, {}, 1);
                    return (
                      <TooltipLine key={buff.name}>
                        {parseTooltipLine(
                          translateEachCombatBuffGain(stacks, buff.displayName ?? buff.name),
                        )}
                      </TooltipLine>
                    );
                  })}
                {item.craftingBuffs &&
                  item.craftingBuffs.length > 0 &&
                  item.craftingBuffs.map(({ buff, buffStacks }) => {
                    const stacks = evaluateScaling(buffStacks, {}, 1);
                    return (
                      <TooltipLine key={buff.name}>
                        {parseTooltipLine(
                          translateEachCraftBuffGain(stacks, buff.displayName ?? buff.name),
                        )}
                      </TooltipLine>
                    );
                  })}
              </Box>
            </>
          )}
          {item.enchantment && (
            <>
              <Divider sx={{ my: 1 }} />
              <CondensationArtEnchantmentTooltip
                enchantment={item.enchantment as CondensationArtEnchantment}
              />
            </>
          )}
          <Box
            sx={{
              display: 'flex',
              mt: 2,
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
              {t('Condensation Art', undefined, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      <GameTooltipBox isAux>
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
            {t('Qi Droplet')}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t(
                'A resource that can be utilized to activate certain powerful techniques. Can be condensed in <name>Condensation Chamber</name> from qi when the cultivator has a <name>Qi Vessel</name>.',
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
