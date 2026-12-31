import { ReactNode } from 'react';
import { Box, Typography, SxProps, Theme } from '@mui/material';
import {
  CombatStatistic,
  baseTempHpDecayRate,
  combatStatToName,
  combatStatistics,
  uncommonStatTooltips,
  uncommonCraftingStatTooltips,
  craftingStatToName,
  craftingStatistics,
  percentageCombatStats,
} from '../../types/stat';
import { Scaling } from '../../types/stat';
import { Translatable } from '../../types/translatable';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine, statDiffSuffix } from './tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { t, translateItemBuffGain } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';

// Comparison diff colours: green for something only the new item has (added), red for something
// only the other item has (removed). Shared by row tinting (below) and the whole-buff outline.
export const DIFF_ADDED_COLOUR = '#32cd32';
export const DIFF_REMOVED_COLOUR = '#ff6347';

// Colour a whole tooltip row when comparing items. Forcing descendant <num>/<name> spans to inherit
// overrides their own theme colours so the entire line takes the comparison colour.
export const addedRowSx: SxProps<Theme> = {
  color: DIFF_ADDED_COLOUR,
  '& span': { color: 'inherit' },
};
export const removedRowSx: SxProps<Theme> = {
  color: DIFF_REMOVED_COLOUR,
  '& span': { color: 'inherit' },
};

/**
 * Computes the inline diff suffix and row styling for a single scalar stat line when comparing items.
 * Pass `other === undefined` when not comparing. `show` is false when the stat is absent from both
 * items; a stat the other item has but this one lacks is a removed row (coloured fully red).
 * Pass already-display-scaled numbers (e.g. percentages as whole numbers).
 */
export const statRowDiff = (
  current: number,
  other: number | undefined,
  percent = false,
): { diff: string; rowSx: SxProps<Theme> | undefined; show: boolean } => {
  const compare = other !== undefined;
  // An added stat already displays its full value on a green row, so repeating
  // that value as an inline delta is redundant. A removed stat displays zero,
  // so it keeps the inline delta to show the magnitude of the loss.
  const isAdded = compare && current !== 0 && other === 0;
  const isRemoved = compare && current === 0 && other !== 0;
  return {
    diff: compare && !isAdded ? statDiffSuffix(current, other, percent) : '',
    rowSx: isAdded ? addedRowSx : isRemoved ? removedRowSx : undefined,
    show: current !== 0 || (compare && other !== 0),
  };
};

interface EquipmentDropletStats {
  maxDroplets?: number;
  dropletRegen?: number;
}

/** Add equipment-level droplet fields. These live at the item root, so
 *  the normal combat/crafting stat renderers do not see them. */
export const renderEquipmentDropletStats = (
  current: EquipmentDropletStats,
  output: ReactNode[],
  other?: EquipmentDropletStats,
) => {
  const rows: Array<keyof EquipmentDropletStats> = ['maxDroplets', 'dropletRegen'];

  for (const key of rows) {
    const value = current[key] ?? 0;
    const diff = statRowDiff(value, other ? (other[key] ?? 0) : undefined);
    if (!diff.show) {
      continue;
    }
    output.push(
      <TooltipLine key={key} sx={diff.rowSx}>
        {parseTooltipLine(
          (key === 'maxDroplets'
            ? t('Max Qi Droplets: <num>{value}</num>', {
                value: value >= 0 ? `+${formatNumber(value)}` : formatNumber(value),
              })
            : t('Droplet Regeneration: <num>+{value}</num>', {
                value: formatNumber(value),
              })) + diff.diff,
        )}
      </TooltipLine>,
    );
  }
};

type ItemBuffEntry<B> = { buff: B; buffStacks: Scaling };

/**
 * How a buff relates to the comparison item during an equipment diff: `added`
 * when only the current item grants it, `removed` when only the other item does.
 * A buff shared by both items is a plain (undefined) comparison whose auxiliary
 * tooltip shows inline stat deltas instead of a whole-tooltip colour.
 */
export type BuffDiffState = 'added' | 'removed';

/**
 * Renders an item's "on combat/crafting start" buff rows, with comparison colouring when `otherBuffs`
 * is provided: a buff only this item grants is green (added), a buff only the other item grants is
 * red (removed), and a buff shared by both items shows an inline stack-count delta so the player
 * can see how the upgrade changed its initial stacks. Buff aux tooltips are registered for both
 * items' buffs via `addBuff`.
 */
export const renderItemBuffDiff = <B extends { name: string; displayName?: Translatable }>(
  currentBuffs: ItemBuffEntry<B>[],
  otherBuffs: ItemBuffEntry<B>[] | undefined,
  output: ReactNode[],
  header: string,
  getStackCount: (buffStacks: Scaling) => number,
  // Receives each buff to register an auxiliary tooltip. `diffState` tells the
  // callback whether the buff is wholly added / removed by the comparison so the
  // auxiliary tooltip can colour its whole box to match this row's colour.
  addBuff: (buff: B, diffState?: BuffDiffState) => void,
) => {
  const compare = otherBuffs !== undefined;
  const others = otherBuffs ?? [];
  if (!currentBuffs.length && !(compare && others.length)) {
    return;
  }

  const otherByName = new Map(others.map((b) => [b.buff.name, b]));
  const currentNames = new Set(currentBuffs.map((b) => b.buff.name));

  output.push(
    <TooltipLine
      sx={{
        mt: 1,
      }}
    >
      {t(header)}
    </TooltipLine>,
  );
  for (const buff of currentBuffs) {
    const otherEntry = compare ? otherByName.get(buff.buff.name) : undefined;
    const added = compare && !otherEntry;
    const stacks = getStackCount(buff.buffStacks);
    const otherStacks = otherEntry ? getStackCount(otherEntry.buffStacks) : undefined;
    const diffSuffix = otherStacks !== undefined ? statDiffSuffix(stacks, otherStacks) : '';
    output.push(
      <TooltipLine sx={added ? [{ ml: 2 }, addedRowSx] : { ml: 2 }}>
        {parseTooltipLine(
          translateItemBuffGain(stacks, buff.buff.displayName ?? buff.buff.name, diffSuffix),
        )}
      </TooltipLine>,
    );
    addBuff(buff.buff, added ? 'added' : undefined);
  }

  if (compare) {
    for (const buff of others) {
      if (currentNames.has(buff.buff.name)) continue;
      output.push(
        <TooltipLine
          sx={[
            {
              ml: 2,
            },
            removedRowSx,
          ]}
        >
          {parseTooltipLine(
            translateItemBuffGain(
              getStackCount(buff.buffStacks),
              buff.buff.displayName ?? buff.buff.name,
            ),
          )}
        </TooltipLine>,
      );
      addBuff(buff.buff, 'removed');
    }
  }
};

/**
 * Returns true when at least one effect of the given kind should still surface
 * its mechanic aux tooltip. An effect opts out of its mechanic aux tooltip via
 * `hideAuxTooltip`; if every effect of the kind opts out, the aux tooltip is
 * suppressed entirely.
 */
const mechanicAuxVisibleForKind = (
  effects: { kind: string; hideAuxTooltip?: string }[],
  kind: 'barrier' | 'temporaryHealth',
  variables: Record<string, number>,
): boolean => {
  for (const effect of effects) {
    if (effect.kind !== kind) continue;
    if (!effect.hideAuxTooltip) return true;
    if (!evalExpNoFloor(effect.hideAuxTooltip, variables)) return true;
  }
  return false;
};

/**
 * Returns true when the effect's buff-reference aux tooltip should be hidden.
 * Mirrors the same `hideAuxTooltip` evaluation `addEffectMechanicAuxTooltips`
 * applies to Barrier / Temporary Health, so an effect that opts out via
 * `hideAuxTooltip` skips surfacing the buff(s) it references.
 */
export const shouldHideEffectAuxTooltip = (
  effect: { hideAuxTooltip?: string } | undefined,
  variables: Record<string, number>,
): boolean => {
  if (!effect?.hideAuxTooltip) return false;
  return Boolean(evalExpNoFloor(effect.hideAuxTooltip, variables));
};

/**
 * Pushes mechanic aux tooltips for barrier and temporary health when those effect kinds are present.
 * Call this whenever a technique or buff references these effect kinds.
 *
 * Pass the full effects array (not just kinds) so per-effect `hideAuxTooltip`
 * expressions can suppress a kind's aux tooltip when every effect of that kind
 * opts out.
 */
export const addEffectMechanicAuxTooltips = (
  effects: { kind: string; hideAuxTooltip?: string }[],
  aux: ReactNode[],
  alreadyCreated: Set<string>,
  variables: Record<string, number>,
) => {
  if (mechanicAuxVisibleForKind(effects, 'barrier', variables) && !alreadyCreated.has('Barrier')) {
    alreadyCreated.add('Barrier');
    aux.push(
      <GameTooltipBox isAux key="mechanic-barrier">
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
            {t('Barrier', {}, 'stat')}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t(
                '<n>Barrier</n> absorbs incoming damage before reductions are applied. Barrier above your maximum has diminishing returns when gained, and a third of any excess decays before each technique.',
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }

  if (
    mechanicAuxVisibleForKind(effects, 'temporaryHealth', variables) &&
    !alreadyCreated.has('Temporary Health')
  ) {
    alreadyCreated.add('Temporary Health');
    aux.push(
      <GameTooltipBox isAux key="mechanic-tempHealth">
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
            {t('Temporary Health', {}, 'stat')}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t(
                '<n>Temporary Health</n> absorbs incoming damage after reductions are applied and is capped at your maximum health. Before each technique, you lose <num>{percent}%</num> of your current temporary health, rounded up.',
                { percent: baseTempHpDecayRate * 100 },
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }
};

/**
 * Pushes damage type explanation aux tooltips when effects have special damage types.
 * Call this whenever a technique or buff has damage effects with damageType.
 */
export const addDamageTypeAuxTooltips = (
  effects: { kind: string; damageType?: string }[],
  aux: ReactNode[],
  alreadyCreated: Set<string>,
  triggeredBuffEffects?: { trigger: string }[],
) => {
  for (const effect of effects) {
    if (effect.damageType) {
      if (effect.damageType === 'true' && !alreadyCreated.has('True Damage')) {
        alreadyCreated.add('True Damage');
        aux.push(
          <GameTooltipBox isAux key="damageType-true">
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
                {t('True Damage')}
              </Typography>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    '<n>True Damage</n> ignores barrier, temporary health, and cannot be modified.',
                  ),
                )}
              </TooltipLine>
            </Box>
          </GameTooltipBox>,
        );
      }

      if (effect.damageType === 'corrupt' && !alreadyCreated.has('Corrupt Damage')) {
        alreadyCreated.add('Corrupt Damage');
        aux.push(
          <GameTooltipBox isAux key="damageType-corrupt">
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
                {t('Corrupt Damage')}
              </Typography>
              <TooltipLine>
                {parseTooltipLine(
                  t('<n>Corrupt Damage</n> ignores armour, protection, and temporary health.'),
                )}
              </TooltipLine>
            </Box>
          </GameTooltipBox>,
        );
      }

      if (effect.damageType === 'disruption' && !alreadyCreated.has('Disruption Damage')) {
        alreadyCreated.add('Disruption Damage');
        aux.push(
          <GameTooltipBox isAux key="damageType-disruption">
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
                {t('Disruption Damage')}
              </Typography>
              <TooltipLine>
                {parseTooltipLine(t('<n>Disruption Damage</n> only affects barrier, not health.'))}
              </TooltipLine>
            </Box>
          </GameTooltipBox>,
        );
      }
    }
  }

  if (
    triggeredBuffEffects?.some((entry) => entry.trigger === 'takeDamage-normal') &&
    !alreadyCreated.has('Normal Damage')
  ) {
    alreadyCreated.add('Normal Damage');
    aux.push(
      <GameTooltipBox isAux key="damageType-normal">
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
            {t('Normal Damage')}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t(
                '<n>Normal Damage</n> is any damage that is not <n>True</n>, <n>Corrupt</n>, or <n>Disruption</n>. It is reduced by barrier, armour, and protection before reaching health.',
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }
};

/**
 * Renders auxiliary tooltips for uncommon combat stats.
 * These are stats that need additional explanation beyond their name and value.
 * Accepts either numeric stats or scaling expressions - only checks for presence.
 */
export const renderUncommonStatTooltips = (
  stats: Partial<Record<CombatStatistic, unknown>>,
  auxOutput: ReactNode[],
  alreadyCreated: Set<string>,
  isAux = true,
) => {
  for (const stat of combatStatistics) {
    if (stats[stat] && uncommonStatTooltips[stat] && !alreadyCreated.has(stat)) {
      alreadyCreated.add(stat);
      auxOutput.push(
        <GameTooltipBox isAux={isAux} key={`uncommon-${stat}`}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Typography
                sx={{
                  fontSize: '200%',
                  fontWeight: 600,
                }}
              >
                {t(combatStatToName[stat], {}, 'combatStat')}
              </Typography>
              {craftingStatistics.some(
                (craftingStat) =>
                  craftingStatToName[craftingStat] === combatStatToName[stat] &&
                  uncommonCraftingStatTooltips[craftingStat] &&
                  uncommonCraftingStatTooltips[craftingStat] !== uncommonStatTooltips[stat],
              ) && (
                <Typography color="text.secondary">{t('Combat', {}, 'statCategory')}</Typography>
              )}
            </Box>
            <TooltipLine>{parseTooltipLine(t(uncommonStatTooltips[stat]!))}</TooltipLine>
          </Box>
        </GameTooltipBox>,
      );
    }
  }
};

export const renderCombatStats = (
  stats: Partial<Record<CombatStatistic, number>>,
  output: ReactNode[],
  auxOutput: ReactNode[],
  alreadyCreated: Set<string>,
  // When provided, each stat line shows an inline diff (e.g. "+10% (+5%)") comparing this item's
  // value against the other item's value, coloured green for an increase and red for a decrease.
  otherStats?: Partial<Record<CombatStatistic, number>>,
) => {
  const compare = otherStats !== undefined;
  for (const stat of combatStatistics) {
    const statVal = stats?.[stat] ?? 0;
    const otherVal = otherStats?.[stat] ?? 0;

    // Disabled stats are boolean-style flags with no value to diff; only show when present.
    if (stat.includes('Disabled')) {
      if (statVal) {
        output.push(
          <TooltipLine>
            {parseTooltipLine(t(combatStatToName[stat], {}, 'combatStat'))}
          </TooltipLine>,
        );
      }
      continue;
    }

    // Skip stats absent from both items. In compare mode a stat the other item has (but this one
    // lacks) is still rendered so the loss is visible.
    if (!statVal && !(compare && otherVal)) {
      continue;
    }

    // An added stat already displays its full value on a green row, so an
    // identical inline delta would repeat it. A removed stat still needs the
    // delta because its current displayed value is zero.
    const isAdded = compare && statVal !== 0 && otherVal === 0;
    const isRemoved = compare && statVal === 0 && otherVal !== 0;
    const diff =
      compare && !isAdded ? statDiffSuffix(statVal, otherVal, percentageCombatStats.has(stat)) : '';
    const value = statVal > 0 ? '+' + formatNumber(statVal) : formatNumber(statVal);
    const rowSx = isAdded ? addedRowSx : isRemoved ? removedRowSx : undefined;

    if (percentageCombatStats.has(stat)) {
      output.push(
        <TooltipLine sx={rowSx}>
          {parseTooltipLine(
            t('{name}: <num>{value}%</num>', {
              name: t(combatStatToName[stat], {}, 'combatStat'),
              value,
            }) + diff,
          )}
        </TooltipLine>,
      );
    } else if (stat === 'power') {
      output.push(
        <TooltipLine sx={rowSx}>
          {parseTooltipLine(t('Base Power: <num>{value}</num>', { value }) + diff)}
        </TooltipLine>,
      );
    } else {
      output.push(
        <TooltipLine sx={rowSx}>
          {parseTooltipLine(
            t('{name}: <num>{value}</num>', {
              name: t(combatStatToName[stat], {}, 'combatStat'),
              value,
            }) + diff,
          )}
        </TooltipLine>,
      );
    }
  }

  // Add aux tooltips for uncommon stats that are present
  renderUncommonStatTooltips(stats, auxOutput, alreadyCreated);
};
