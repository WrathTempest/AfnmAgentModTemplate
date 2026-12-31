import { describe, expect, test } from 'vitest';
import { cloneDeep } from 'lodash';
import { pureLianjinBandolierS } from './pureLianjinBandolier';
import { applyHarmonyAugment, resolveHarmonyUpgrades } from '../../../util/harmonyAugment';
import { RecipeHarmonyType } from '../../../types';

interface MaxField {
  value?: number;
  upgradeKey?: string;
}

// Regression for issue #7838: the Pure Lianjin Bandolier S screen showed
// Power capped at 300% (3 * 100 from the static `powerMax: 3`) and Protection /
// Barrier Effectiveness capped at 50% / 30% with no harmony upgrades influencing
// any of them. The bug had two halves:
//   1) The buff's `power.max`, `barrierMitigation.max` and `protection.max`
//      objects had no `upgradeKey`, so even a harmony mapping that pointed at
//      them could never find a target.
//   2) `upgradeHarmonies` declared only three entries (alchemical / forge /
//      enhancingEcho on the item's root stats) and was missing any mapping
//      that targets the buff's power cap, barrier effectiveness (cap and
//      per-toxicity), or protection (cap and per-toxicity).
// The fix adds the upgradeKey tags on the buff's max fields and adds the
// missing harmony mappings so all three caps (and barrier/protection per
// toxicity) are bumpable.

describe('Pure Lianjin Bandolier S harmonies scale the buff caps (#7838)', () => {
  const baseItem = pureLianjinBandolierS;
  const buff = baseItem.buffs![0].buff;

  const powerMax = (buff.stats?.power as { max?: MaxField } | undefined)?.max;
  test('applying a quality 5 harmony that targets the power cap moves it above 3', () => {
    // Find the harmony that targets powerMax and apply it at a quality that
    // reaches its threshold. Whichever harmony that turns out to be, the cap
    // on `power.max.value` must end up above the static base 3 (i.e. above
    // 300% in the player-facing tooltip). This is the bug report's case.
    const harmonies = Object.keys(baseItem.upgradeHarmonies ?? {}) as RecipeHarmonyType[];
    const capHarmony = harmonies.find((h) =>
      baseItem.upgradeHarmonies?.[h]?.upgradeKey === powerMax?.upgradeKey,
    );
    expect(capHarmony).toBeDefined();

    const upgrades = resolveHarmonyUpgrades(baseItem, capHarmony!);
    const threshold = Math.max(...upgrades.map((u) => u.threshold));
    const quality = threshold; // minimum quality to fire once.

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: capHarmony!, quality };
    applyHarmonyAugment(augmented);

    const augmentedCap = (augmented.buffs![0].buff.stats?.power as { max?: MaxField } | undefined)
      ?.max?.value;
    expect(augmentedCap).toBeDefined();
    expect(augmentedCap!).toBeGreaterThan(3);
  });
});
