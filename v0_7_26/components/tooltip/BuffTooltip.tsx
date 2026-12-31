import { scalingBonusSuffix } from './tooltipUtils';
import { Avatar, Box, Typography } from '@mui/material';
import React, { ReactNode, useContext, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Buff } from '../../types/buff';
import type { RootState } from '../../store';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import {
  parseTooltipLine,
  finalizeTooltip,
  expandTooltipTemplate,
  extractNumericPlaceholders,
  statDiffSuffix,
  statDiffSuffixForBuffStat,
  applyBuffStatDiff,
  applyMainTooltipDiff,
} from './tooltipUtils';
import { combatStatistics } from '../../types/stat';
import { formatNumber } from '../../util/formatNumber';
import { dancingWeaponFlag } from '../../data/techniques/weapon/weapon';
import { insertNumericPlaceholders, t } from '../../util/translation';
import { getBuffTemplateString, getBuffTooltipString } from '../../util/getBuffTooltipString';
import { getBuffStatsTooltipString, isBuffStatVisible } from '../../util/getBuffStatsTooltipString';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { describeTechniqueCondition } from './describeTechniqueCondition';
import {
  renderUncommonStatTooltips,
  addEffectMechanicAuxTooltips,
  addDamageTypeAuxTooltips,
  addedRowSx,
  removedRowSx,
  DIFF_ADDED_COLOUR,
  DIFF_REMOVED_COLOUR,
} from './renderCombatStats';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { CATEGORY_OUTLINE_COLOUR } from '../../util/buffCategory';
import type { BuffTooltipProps } from '../../types/components';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import { getBuffTooltipConditionVariables } from '../../util/tooltipConditionVariables';

export const BuffTooltip: React.FC<BuffTooltipProps> = ({
  buff,
  entity,
  additionalTooltip,
  alreadyCreated = new Set(),
  isAux,
  kindLabel,
  category,
  otherBuff,
  diffState,
  contentOnly,
  previewDescription = false,
  hideAuxiliary = false,
}) => {
  const keyState = useContext(KeyStateContext);
  // Inventory is needed so buffs that consume an item can show the held count (issue #10295).
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);

  const alreadyCreatedRef = useRef(new Set(alreadyCreated));
  const isFirstRender = useRef(false);
  if (!isFirstRender.current) {
    isFirstRender.current = true;
  } else {
    alreadyCreated = new Set(alreadyCreatedRef.current);
  }

  alreadyCreated.add(buff.name);

  const aux: ReactNode[] = [];

  const addBuff = (childbuff: Buff) => {
    if (!alreadyCreated.has(childbuff.name)) {
      alreadyCreated.add(childbuff.name);
      // Propagate the comparison context: walk the otherBuff's effects to find
      // a child with the same name so the nested tooltip can also show its delta.
      const matchingOtherChild = otherBuff
        ? findReferencedBuff(otherBuff, childbuff.name)
        : undefined;
      aux.push(
        <BuffTooltip
          key={'buff' + childbuff.name}
          buff={{ ...childbuff, enhancement: buff.enhancement }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux={true}
          otherBuff={matchingOtherChild}
        />,
      );
    }
  };

  const effects: ReactNode[] = [];

  // Render condition if present and no custom tooltip
  if (buff.condition && !buff.tooltip) {
    const conditionBase = describeTechniqueCondition(buff.condition, addBuff);
    if (conditionBase.trim()) {
      const { template: conditionTemplate, values: conditionValues } =
        extractNumericPlaceholders(conditionBase);
      const translatedCondition = insertNumericPlaceholders(t(conditionTemplate), conditionValues);
      effects.push(
        <TooltipLine key="condition">
          {parseTooltipLine(expandTooltipTemplate(translatedCondition, new Map()))}
        </TooltipLine>,
      );
    }
  }

  // Compute variables once for the stats block below. The stacks label intentionally
  // does NOT append the IE bonus here: that suffix now lives on the root-level
  // pill description (e.g. "Gain 15 stacks of Deadly Eye (+217%)") so the buff's
  // own tooltip stays focused on what each stack provides (issue #8618).
  const baseEntity = buff.applicationEntity ?? entity;
  const baseVariables = {
    ...getVariablesFromEntity(baseEntity).asRecord(),
    ...(buff.storedValues ?? {}),
    ...(buff.additionalVariables ?? {}),
  };

  // Render stats section using shared utility
  if (buff.stats) {
    // Hold the variables constant across both buffs so the diff isolates how the
    // buff's own stat definitions changed (e.g. base vs upgrade), not entity state.
    const statsOptions = {
      variables: baseVariables,
      realm: entity.realm,
      altKeyDown: keyState.keyDown.Alt,
    };
    const statsResult = getBuffStatsTooltipString(buff, statsOptions);
    // When comparing against another buff, compute its stats result so each stat
    // line can show an inline green/red delta (changed value), a whole-row green
    // (a stat only this buff has) or a whole-row red (a stat only the other buff
    // has), mirroring how the top-level item tooltip diffs its own stats.
    const comparingStats = otherBuff?.stats != null;
    const otherStatsResult = comparingStats
      ? getBuffStatsTooltipString(otherBuff!, statsOptions)
      : null;
    const otherStatValues = otherStatsResult?.statValues;

    const translateStatLine = (statLine: string): string => {
      const { template, values } = extractNumericPlaceholders(statLine);
      return insertNumericPlaceholders(t(template), values);
    };

    if (statsResult) {
      if (statsResult.template) {
        // Buff has a custom statsTooltip rendered as a single block. Apply inline
        // value deltas via string matching; whole added / removed stat rows are
        // not separable here, so only changed values are annotated.
        const { values } = extractNumericPlaceholders(statsResult.tooltip);
        let tooltipContent = insertNumericPlaceholders(
          t(statsResult.template, statsResult.variables),
          values,
        );
        if (contentOnly && otherStatsResult?.template) {
          tooltipContent = applyMainTooltipDiff(
            finalizeTooltip(tooltipContent, false),
            otherStatsResult.tooltip,
          );
        } else if (otherStatValues) {
          tooltipContent = applyBuffStatDiff(
            tooltipContent,
            statsResult.statValues,
            otherStatValues,
            buff.applicationEntity !== undefined,
          );
        }
        if (tooltipContent.trim()) {
          effects.push(<TooltipLine key="stats">{parseTooltipLine(tooltipContent)}</TooltipLine>);
        }
      } else if (statsResult.statLines.length > 0) {
        // No custom statsTooltip - render each stat as its own row so added /
        // removed stats can take a whole-row colour. Stat lines are generated in
        // combatStatistics order for each present stat, so the i-th line
        // corresponds to the i-th present stat.
        const presentStats = combatStatistics.filter(
          (s) => buff.stats![s] && isBuffStatVisible(buff, s, baseVariables),
        );
        presentStats.forEach((stat, i) => {
          let line = translateStatLine(statsResult.statLines[i]);
          // A stat only this buff has is shown as a green row. Repeating its
          // full value as an identical inline delta adds no information. A stat
          // both buffs have gets an inline delta when its value differs.
          const isAddedStat = comparingStats && !otherBuff!.stats?.[stat];
          if (comparingStats) {
            const cur = statsResult.statValues.get(stat);
            const other = otherStatValues?.get(stat);
            if (cur && other) {
              // `negativeIsGood` only applies when the buff is applied to a
              // target, and even then only for stats where a more-negative
              // value is beneficial to the player (barrierMitigation,
              // protection, dr, resistance). For `vulnerability` / `weakness`
              // applied to the enemy, more-positive is good and the diff must
              // render green, so the per-stat check short-circuits for those.
              const isTargetApplied = buff.applicationEntity !== undefined;
              // The stat line carries two `<num>` tokens: the per-rate value
              // (e.g. "<num>+0.1%</num>") and the maximum the scaling
              // description appended (e.g. "<num>51%</num>" for "up to a
              // maximum of 51%"). Match each token back to its slot on the
              // StatDisplayValue so a changed maximum (e.g. a harmony that
              // upgrades lianjinBarrierMax from 30 to 51) gets its own
              // "(+21%)" suffix rather than the rate's "(+0%)" being stamped
              // on the wrong number (issue #8826).
              const curMaxBody = Number.isFinite(cur.maxValue)
                ? formatNumber(cur.maxValue) + ((cur.maxPercent ?? cur.percent) ? '%' : '')
                : undefined;
              line = line.replace(/<num>([^<]*)<\/num>/g, (full, body: string) => {
                if (body === curMaxBody && curMaxBody !== undefined) {
                  const otherMax = other.maxValue;
                  if (!Number.isFinite(otherMax)) return full;
                  return (
                    full +
                    statDiffSuffixForBuffStat(
                      stat,
                      cur.maxValue!,
                      otherMax,
                      cur.maxPercent ?? cur.percent,
                      isTargetApplied,
                    )
                  );
                }
                const otherValue = other.value;
                return (
                  full +
                  statDiffSuffixForBuffStat(
                    stat,
                    cur.value,
                    otherValue,
                    cur.percent,
                    isTargetApplied,
                  )
                );
              });
            }
          }
          effects.push(
            <TooltipLine key={'stat-' + stat} sx={isAddedStat ? addedRowSx : undefined}>
              {parseTooltipLine(line)}
            </TooltipLine>,
          );
        });

        // Stats the other buff has but this one lacks are shown as removed rows.
        // Only possible when the other buff also uses the per-stat-line path
        // (a custom statsTooltip yields no statLines to reuse here).
        if (comparingStats && otherStatsResult && otherStatsResult.statLines.length > 0) {
          const otherPresent = combatStatistics.filter(
            (s) => otherBuff!.stats?.[s] && isBuffStatVisible(otherBuff!, s, baseVariables),
          );
          otherPresent.forEach((stat, j) => {
            if (buff.stats![stat] && isBuffStatVisible(buff, stat, baseVariables)) return;
            const removedLine = otherStatsResult.statLines[j];
            if (!removedLine) return;
            effects.push(
              <TooltipLine key={'stat-removed-' + stat} sx={removedRowSx}>
                {parseTooltipLine(translateStatLine(removedLine))}
              </TooltipLine>,
            );
          });
        }
      }
    }

    // Add aux tooltips for uncommon stats that are present on this buff
    const visibleStats = Object.fromEntries(
      combatStatistics
        .filter((stat) => buff.stats![stat] && isBuffStatVisible(buff, stat, baseVariables))
        .map((stat) => [stat, buff.stats![stat]]),
    );
    renderUncommonStatTooltips(visibleStats, aux, alreadyCreated);
  }

  // Add mechanic aux tooltips for barrier / temporary health effects
  {
    const allEffects = [
      ...(buff.beforeTechniqueEffects ?? []),
      ...(buff.afterTechniqueEffects ?? []),
      ...(buff.onRoundEffects ?? []),
      ...(buff.onRoundStartEffects ?? []),
      ...(buff.onCombatStartEffects ?? []),
      ...(buff.onStackGainEffects ?? []),
    ];
    addEffectMechanicAuxTooltips(allEffects, aux, alreadyCreated, baseVariables);
    addDamageTypeAuxTooltips(allEffects, aux, alreadyCreated, buff.triggeredBuffEffects);
  }

  // Get main buff tooltip using shared utility
  const { tooltip: tooltipString, displayEnhancement } = getBuffTooltipString(buff, {
    entity,
    addBuff,
    showUpgradeBonus: false,
    inventoryItems,
  });

  // When comparing, diff the numbers in the effect text against the counterpart
  // buff (e.g. "gain 2 stacks" vs "gain 1 stack" after a sublime upgrade). A
  // throwaway addBuff avoids double-registering the comparison buff's children.
  let mainTooltip = tooltipString;
  if (otherBuff && tooltipString.trim()) {
    const otherTooltip = getBuffTooltipString(otherBuff, {
      entity,
      addBuff: () => {},
      showUpgradeBonus: false,
      inventoryItems,
    }).tooltip;
    mainTooltip = applyMainTooltipDiff(tooltipString, otherTooltip);
  }

  // Parse the HTML string into React elements (helper already handles translation)
  if (mainTooltip.trim()) {
    effects.push(<TooltipLine key="main">{parseTooltipLine(mainTooltip)}</TooltipLine>);
  }

  const tooltipConditionVariables = getBuffTooltipConditionVariables(buff, baseVariables);
  buff.childBuffs?.forEach((child) => {
    if (evalExpNoFloor(child.condition, tooltipConditionVariables)) {
      addBuff(child.buff);
    }
  });

  buff.childTooltips?.forEach((child, index) => {
    if (!evalExpNoFloor(child.condition, tooltipConditionVariables)) return;
    aux.push(
      <GameTooltipBox key={`childTooltip-${index}`} isAux>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              mb: 1,
            }}
          >
            {child.image && (
              <Avatar
                sx={{
                  width: '48px',
                  height: '48px',
                  mr: 1,
                  alignSelf: 'center',
                  border: '1px outset gold',
                  background: 'rgb(50,50,50)',
                }}
                src={child.image}
              />
            )}
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {parseTooltipLine(
                getBuffTemplateString(buff, child.title, {
                  entity,
                  addBuff,
                  finalize: false,
                }).tooltip,
              )}
            </Typography>
          </Box>
          <TooltipLine>
            {parseTooltipLine(getBuffTemplateString(buff, child.body, { entity, addBuff }).tooltip)}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  });

  // Handle non-combat buff properties that aren't in getBuffTooltipString
  if (buff.speed) {
    effects.push(
      <TooltipLine key="speed">
        {parseTooltipLine(
          t('Travel Speed: <num>+{value}</num>', {
            value: formatNumber(
              buff.speed *
                (buff.speedScalesWithRoomEffectiveness
                  ? 1 + (buff.additionalVariables?.roomEffectiveness ?? 0) / 100
                  : 1),
            ),
          }) +
            scalingBonusSuffix(
              {
                value: 1,
                stat: undefined,
                scalesWithRoomEffectiveness: buff.speedScalesWithRoomEffectiveness,
              },
              baseVariables,
            ),
        )}
      </TooltipLine>,
    );
  }

  if (buff.charisma) {
    effects.push(
      <TooltipLine key="charisma">
        {parseTooltipLine(
          t('Charisma: <num>+{value}</num>', {
            value: formatNumber(
              buff.charisma *
                (buff.charismaScalesWithRoomEffectiveness
                  ? 1 + (buff.additionalVariables?.roomEffectiveness ?? 0) / 100
                  : 1),
            ),
          }) +
            scalingBonusSuffix(
              {
                value: 1,
                stat: undefined,
                scalesWithRoomEffectiveness: buff.charismaScalesWithRoomEffectiveness,
              },
              baseVariables,
            ),
        )}
      </TooltipLine>,
    );
  }

  if (buff.masteryPoints) {
    effects.push(
      <TooltipLine key="mastery">
        {parseTooltipLine(
          t('Mastery Points: <num>+{value}</num>', {
            value: formatNumber(buff.masteryPoints),
          }),
        )}
      </TooltipLine>,
    );
  }

  if (buff.persistence) {
    if (buff.persistence.persistAfterCombat) {
      effects.push(
        <TooltipLine key="persistAfterCombat" sx={{ mt: 2 }}>
          {parseTooltipLine(t('Stacks are not cleared after combat.'))}
        </TooltipLine>,
      );
    }
    if (buff.persistence.decayPerMonth && buff.persistence.decayPerMonth > 0) {
      const decay = buff.persistence.decayPerMonth;
      effects.push(
        <TooltipLine key="decayPerMonth">
          {parseTooltipLine(
            insertNumericPlaceholders(
              t('Loses <num>{0}</num> [[{0} | 1 : stack | stacks]] at the end of every month.', {
                count: decay,
              }),
              ['' + decay],
            ),
          )}
        </TooltipLine>,
      );
    }
  }

  // Add buff type tooltip if present
  if (buff.buffTypeTooltip && !alreadyCreated.has('buffType' + buff.buffTypeTooltip)) {
    alreadyCreated.add('buffType' + buff.buffTypeTooltip);
    aux.push(
      <GameTooltipBox key={'buffType' + buff.buffTypeTooltip} isAux>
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
            {buff.buffType ? t(buff.buffType, {}, 'buffType') : ''}
          </Typography>
          <TooltipLine>{parseTooltipLine(t(buff.buffTypeTooltip))}</TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }

  if (effects.length === 0) {
    effects.push(
      <TooltipLine key="empty">
        <i>{t('Has no effects')}</i>
      </TooltipLine>,
    );
  }

  const getStacksLabel = () => {
    if (!buff.canStack) {
      if (buff.allowMultipleInstances) {
        return <Typography>{t('Allows multiple instances')}</Typography>;
      }
      return <Typography>{t('Does not stack')}</Typography>;
    }

    const withMultipleInstancesLabel = (stackLabel: ReactNode) =>
      buff.allowMultipleInstances ? (
        <Box>
          {stackLabel}
          <Typography>{t('Allows multiple instances')}</Typography>
        </Box>
      ) : (
        stackLabel
      );

    const stacksDeltaNode =
      otherBuff && otherBuff.stacks !== undefined && otherBuff.stacks !== buff.stacks
        ? parseTooltipLine(statDiffSuffix(buff.stacks, otherBuff.stacks))
        : null;

    if (buff.stacksAreMonths) {
      return withMultipleInstancesLabel(
        <Typography>
          <b>{buff.stacks}</b> {buff.stacks > 1 ? t('months remaining') : t('month remaining')}
          {stacksDeltaNode}
        </Typography>,
      );
    }

    if (buff.stacksAreDays) {
      return withMultipleInstancesLabel(
        <Typography>
          <b>{buff.stacks}</b> {buff.stacks > 1 ? t('days remaining') : t('day remaining')}
          {stacksDeltaNode}
        </Typography>,
      );
    }

    return withMultipleInstancesLabel(
      <Typography>
        <b>{buff.stacks}</b> {buff.stacks > 1 ? t('stacks') : t('stack')}
        {buff.maxStacks ? ` (${t('Max {max}', { max: buff.maxStacks })})` : ''}
        {stacksDeltaNode}
      </Typography>,
    );
  };

  if (contentOnly && previewDescription && buff.forgingTooltip) {
    const description = t(buff.forgingTooltip);
    const previousDescription = otherBuff?.forgingTooltip && t(otherBuff.forgingTooltip);
    return (
      <>
        <TooltipLine>
          {parseTooltipLine(
            previousDescription
              ? applyMainTooltipDiff(
                  finalizeTooltip(description, false),
                  finalizeTooltip(previousDescription, false),
                )
              : description,
          )}
        </TooltipLine>
      </>
    );
  }

  if (contentOnly) {
    return (
      <>
        {effects}
        {!hideAuxiliary && aux}
        {buff.canStack && getStacksLabel()}
      </>
    );
  }

  // A wholly added / removed buff outlines its whole box (green added, red
  // removed) to match the coloured "On combat start" row that introduced it.
  const diffOutline =
    diffState === 'added'
      ? DIFF_ADDED_COLOUR
      : diffState === 'removed'
        ? DIFF_REMOVED_COLOUR
        : undefined;

  return (
    <>
      <GameTooltipBox isAux={isAux} outlineColour={diffOutline}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              mb: 1,
            }}
          >
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                alignSelf: 'center',
              }}
              src={buff.icon}
              style={{
                border: category
                  ? `2px solid ${CATEGORY_OUTLINE_COLOUR[category]}`
                  : '1px outset gold',
                background: buff.colour ?? 'rgb(50,50,50)',
              }}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {parseTooltipLine(t(buff.displayName ?? buff.name))}
              {buff.enhancement && displayEnhancement ? ' +' + buff.enhancement : ''}
            </Typography>

            <Box
              sx={{
                flexGrow: 1,
              }}
            />
          </Box>

          {effects}

          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            {getStacksLabel()}
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {kindLabel ? (
              <Typography
                sx={{
                  ml: 2,
                }}
              >
                {kindLabel}
              </Typography>
            ) : buff.buffType === 'Formation' ? (
              <Typography
                sx={{
                  ml: 2,
                }}
              >
                {t('Formation Part')}
              </Typography>
            ) : buff.buffType === dancingWeaponFlag ? (
              <Typography
                sx={{
                  ml: 2,
                }}
              >
                {t('Dancing Weapon', undefined, 'buffType')}
              </Typography>
            ) : (
              <Typography
                sx={{
                  ml: 2,
                }}
              >
                {t('{type} Buff', {
                  type: buff.buffType ? t(buff.buffType, {}, 'buffType') : '',
                })}
              </Typography>
            )}
          </Box>
        </Box>
      </GameTooltipBox>
      {additionalTooltip && (
        <GameTooltipBox>
          <TooltipLine>{parseTooltipLine(finalizeTooltip(t(additionalTooltip)))}</TooltipLine>
        </GameTooltipBox>
      )}
      {aux}
    </>
  );
};

/**
 * Walks a buff's effect arrays and returns the first referenced child buff matching
 * the given name. Used during diff rendering to locate the counterpart child buff
 * on the comparison item so nested auxiliary tooltips can show their deltas.
 */
function findReferencedBuff(buff: Buff, name: string): Buff | undefined {
  const linkedChild = buff.childBuffs?.find((child) => child.buff.name === name)?.buff;
  if (linkedChild) {
    return linkedChild;
  }

  const effectArrays = [
    buff.beforeTechniqueEffects ?? [],
    buff.afterTechniqueEffects ?? [],
    buff.onRoundEffects ?? [],
    buff.onRoundStartEffects ?? [],
    buff.onCombatStartEffects ?? [],
    buff.onStackGainEffects ?? [],
    buff.damageInterceptorEffects?.flatMap((d) => d.effects ?? []) ?? [],
    buff.interceptBuffEffects?.flatMap((d) => d.effects) ?? [],
    buff.triggeredBuffEffects?.flatMap((d) => d.effects) ?? [],
    buff.techniqueAmplifierEffects?.flatMap((d) => d.effects ?? []) ?? [],
  ];
  // effectArrays is an array of effect *arrays*; flatten so we walk each individual
  // effect. Iterating effectArrays directly duck-typed `.buff` on a whole array
  // (always undefined), so child buffs referenced via these effects never resolved
  // their comparison counterpart and their nested tooltips never diffed.
  for (const effect of effectArrays.flat()) {
    // BuffEffect is a discriminated union; each variant names its buff-bearing field differently.
    // Duck-type each common field rather than re-narrowing the union to keep callers lean.
    const ref = effect as unknown as {
      buff?: Buff | string;
      source?: Buff;
      target?: Buff;
      sourceBuff?: Buff;
      targetBuff?: Buff;
      amount?: { buff?: Buff };
    };
    if (typeof ref.buff === 'object' && ref.buff?.name === name) {
      return ref.buff;
    }
    if (typeof ref.source === 'object' && ref.source?.name === name) {
      return ref.source;
    }
    if (typeof ref.target === 'object' && ref.target?.name === name) {
      return ref.target;
    }
    if (typeof ref.sourceBuff === 'object' && ref.sourceBuff?.name === name) {
      return ref.sourceBuff;
    }
    if (typeof ref.targetBuff === 'object' && ref.targetBuff?.name === name) {
      return ref.targetBuff;
    }
    if (typeof ref.amount?.buff === 'object' && ref.amount.buff?.name === name) {
      return ref.amount.buff;
    }
  }
  const conditionBuff = (buff.condition as unknown as { buff?: Buff | string } | undefined)?.buff;
  if (typeof conditionBuff === 'object' && conditionBuff?.name === name) {
    return conditionBuff;
  }
  return undefined;
}
