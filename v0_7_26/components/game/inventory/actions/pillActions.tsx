import { recordItemUse } from '../../../../util/activityMetrics';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { asAmount, parseTooltipLine } from '../../../tooltip/tooltipUtils';
import { removeItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import { setFlag } from '../../../../store/slices/gameDataSlice';
import {
  combatStatistics,
  combatStatToName,
  craftingStatistics,
  craftingStatToName,
  percentageCombatStats,
  percentageCraftingStats,
  physicalStatistics,
  physicalStatToName,
  socialStatistics,
  socialStatToName,
} from '../../../../types';
import type { PhysicalStatistic } from '../../../../types/stat';
import type { ItemActionContext, ItemActionResult } from '../itemAction';
import type { InventoryActionButton } from '../../../../types/inventoryActions';
import { itemsMatch } from '../../../../util/itemMatching';
import { flag } from '../../../../util/flag';
import { t } from '../../../../util/translation';
import type { CombatStatistic, CraftingStatistic } from '../../../../types/stat';
import { itemMap } from '../../../../data/items/items';
import type { ConsumablePillItem } from '../../../../types/item';
import { createPlayerCombatEntity } from '../../../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../../../util/createPlayerCraftingEntity';
import { formatNumber } from '../../../../util/formatNumber';
import { getStartingBarrier } from '../../../../util/getStartingBarrier';
import { getCurrentForgedStatName } from '../../../../util/getMeridianEffects';
import { getEffectivePhysicalStats } from '../../../../util/getEffectivePhysicalStats';
import { getMasteryPoints } from '../../../../util/getMasteryPoints';
import { getQiAbsorption } from '../../../../util/getQiAbsorptionMultiplier';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../../../util/pillarTileLimits';
import { PhysicalStatPickerButton } from '../../PhysicalStatPickerButton';

type RelatedPillStat =
  | { type: 'combat'; stat: CombatStatistic }
  | { type: 'crafting'; stat: CraftingStatistic }
  | { type: 'progression'; stat: 'masteryPoints' | 'qiAbsorption' };

interface PillDerivedStatChange {
  key: string;
  name: string;
  value: string;
}

const getRelatedPillStatName = (relatedStat: RelatedPillStat): string => {
  if (relatedStat.type === 'combat') {
    return relatedStat.stat === 'critmultiplier'
      ? t('Crit Multiplier (Combat)')
      : t(combatStatToName[relatedStat.stat], {}, 'combatStat');
  }

  if (relatedStat.type === 'progression') {
    return t(relatedStat.stat === 'masteryPoints' ? 'Mastery Points' : 'Qi Absorption');
  }

  return relatedStat.stat === 'critmultiplier'
    ? t('Crit Multiplier (Crafting)')
    : t(craftingStatToName[relatedStat.stat], {}, 'craftingStat');
};

const getRelatedPillStatValue = (
  relatedStat: RelatedPillStat,
  player: ItemActionContext['player'],
  breakthrough: ItemActionContext['breakthrough'],
  combatEntity: ReturnType<typeof createPlayerCombatEntity>,
  craftingEntity: ReturnType<typeof createPlayerCraftingEntity>,
): number => {
  if (relatedStat.type === 'combat') return combatEntity.stats[relatedStat.stat];
  if (relatedStat.type === 'crafting') return craftingEntity.stats[relatedStat.stat];
  if (relatedStat.stat === 'masteryPoints') return getMasteryPoints(player, breakthrough);
  return getQiAbsorption(player, breakthrough);
};

const relatedStatsByPhysicalStat: Record<PhysicalStatistic, RelatedPillStat[]> = {
  eyes: [
    { type: 'combat', stat: 'critchance' },
    { type: 'combat', stat: 'critmultiplier' },
    { type: 'crafting', stat: 'critchance' },
    { type: 'crafting', stat: 'critmultiplier' },
  ],
  meridians: [
    { type: 'combat', stat: 'artefactpower' },
    { type: 'crafting', stat: 'control' },
  ],
  dantian: [
    { type: 'combat', stat: 'maxbarrier' },
    { type: 'crafting', stat: 'maxpool' },
    { type: 'progression', stat: 'qiAbsorption' },
    { type: 'progression', stat: 'masteryPoints' },
  ],
  muscles: [
    { type: 'combat', stat: 'power' },
    { type: 'crafting', stat: 'intensity' },
  ],
  digestion: [
    { type: 'combat', stat: 'resistance' },
    { type: 'combat', stat: 'itemEffectiveness' },
    { type: 'crafting', stat: 'resistance' },
    { type: 'crafting', stat: 'itemEffectiveness' },
  ],
  flesh: [
    { type: 'combat', stat: 'maxhp' },
    { type: 'combat', stat: 'barrierMitigation' },
    { type: 'crafting', stat: 'maxpool' },
  ],
};

export const handleAppearancePillActions = (context: ItemActionContext): ItemActionResult => {
  const { item, setDoAppearanceChange, setClicked, playSfx } = context;

  if (item.kind !== 'pill' || item.pillKind !== 'appearance_change') {
    return { groups: [] };
  }

  return {
    groups: [
      {
        id: 'consume',
        buttons: [
          {
            key: 'consume',
            label: t('Consume'),
            icon: (
              <Box component="span" sx={{ fontSize: '110%' }}>
                1
              </Box>
            ),
            tooltip: t('Consume this pill to change your appearance'),
            onClick: () => {
              setDoAppearanceChange?.(true);
              playSfx('Select');
              setClicked(false);
            },
          },
        ],
      },
    ],
  };
};

export const handleRedistributionPillActions = (context: ItemActionContext): ItemActionResult => {
  const { item, openStatRedistribution, setClicked, playSfx, usageRestricted } = context;
  if (item.kind !== 'pill' || item.pillKind !== 'stat_redistribution') return { groups: [] };

  return {
    groups: [
      {
        id: 'consume',
        buttons: [
          {
            key: 'redistribute',
            label: t('Redistribute Stats'),
            subtitle: t('Costs {years} years of lifespan on confirmation.', {
              years: item.lifespanCost,
            }),
            disabled: usageRestricted,
            onClick: () => {
              openStatRedistribution?.();
              playSfx('Select');
              setClicked(false);
            },
          },
        ],
      },
    ],
  };
};

export const handleConsumablePillActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, flags, breakthrough, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'pill' || item.pillKind !== 'consumable' || item.physicalStatChoiceAmount) {
    return { groups: [] };
  }

  let tooltip = item.tooltip;

  const consumeFlag = flag(item.name) + `consumed`;
  let usages = flags[consumeFlag] ?? 0;
  if (isNaN(usages)) {
    usages = 0;
  }

  const groupFlag = item.consumptionGroup
    ? flag(item.consumptionGroup) + `groupConsumed`
    : undefined;
  let groupUsages = groupFlag && flags[groupFlag] ? flags[groupFlag] : 0;
  if (isNaN(groupUsages)) {
    groupUsages = 0;
  }

  const groupCap = item.groupCap;
  const effectivePhysicalStats = getEffectivePhysicalStats(player.physicalStats, breakthrough);
  const groupAtCap = groupFlag !== undefined && groupCap !== undefined && groupUsages >= groupCap;
  const pillarBonusTileCapReached =
    item.flagEffect?.flag === 'bonusTiles' &&
    getPillarBonusTileCount(flags) >= MAX_PILLAR_BONUS_TILES;
  const bonusTileUsesRemaining =
    item.flagEffect?.flag === 'bonusTiles' && item.flagEffect.amount > 0
      ? Math.ceil(
          Math.max(0, MAX_PILLAR_BONUS_TILES - getPillarBonusTileCount(flags)) /
            item.flagEffect.amount,
        )
      : item.stacks;
  const consumeToLimitCount = Math.max(
    0,
    Math.min(
      item.stacks,
      item.max - usages,
      groupCap === undefined ? item.stacks : groupCap - groupUsages,
      bonusTileUsesRemaining,
    ),
  );
  const canConsumeStatPillsTogether =
    physicalStatistics.some((stat) => item.physicalStats[stat] !== undefined) &&
    Object.keys(item.socialStats).length === 0 &&
    !item.rawStats &&
    !item.flagEffect;
  const consumeAllCount = canConsumeStatPillsTogether ? consumeToLimitCount : 0;
  const groupOptions = item.consumptionGroup
    ? Object.values(itemMap).filter(
        (option): option is ConsumablePillItem =>
          option.kind === 'pill' &&
          option.pillKind === 'consumable' &&
          option.consumptionGroup === item.consumptionGroup,
      )
    : [];

  const button: InventoryActionButton = {
    key: 'consume',
    label:
      groupFlag && groupCap !== undefined
        ? t('Consume ({current}/{max})', { current: groupUsages, max: groupCap })
        : t('Consume ({current}/{max})', { current: usages, max: item.max }),
    icon: (
      <Box component="span" sx={{ fontSize: '110%' }}>
        1
      </Box>
    ),
    tooltip: t('Consume this pill to apply its effects'),
    disabled: usages >= item.max || groupAtCap || pillarBonusTileCapReached,
    onClick: () => {
      if (pillarBonusTileCapReached) return;

      const newPlayer = { ...player };
      newPlayer.physicalStats = { ...newPlayer.physicalStats };
      newPlayer.socialStats = { ...newPlayer.socialStats };

      const statLines: React.ReactNode[] = [];
      const relatedStatChanges: PillDerivedStatChange[] = [];

      // Handle physical stats
      for (const stat of physicalStatistics) {
        let block = item.physicalStats[stat];
        if (!block) continue;
        const amount = block;
        const initialStat = newPlayer.physicalStats[stat];
        newPlayer.physicalStats[stat] += amount;

        const actualIncrease = newPlayer.physicalStats[stat] - initialStat;

        statLines.push(
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {t('{name}: +{value}', {
              name: t(physicalStatToName[stat], {}, 'physicalStat'),
              value: actualIncrease,
            })}
          </Typography>,
        );
      }

      if (physicalStatistics.some((stat) => item.physicalStats[stat])) {
        const combatBefore = createPlayerCombatEntity(player, breakthrough, flags);
        const combatAfter = createPlayerCombatEntity(newPlayer, breakthrough, flags);
        const craftingBefore = createPlayerCraftingEntity(
          player,
          breakthrough,
          undefined,
          { noCompanionBuff: true },
          flags,
        );
        const craftingAfter = createPlayerCraftingEntity(
          newPlayer,
          breakthrough,
          undefined,
          { noCompanionBuff: true },
          flags,
        );
        const shownChanges = new Set<string>();

        const addDerivedStatChange = (name: string, change: number, isPercent: boolean): void => {
          if (change === 0 || !Number.isFinite(change)) return;
          const uniqueKey = `${name}:${change}`;
          if (shownChanges.has(uniqueKey)) return;
          shownChanges.add(uniqueKey);

          const sign = change > 0 ? '+' : '';
          const value = `${formatNumber(change)}${isPercent ? '%' : ''}`;
          relatedStatChanges.push({ key: uniqueKey, name, value: `${sign}${value}` });
        };

        for (const physicalStat of physicalStatistics) {
          if (!item.physicalStats[physicalStat]) continue;

          for (const relatedStat of relatedStatsByPhysicalStat[physicalStat]) {
            let beforeValue: number;
            let afterValue: number;
            let name: string;
            let isPercent: boolean;

            beforeValue = getRelatedPillStatValue(
              relatedStat,
              player,
              breakthrough,
              combatBefore,
              craftingBefore,
            );
            afterValue = getRelatedPillStatValue(
              relatedStat,
              newPlayer,
              breakthrough,
              combatAfter,
              craftingAfter,
            );
            name = getRelatedPillStatName(relatedStat);
            isPercent =
              relatedStat.type === 'combat'
                ? percentageCombatStats.has(relatedStat.stat)
                : relatedStat.type === 'crafting'
                  ? percentageCraftingStats.has(relatedStat.stat)
                  : relatedStat.stat === 'qiAbsorption';

            addDerivedStatChange(name, afterValue - beforeValue, isPercent);
          }
        }

        if (item.physicalStats.meridians) {
          const barrierChange =
            getStartingBarrier(
              combatAfter.startingBarrierPercent ?? 0,
              combatAfter.stats.maxbarrier,
            ) -
            getStartingBarrier(
              combatBefore.startingBarrierPercent ?? 0,
              combatBefore.stats.maxbarrier,
            );
          addDerivedStatChange(t('Barrier On Combat Start'), barrierChange, false);
        }
      }

      // Handle social stats
      for (const stat of socialStatistics) {
        let block = item.socialStats[stat];
        if (!block) continue;
        const amount = block;
        const initialStat = newPlayer.socialStats[stat];
        newPlayer.socialStats[stat] += amount;

        const actualIncrease = newPlayer.socialStats[stat] - initialStat;

        statLines.push(
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {t('{name}: +{value}', {
              name: t(socialStatToName[stat], {}, 'socialStat'),
              value: actualIncrease,
            })}
          </Typography>,
        );
      }

      // Handle combat/crafting rawStats
      if (item.rawStats) {
        for (const [stat, scaling] of Object.entries(item.rawStats)) {
          if (!scaling) continue;
          const isPercentStat =
            percentageCombatStats.has(stat as CombatStatistic) ||
            percentageCraftingStats.has(stat as CraftingStatistic);
          const displayValue = scaling.stat ? scaling.value * 100 : scaling.value;
          const sign = displayValue > 0 ? '+' : '';
          statLines.push(
            <Typography
              sx={{
                fontSize: '150%',
              }}
            >
              {t('{name}: {sign}{value}', {
                name: combatStatistics.includes(stat as CombatStatistic)
                  ? t(combatStatToName[stat as CombatStatistic], {}, 'combatStat')
                  : craftingStatistics.includes(stat as CraftingStatistic)
                    ? t(craftingStatToName[stat as CraftingStatistic], {}, 'craftingStat')
                    : stat,
                sign,
                value: displayValue + (scaling.stat || isPercentStat ? '%' : ''),
              })}
            </Typography>,
          );
        }
      }

      // Handle flag effect. When a tooltip is provided, the tooltip is the sole description
      // for this pill's effect on consumption, so the literal flag + amount line is suppressed
      // to avoid showing redundant or contradictory information.
      if (item.flagEffect) {
        let currentFlagValue = flags[item.flagEffect.flag] ?? 0;
        if (isNaN(currentFlagValue)) {
          currentFlagValue = 0;
        }

        const newFlagValue = currentFlagValue + item.flagEffect.amount;

        if (!item.tooltip) {
          statLines.push(
            <Typography
              sx={{
                fontSize: '150%',
              }}
            >
              {t('{flag}: {value}', {
                flag: t(item.flagEffect.flag),
                value:
                  item.flagEffect.amount >= 0
                    ? `+${item.flagEffect.amount}`
                    : `${item.flagEffect.amount}`,
              })}
            </Typography>,
          );
        }

        if (item.flagEffect.flag === 'bonusTiles') {
          // `bonusTiles` records how many bonus pillar tiles have been granted
          // and is what `isPillarAtMaxSize` uses to raise the pillar's ceiling.
          // It must be read with a `0` default: on a player's first-ever pill
          // `flags['bonusTiles']` is undefined, and `undefined + add` is NaN,
          // which would poison the flag permanently (NaN is falsy, so the
          // bonus tiles would never raise the max size). Coerce any existing
          // NaN back to 0 as well (issue #7980).
          let current = flags[item.flagEffect.flag] ?? 0;
          if (isNaN(current)) {
            current = 0;
          }
          const add = item.flagEffect.amount;
          if (current >= MAX_PILLAR_BONUS_TILES) {
            tooltip = t(`Maximum pillar can grow no further. Loss: <num>{amount}</num>`, {
              amount: add,
            });
          } else if (current + add > MAX_PILLAR_BONUS_TILES) {
            const addAmount = MAX_PILLAR_BONUS_TILES - current;
            dispatch(setFlag({ flag: item.flagEffect.flag, value: MAX_PILLAR_BONUS_TILES }));

            tooltip = t(
              `Increased maximum pillar tiles by <num>{amount}</num>. Loss: <num>{loss}</num>`,
              {
                amount: addAmount,
                loss: add - addAmount,
              },
            );
          } else {
            dispatch(setFlag({ flag: item.flagEffect.flag, value: current + add }));
            tooltip = t(`Increased maximum pillar tiles by <num>{amount}</num>.`, { amount: add });
          }

          statLines.push(
            <Typography key="pillar-bonus-tile-limit" sx={{ fontSize: '150%' }}>
              {parseTooltipLine(
                t('Bonus pillar tiles: {current} / {max}', {
                  current: asAmount(getPillarBonusTileCount({ bonusTiles: current + add })),
                  max: asAmount(MAX_PILLAR_BONUS_TILES),
                }),
              )}
            </Typography>,
          );
        } else {
          dispatch(setFlag({ flag: item.flagEffect.flag, value: newFlagValue }));
        }
      }

      // Track pills with combat/crafting stats for entity creation
      if (item.rawStats && Object.keys(item.rawStats).length > 0) {
        newPlayer.consumedStatPills = [...(newPlayer.consumedStatPills ?? []), item.name];
      }

      if (tooltip) {
        statLines.push(
          <Typography
            sx={{
              fontSize: '150%',
              fontWeight: 'bold',
            }}
          >
            {parseTooltipLine(t(tooltip))}
          </Typography>,
        );
      }

      dispatch(updatePlayer(newPlayer));
      dispatch(removeItem({ ...item, stacks: 1 }));
      recordItemUse(item);
      dispatch(setFlag({ flag: consumeFlag, value: usages + 1 }));
      if (groupFlag) {
        dispatch(setFlag({ flag: groupFlag, value: groupUsages + 1 }));
      }

      setResult(
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            maxWidth: 420,
            mx: 'auto',
            px: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.5,
              textAlign: 'center',
            }}
          >
            {statLines}
          </Box>
          {relatedStatChanges.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                columnGap: 2,
                rowGap: 0.5,
                mt: 1.5,
                pt: 1,
                px: 1.5,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              {relatedStatChanges.map(({ key, name, value }) => (
                <React.Fragment key={key}>
                  <Typography sx={{ fontSize: '110%', color: 'text.secondary' }}>{name}</Typography>
                  <Typography sx={{ fontSize: '110%', fontWeight: 600, textAlign: 'right' }}>
                    {value}
                  </Typography>
                </React.Fragment>
              ))}
            </Box>
          )}
        </Box>,
      );
      playSfx('Eat');
      setClicked(false);
    },
  };

  const buttons: InventoryActionButton[] = [button];
  if (consumeAllCount > 1) {
    buttons.push({
      key: 'consume-to-limit',
      label: t('Use to Limit'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Use pills from this stack up to its usage limit'),
      onClick: () => {
        const newPlayer = { ...player, physicalStats: { ...player.physicalStats } };
        const statLines: React.ReactNode[] = [];
        const relatedStatChanges: PillDerivedStatChange[] = [];

        for (const stat of physicalStatistics) {
          const amount = (item.physicalStats[stat] ?? 0) * consumeAllCount;
          if (!amount) continue;
          newPlayer.physicalStats[stat] += amount;
          statLines.push(
            <Typography key={stat} sx={{ fontSize: '150%' }}>
              {t('{name}: +{value}', {
                name: t(physicalStatToName[stat], {}, 'physicalStat'),
                value: amount,
              })}
            </Typography>,
          );
        }

        if (physicalStatistics.some((stat) => item.physicalStats[stat])) {
          const combatBefore = createPlayerCombatEntity(player, breakthrough, flags);
          const combatAfter = createPlayerCombatEntity(newPlayer, breakthrough, flags);
          const craftingBefore = createPlayerCraftingEntity(
            player,
            breakthrough,
            undefined,
            { noCompanionBuff: true },
            flags,
          );
          const craftingAfter = createPlayerCraftingEntity(
            newPlayer,
            breakthrough,
            undefined,
            { noCompanionBuff: true },
            flags,
          );
          const shownChanges = new Set<string>();

          const addDerivedStatChange = (name: string, change: number, isPercent: boolean): void => {
            if (change === 0 || !Number.isFinite(change)) return;
            const uniqueKey = `${name}:${change}`;
            if (shownChanges.has(uniqueKey)) return;
            shownChanges.add(uniqueKey);

            const sign = change > 0 ? '+' : '';
            const value = `${formatNumber(change)}${isPercent ? '%' : ''}`;
            relatedStatChanges.push({ key: uniqueKey, name, value: `${sign}${value}` });
          };

          for (const physicalStat of physicalStatistics) {
            if (!item.physicalStats[physicalStat]) continue;

            for (const relatedStat of relatedStatsByPhysicalStat[physicalStat]) {
              let beforeValue: number;
              let afterValue: number;
              let name: string;
              let isPercent: boolean;

              beforeValue = getRelatedPillStatValue(
                relatedStat,
                player,
                breakthrough,
                combatBefore,
                craftingBefore,
              );
              afterValue = getRelatedPillStatValue(
                relatedStat,
                newPlayer,
                breakthrough,
                combatAfter,
                craftingAfter,
              );
              name = getRelatedPillStatName(relatedStat);
              isPercent =
                relatedStat.type === 'combat'
                  ? percentageCombatStats.has(relatedStat.stat)
                  : relatedStat.type === 'crafting'
                    ? percentageCraftingStats.has(relatedStat.stat)
                    : relatedStat.stat === 'qiAbsorption';

              addDerivedStatChange(name, afterValue - beforeValue, isPercent);
            }
          }

          if (item.physicalStats.meridians) {
            const barrierChange =
              getStartingBarrier(
                combatAfter.startingBarrierPercent ?? 0,
                combatAfter.stats.maxbarrier,
              ) -
              getStartingBarrier(
                combatBefore.startingBarrierPercent ?? 0,
                combatBefore.stats.maxbarrier,
              );
            addDerivedStatChange(t('Barrier On Combat Start'), barrierChange, false);
          }
        }

        dispatch(updatePlayer(newPlayer));
        dispatch(removeItem({ ...item, stacks: consumeAllCount }));
        recordItemUse(item, consumeAllCount);
        dispatch(setFlag({ flag: consumeFlag, value: usages + consumeAllCount }));
        if (groupFlag) {
          dispatch(setFlag({ flag: groupFlag, value: groupUsages + consumeAllCount }));
        }
        setResult(
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              maxWidth: 420,
              mx: 'auto',
              px: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.5,
                textAlign: 'center',
              }}
            >
              {statLines}
            </Box>
            {relatedStatChanges.length > 0 && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  columnGap: 2,
                  rowGap: 0.5,
                  mt: 1.5,
                  pt: 1,
                  px: 1.5,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                {relatedStatChanges.map(({ key, name, value }) => (
                  <React.Fragment key={key}>
                    <Typography sx={{ fontSize: '110%', color: 'text.secondary' }}>
                      {name}
                    </Typography>
                    <Typography sx={{ fontSize: '110%', fontWeight: 600, textAlign: 'right' }}>
                      {value}
                    </Typography>
                  </React.Fragment>
                ))}
              </Box>
            )}
          </Box>,
        );
        playSfx('Eat');
        setClicked(false);
      },
    });
  } else if (consumeToLimitCount > 1) {
    buttons.push({
      key: 'consume-to-limit',
      label: t('Use to Limit'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Use pills from this stack up to its usage limit'),
      onClick: () => {
        const results: React.ReactNode[] = [];
        let consumedCount = 0;

        dispatch((innerDispatch, getState) => {
          for (let index = 0; index < consumeToLimitCount; index++) {
            const state = getState();
            const heldItem = state.inventory.items.find((entry) => itemsMatch(entry, item));
            if (!heldItem) break;

            const actions = handleConsumablePillActions({
              ...context,
              item: { ...item, stacks: heldItem.stacks },
              player: state.player.player,
              inventory: state.inventory,
              breakthrough: state.breakthrough,
              flags: state.gameData.flags,
              dispatch: innerDispatch,
              setResult: (result) => results.push(result),
              setClicked: () => {},
              playSfx: () => {},
            });
            const consume = actions.groups
              .flatMap((group) => group.buttons)
              .find((action) => action.key === 'consume');
            if (!consume || consume.disabled) break;

            consume.onClick();
            consumedCount++;
          }
        });

        if (consumedCount === 0) return;

        setResult(
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography sx={{ fontWeight: 700, textAlign: 'center' }}>
              {t('Consumed {count} pills', { count: consumedCount })}
            </Typography>
            {results.map((result, index) => (
              <React.Fragment key={index}>{result}</React.Fragment>
            ))}
          </Box>,
        );
        playSfx('Eat');
        setClicked(false);
      },
    });
  }

  return {
    groups: [
      {
        id: 'consume',
        content:
          groupFlag && groupCap !== undefined ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                width: 'min(520px, calc(100vw - 48px))',
              }}
            >
              <Typography sx={{ fontSize: '110%', fontWeight: 600, textAlign: 'center' }}>
                {t('Shared limit: {current}/{max} pills total across these options', {
                  current: groupUsages,
                  max: groupCap,
                })}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 0.5,
                }}
              >
                {groupOptions.map((option) => {
                  const stat = physicalStatistics.find(
                    (candidate) => option.physicalStats[candidate],
                  );
                  const selected = option.name === item.name;
                  const isForged = stat && breakthrough.bodyForging?.forging?.forgedStats[stat];

                  return (
                    <Box
                      key={option.name}
                      aria-current={selected ? 'true' : undefined}
                      sx={{
                        minWidth: 0,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        p: 0.5,
                        border: selected ? '2px solid' : '1px solid',
                        borderColor: selected ? 'secondary.main' : 'divider',
                        borderRadius: 1,
                        backgroundColor: selected ? 'action.selected' : 'background.paper',
                      }}
                    >
                      <Box
                        component="img"
                        src={option.icon}
                        alt=""
                        sx={{ width: 32, height: 32, objectFit: 'contain', flexShrink: 0 }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        {stat && (
                          <Typography
                            sx={{
                              fontSize: '110%',
                              fontWeight: 700,
                              lineHeight: 1.3,
                              color: isForged ? 'gold' : 'inherit',
                            }}
                          >
                            {isForged
                              ? t(
                                  getCurrentForgedStatName(
                                    breakthrough,
                                    stat,
                                    effectivePhysicalStats[stat],
                                  ),
                                )
                              : t(physicalStatToName[stat], {}, 'physicalStat')}
                          </Typography>
                        )}
                        <Typography
                          sx={{
                            fontSize: '95%',
                            lineHeight: 1.3,
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {t(option.name)}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          ) : undefined,
        buttons,
      },
    ],
  };
};

export const handleChoicePillActions = (context: ItemActionContext): ItemActionResult => {
  const { item, flags, inventory, usageRestricted, dispatch, player, breakthrough } = context;
  if (item.kind !== 'pill' || item.pillKind !== 'consumable' || !item.physicalStatChoiceAmount) {
    return { groups: [] };
  }
  const amount = item.physicalStatChoiceAmount;
  const usages = flags[flag(item.name) + 'consumed'] || 0;
  const held = inventory.items.find((entry) => itemsMatch(entry, item));
  const effectivePhysicalStats = getEffectivePhysicalStats(player.physicalStats, breakthrough);
  const buttons = physicalStatistics.map((stat): InventoryActionButton => ({
    key: `consume-${stat}`,
    label: t('{name}: +{value}', {
      name: t(physicalStatToName[stat], {}, 'physicalStat'),
      value: amount,
    }),
    disabled: usageRestricted || usages >= item.max || !held || held.stacks < 1,
    onClick: () => {
      dispatch((_innerDispatch, getState) => {
        const state = getState();
        const current = state.inventory.items.find((entry) => itemsMatch(entry, item));
        if (usageRestricted || !current || current.stacks < 1) return;
        // Reuse the normal pill consumption path, including its lifetime limit and stat preview.
        const actions = handleConsumablePillActions({
          ...context,
          item: {
            ...item,
            physicalStatChoiceAmount: undefined,
            physicalStats: { [stat]: amount },
          },
          player: state.player.player,
          inventory: state.inventory,
          breakthrough: state.breakthrough,
          flags: state.gameData.flags,
        });
        const consume = actions.groups
          .flatMap((group) => group.buttons)
          .find((button) => button.key === 'consume');
        if (consume && !consume.disabled) consume.onClick();
      });
    },
  }));

  return {
    groups: [
      {
        id: 'consume-choice',
        title: t('Choose a stat ({current}/{max} uses)', { current: usages, max: item.max }),
        renderButtons: (actions) => (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 0.5,
              width: 'min(520px, calc(100vw - 48px))',
              mx: 'auto',
              mt: 0.5,
            }}
          >
            {physicalStatistics.map((stat) => {
              const isForged = breakthrough.bodyForging?.forging?.forgedStats[stat];
              const currentValue = effectivePhysicalStats[stat];
              const statName = isForged
                ? t(getCurrentForgedStatName(breakthrough, stat, currentValue))
                : t(physicalStatToName[stat], {}, 'physicalStat');
              const button = actions.find((action) => action.key === `consume-${stat}`);
              if (!button) return null;

              return (
                <PhysicalStatPickerButton
                  key={stat}
                  stat={stat}
                  statName={statName}
                  currentValue={currentValue}
                  bonus={amount}
                  isForged={Boolean(isForged)}
                  disabled={button.disabled}
                  breakthrough={breakthrough}
                  player={player}
                  onClick={button.onClick}
                />
              );
            })}
          </Box>
        ),
        buttons,
      },
    ],
  };
};
