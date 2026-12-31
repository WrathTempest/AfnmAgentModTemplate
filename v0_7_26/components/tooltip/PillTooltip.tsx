import { Box, Typography, useTheme } from '@mui/material';
import React, { ReactNode } from 'react';
import { getCraftingVariables } from '../../util/craftingUtils';
import { Buff } from '../../types/buff';
import { CraftingBuff } from '../../types/craftingBuff';
import { pillKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import type { Realm } from '../../types/realm';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { insertNumericPlaceholders, t } from '../../util/translation';
import { getPillRealmPenalty } from '../../util/getPillRealmPenalty';

import { BuffTooltip } from './BuffTooltip';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { getAmountColor } from './colours';
import { describeCraftingTechniqueEffects } from './describeCraftingTechniqueEffects';
import { describeTechniqueEffects } from './describeTechniqueEffects';
import { defaultProgressState, defaultRecipeStats } from './defaultCraftingState';
import {
  asAmount,
  parseTooltipLine,
  extractNumericPlaceholders,
  finalizeTooltip,
} from './tooltipUtils';
import { physicalStatToName } from '../../types';
import {
  baseStatNumber,
  CombatStatistic,
  combatStatistics,
  combatStatToDescription,
  combatStatToName,
  CraftingStatistic,
  craftingStatistics,
  craftingStatToName,
  socialStatToName,
} from '../../types/stat';
import { flag } from '../../util/flag';
import { useGameFlags } from '../hooks/useGameFlags';
import type { PillTooltipProps } from '../../types/components';
import { getToxicityMultiplier } from '../../util/getResistance';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../util/pillarTileLimits';

export const PillTooltip: React.FC<PillTooltipProps> = ({
  pill,
  entity,
  craftingEntity,
  isAux,
  alreadyCreated = new Set<string>(),
}) => {
  const theme = useTheme();
  const aux: ReactNode[] = [];
  const { flags } = useGameFlags();

  const addBuff = (buff: Buff, onTarget: boolean) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      aux.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{
            ...buff,
            applicationEntity: onTarget ? entity : undefined,
          }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const addCraftingBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      aux.push(
        <CraftingBuffTooltip
          buff={buff}
          entity={craftingEntity}
          recipe={defaultRecipeStats}
          progressState={defaultProgressState}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const pillType = t(pillKindToName[pill.pillKind]);

  const effects: ReactNode[] = [];

  const toxMultiplier = getToxicityMultiplier(
    entity
      ? (getVariablesFromEntity(entity).get('resistance') ?? 0)
      : getCraftingVariables(craftingEntity, defaultRecipeStats, defaultProgressState).resistance,
  );
  if (pill.pillKind === 'combat') {
    const variables = getVariablesFromEntity(entity).asRecord();
    // Get the substituted tooltip (not yet translated)
    const effectsTooltip = describeTechniqueEffects(
      pill.tooltip ? t(pill.tooltip) : undefined,
      pill.effects,
      [],
      entity,
      addBuff,
      variables,
      aux,
      alreadyCreated,
    );
    // Apply proper translation pipeline: extract numbers â†’ translate â†’ reinsert â†’ finalize
    const { template: numberTemplate, values: numberValues } =
      extractNumericPlaceholders(effectsTooltip);
    const translated = t(numberTemplate);
    const reinserted = insertNumericPlaceholders(translated, numberValues);
    const finalized = finalizeTooltip(reinserted);

    effects.push(<TooltipLine>{parseTooltipLine(finalized)}</TooltipLine>);

    if (pill.oncePerFight) {
      effects.push(
        <TooltipLine sx={{ opacity: 0.7 }}>
          {parseTooltipLine(t('Max per combat: Once'))}
        </TooltipLine>,
      );
    }
  } else if (pill.pillKind === 'crafting') {
    const variables = getCraftingVariables(
      craftingEntity,
      defaultRecipeStats,
      defaultProgressState,
    );
    // Get the substituted tooltip (not yet translated)
    const effectsTooltip = describeCraftingTechniqueEffects(
      pill.tooltip ? t(pill.tooltip) : undefined,
      pill.effects,
      addCraftingBuff,
      variables,
    );
    // Apply proper translation pipeline: extract numbers â†’ translate â†’ reinsert â†’ finalize
    const { template: numberTemplate, values: numberValues } =
      extractNumericPlaceholders(effectsTooltip);
    const translated = t(numberTemplate);
    const reinserted = insertNumericPlaceholders(translated, numberValues);
    const finalized = finalizeTooltip(reinserted);

    effects.push(<TooltipLine>{parseTooltipLine(finalized)}</TooltipLine>);
  } else if (pill.pillKind === 'stat_redistribution') {
    effects.push(
      <TooltipLine key="redistribute">
        {parseTooltipLine(
          t(
            'Spend <num>{years}</num> years of lifespan to redistribute your base physical stats. Each point you remove frees one point to assign.',
            {
              years: pill.lifespanCost,
            },
          ),
        )}
      </TooltipLine>,
      <TooltipLine key="minimum">
        {parseTooltipLine(
          t(
            'Each stat can drop to <num>{minimum}</num> or its starting value, whichever is lower.',
            {
              minimum: baseStatNumber,
            },
          ),
        )}
      </TooltipLine>,
    );
  } else if (pill.pillKind === 'consumable') {
    const consumeFlag = flag(pill.name) + `consumed`;
    const usages = flags[consumeFlag] || 0;

    if (pill.physicalStatChoiceAmount) {
      effects.push(
        <TooltipLine key="physical-stat-choice">
          {parseTooltipLine(
            t('Permanently increase a physical stat of your choice by <num>{amount}</num>.', {
              amount: pill.physicalStatChoiceAmount,
            }),
          )}
        </TooltipLine>,
      );
    }

    Object.entries(pill.physicalStats).forEach(([stat, value]) => {
      if (value) {
        effects.push(
          <TooltipLine>
            {parseTooltipLine(
              t('{name}: <num>+{value}</num>', {
                name: t(physicalStatToName[stat], {}, 'physicalStat'),
                value,
              }),
            )}
          </TooltipLine>,
        );
      }
    });

    Object.entries(pill.socialStats).forEach(([stat, value]) => {
      if (value) {
        effects.push(
          <TooltipLine>
            {parseTooltipLine(
              t('{name}: <num>+{value}</num>', {
                name: t(socialStatToName[stat], {}, 'socialStat'),
                value,
              }),
            )}
          </TooltipLine>,
        );
      }
    });

    if (pill.rawStats) {
      for (const [stat, scaling] of Object.entries(pill.rawStats)) {
        if (!scaling) continue;
        const displayValue = scaling.stat ? scaling.value * 100 : scaling.value;
        if (combatStatistics.includes(stat as CombatStatistic) && stat !== 'critmultiplier') {
          effects.push(
            <TooltipLine key={stat}>
              {parseTooltipLine(
                t('{name}: <num>{value}%</num>', {
                  name: t(combatStatToName[stat as CombatStatistic], {}, 'combatStat'),
                  value: displayValue > 0 ? '+' + displayValue : displayValue,
                }),
              )}
            </TooltipLine>,
          );
          aux.push(
            <GameTooltipBox isAux>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                  }}
                >
                  {t(combatStatToName[stat as CombatStatistic], {}, 'combatStat')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(t(combatStatToDescription[stat as CombatStatistic]))}
                </Typography>
              </Box>
            </GameTooltipBox>,
          );
        } else if (craftingStatistics.includes(stat as CraftingStatistic)) {
          effects.push(
            <TooltipLine key={stat}>
              {parseTooltipLine(
                t('{name}: <num>{value}%</num>', {
                  name: t(craftingStatToName[stat as CraftingStatistic], {}, 'craftingStat'),
                  value: displayValue > 0 ? '+' + displayValue : displayValue,
                }),
              )}
            </TooltipLine>,
          );
        }
      }
    }

    if (pill.consumptionGroup && pill.groupCap !== undefined) {
      const groupFlag = flag(pill.consumptionGroup) + `groupConsumed`;
      const groupUsages = typeof flags[groupFlag] === 'number' ? (flags[groupFlag] as number) : 0;
      effects.push(
        <TooltipLine>
          {parseTooltipLine(
            t('Maximum consumption (<name>{group}</name>) <num>{used}</num>/<num>{max}</num>', {
              group: pill.consumptionGroup,
              used: groupUsages,
              max: pill.groupCap,
            }),
          )}
        </TooltipLine>,
      );
    } else {
      effects.push(
        <TooltipLine>
          {parseTooltipLine(
            t('Maximum consumption <num>{used}</num>/<num>{max}</num>', {
              used: usages,
              max: pill.max,
            }),
          )}
        </TooltipLine>,
      );
    }

    if (pill.flagEffect?.flag === 'bonusTiles') {
      effects.push(
        <TooltipLine key="pillar-bonus-tile-limit">
          {parseTooltipLine(
            t('Bonus pillar tiles: {current} / {max}', {
              current: asAmount(getPillarBonusTileCount(flags)),
              max: asAmount(MAX_PILLAR_BONUS_TILES),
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
          {pill.realm !== 'any' && (
            <Box sx={{ display: 'flex' }}>
              <Typography>
                {t(`${realmToName[pill.realm]} (${realmToTier[pill.realm]})`)}
              </Typography>
            </Box>
          )}
          <ItemHeaderComponent item={pill} />
          {pill.toxicity
            ? (() => {
                const consumerRealm: Realm | undefined =
                  pill.pillKind === 'crafting'
                    ? craftingEntity?.realm
                    : (entity?.realm ?? craftingEntity?.realm);
                const pillRealm = pill.realm;
                const penalty =
                  consumerRealm && pillRealm !== 'any'
                    ? getPillRealmPenalty(consumerRealm, pillRealm)
                    : 0;
                const effectiveToxicity = Math.ceil(pill.toxicity * toxMultiplier * (1 + penalty));
                return (
                  <TooltipLine
                    sx={{
                      my: 1,
                      mx: 2,
                    }}
                  >
                    {t('Toxicity', {}, 'stat')}{' '}
                    <span style={{ color: getAmountColor(theme) }}>
                      {effectiveToxicity}
                      {penalty > 0 && (
                        <span style={{ color: 'orange' }}> (+{Math.round(penalty * 100)}%)</span>
                      )}
                    </span>
                  </TooltipLine>
                );
              })()
            : null}
          {effects}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(rarityToName[pill.rarity], {}, 'rarity')}</Typography>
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
              {pillType}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
