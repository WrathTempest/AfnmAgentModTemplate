import {
  CompressionAltarBuilding,
  Translatable,
  percentageCombatStats,
  CombatStatistic,
  combatStatToName,
  percentageCraftingStats,
  CraftingStatistic,
  craftingStatToName,
} from '../../types';
import { tr, t } from '../../util/translation';

export const getAltarRewardText = (
  reward: CompressionAltarBuilding['breakthroughReward'],
): Translatable => {
  const rewardCombatStats = reward?.combatStats ?? {};
  const rewardCraftingStats = reward?.craftingStats ?? {};
  let rewardLine: Translatable = '';
  // Multiplier rewards (`scaling.stat` set) read as a percentage of that
  // stat - render the multiplier itself ("+10%") rather than evaluating it
  // against the player's current stat. Flat rewards render their value
  // directly, with a % suffix if the stat itself is a percentage stat.
  for (const [stat, scaling] of Object.entries(rewardCombatStats)) {
    if (!scaling) continue;
    let display: string;
    if (scaling.stat) {
      display = `+${Math.round(scaling.value * 100)}%`;
    } else {
      const suffix = percentageCombatStats.has(stat as CombatStatistic) ? '%' : '';
      display = `+${scaling.value}${suffix}`;
    }
    if (rewardLine) {
      rewardLine = tr('{line} and <num>{display}</num> <b>{stat}</b>', {
        line: rewardLine,
        display,
        stat: t(combatStatToName[stat], {}, 'combatStat'),
      });
    } else {
      rewardLine = tr('<num>{display}</num> <b>{stat}</b>', {
        display,
        stat: t(combatStatToName[stat], {}, 'combatStat'),
      });
    }
  }
  for (const [stat, scaling] of Object.entries(rewardCraftingStats)) {
    if (!scaling || rewardCombatStats[stat]) continue;
    let display: string;
    if (scaling.stat) {
      display = `+${Math.round(scaling.value * 100)}%`;
    } else {
      const suffix = percentageCraftingStats.has(stat as CraftingStatistic) ? '%' : '';
      display = `+${scaling.value}${suffix}`;
    }
    if (rewardLine) {
      rewardLine = tr('{line} and <num>{display}</num> <b>{stat}</b>', {
        line: rewardLine,
        display,
        stat: t(craftingStatToName[stat], {}, 'craftingStat'),
      });
    } else {
      rewardLine = tr('<num>{display}</num> <b>{stat}</b>', {
        display,
        stat: t(craftingStatToName[stat], {}, 'craftingStat'),
      });
    }
  }
  return rewardLine;
};
