/**
 * Tests for equipmentUpgradeUtils (src/screens/reforge/equipmentUpgradeUtils.ts)
 *
 * Regression coverage for the bug reported in issue #7979: reforging an item
 * with no harmony (e.g. the player's starting "Refined Talisman") consumed a
 * hidden potential point but produced an item with no stats change and no
 * harmony, so the operation strictly worsened the item.
 *
 * The reproducing test below builds the "Refined Talisman" (a talisman with
 * upgradeHarmonies defined but no harmonyAugment) and reforges it. Before the
 * fix, the result still lacks a harmony and the trade-off is "lose a potential
 * star for nothing". After the fix, the reforge must give the item a harmony
 * so the harmony upgrades actually apply.
 */

import { describe, expect, it } from 'vitest';
import {
  applyReharmonizeCompleteHooks,
  buildReforgeResultItem,
  buildRetargetResultItem,
  buildUpgradeResultItem,
} from './equipmentUpgradeUtils';
import { getFullItem } from '../../util/getFullItem';
import { refinedTalisman } from '../../data/items/talisman/rustedTalisman';
import type { RecipeHarmonyType } from '../../types/crafting';
import type { Item } from '../../types/item';
import { modHooksRegistry } from '../../mod/modHooks';

describe('applyReharmonizeCompleteHooks', () => {
  it('passes the reharmonising result through registered completion hooks', () => {
    const base = getFullItem({ name: refinedTalisman.name, stacks: 1 });
    const result = getFullItem({
      name: refinedTalisman.name,
      harmonyAugment: { type: 'inscription', quality: 2 },
      stacks: 1,
    });
    const costs: Item[] = [];
    const flags = { test_flag: 1 };
    const seen: Array<[Item, Item[], Item, Record<string, number>]> = [];
    const unregister = modHooksRegistry.registerOnCompleteEquipmentReharmonize(
      (baseItem, costItems, resultItem, gameFlags) => {
        seen.push([baseItem, costItems, resultItem, gameFlags]);
        return { resultItem: { ...resultItem, hiddenPotential: 7 } };
      },
    );

    try {
      const finalItem = applyReharmonizeCompleteHooks(base, costs, result, flags);

      expect(seen).toEqual([[base, costs, result, flags]]);
      expect(finalItem.hiddenPotential).toBe(7);
    } finally {
      unregister();
    }
  });
});

describe('buildReforgeResultItem', () => {
  it('reforges a no-harmony item to add a harmony so the potential star is not wasted', () => {
    // The starting "Refined Talisman" has upgradeHarmonies defined (forge and
    // alchemical) but no harmonyAugment. The player is allowed to reforge it,
    // so the result must gain a harmony so the trade (1 hidden potential
    // point) actually pays out in stats.
    const base = getFullItem({
      name: refinedTalisman.name,
      harmonyAugment: undefined,
      hiddenPotential: 3,
      stacks: 1,
    });

    expect(base.harmonyAugment).toBeUndefined();
    expect(base.upgradeHarmonies).toBeDefined();

    const result = buildReforgeResultItem(base);

    // The reforge must give the item a harmony so the upgrades defined in
    // upgradeHarmonies actually apply. Otherwise the operation just eats a
    // potential star for no benefit.
    expect(result.harmonyAugment).toBeDefined();
    expect(result.harmonyAugment?.quality).toBe(1);

    // The hidden potential dropped by 1 as advertised.
    expect(result.hiddenPotential).toBe(2);

    // The chosen harmony must be one of the ones the item's upgradeHarmonies
    // map actually supports, otherwise the upgrades would still be a no-op.
    const supportedHarmonies = Object.keys(base.upgradeHarmonies ?? {});
    expect(supportedHarmonies).toContain(result.harmonyAugment?.type);
  });
});

describe('buildUpgradeResultItem', () => {
  it('preserves the harmony at quality 1 instead of dropping it to 0 (issue #8201)', () => {
    // Issue #8201: upgrading an item whose harmony is at quality 1 halved the
    // quality via Math.floor(1 / 2) = 0, which caused the harmony augment to be
    // stripped and re-rolled elsewhere, so the player saw their "barrier"
    // augment replaced by a fresh "crit" (random) augment. The upgrade must
    // round up when halving so quality 1 stays at quality 1, keeping the chosen
    // harmony intact.
    const base = getFullItem({
      name: refinedTalisman.name,
      harmonyAugment: { type: 'alchemical' as RecipeHarmonyType, quality: 1 },
      hiddenPotential: 1,
      stacks: 1,
    });

    const result = buildUpgradeResultItem(base);

    expect(result).not.toBeNull();
    expect(result!.harmonyAugment).toBeDefined();
    expect(result!.harmonyAugment?.type).toBe('alchemical');
    expect(result!.harmonyAugment?.quality).toBe(1);
  });
});

describe('buildRetargetResultItem', () => {
  it('preserves the harmony at quality 1 instead of dropping it to 0 (issue #8201)', () => {
    // Same root cause as the upgrade bug above: retarget uses the same
    // Math.floor(originalQuality / 2) step, so retargeting at quality 1 also
    // produced a quality-0 harmony that downstream code stripped and re-rolled.
    // Retarget must also round up so quality 1 stays at quality 1.
    const base = getFullItem({
      name: refinedTalisman.name,
      harmonyAugment: { type: 'alchemical' as RecipeHarmonyType, quality: 1 },
      hiddenPotential: 1,
      stacks: 1,
    });

    const result = buildRetargetResultItem(base, 'inscription');

    expect(result).not.toBeNull();
    expect(result!.harmonyAugment).toBeDefined();
    expect(result!.harmonyAugment?.type).toBe('inscription');
    expect(result!.harmonyAugment?.quality).toBe(1);
  });
});
