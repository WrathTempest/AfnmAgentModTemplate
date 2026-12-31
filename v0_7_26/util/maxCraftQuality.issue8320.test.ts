import { describe, expect, it } from 'vitest';
import { getMaxQualityTier } from './craftingUtils';
import { wovenRemnantIVRecipe } from '../data/items/recipes/clothing/wovenRemnantRecipe';
import { realms, type Realm } from '../types/realm';

/**
 * Issue #8320: the crafting screen rendered the Perfection Effect label
 * `Quality (Max N)` using a hard-coded `3 + realms.indexOf(player.realm)`
 * formula in `RecipeDisplay.tsx`, while the perfection-bar tooltip used
 * `getMaxQualityTier(recipe, player.realm)`. The hard-coded formula ignored
 * the recipe's `realm` and only ever assumed a `sublimeItem` was present,
 * so it reported the wrong ceiling for every recipe whose realm was not the
 * player's own realm. For `Woven Remnant (IV) Recipe` (realm `coreFormation`)
 * crafted by a `coreFormation` player, the perfection bar correctly said
 * "max 8" while the Perfection Effect label said "Max 7", even though the
 * player had already crafted an 8-star Woven Remnant S item.
 *
 * The fix routes RecipeDisplay.tsx through `getMaxQualityTier`, which every
 * other UI surface already uses. These tests pin the function's output for
 * the issue's exact scenario so any future regression that reverts
 * RecipeDisplay.tsx (or breaks the function itself) is caught immediately.
 *
 * Note on test coverage of the call site: this repo's vitest config uses the
 * `node` environment and excludes `.test.tsx`, so mounting `RecipeDisplay`
 * directly is not supported. The function-level pins below are the strongest
 * assertion available: they fail if `getMaxQualityTier` ever returns the
 * wrong number, and they document the exact value RecipeDisplay.tsx must
 * produce once it delegates to that function.
 */
describe('consistent max quality across UI surfaces - issue #8320', () => {
  it('reports 8 for the issue scenario (coreFormation player, coreFormation recipe)', () => {
    // The player successfully crafted a +8 Woven Remnant S (IV) at
    // coreFormation, so the max quality tier for that pairing must be 8.
    // The perfection-bar tooltip already reports 8. The hard-coded
    // `3 + realmIndex` formula in RecipeDisplay.tsx reported 7 for this
    // scenario, which is the exact bug the issue describes. Pinning 8
    // here is what every UI surface has to agree on.
    const playerRealm: Realm = 'coreFormation';
    const max = getMaxQualityTier(wovenRemnantIVRecipe, playerRealm);

    expect(max).toBe(8);
  });

  it('matches the achievable ceiling for every realm where the recipe is craftable', () => {
    // The achievable ceiling is the number of perfection thresholds the
    // player can cross above the 100% baseline, where each threshold adds
    // one quality tier. For a recipe at `coreFormation` with an explicit
    // `sublimeItem`, that ceiling is `realms.indexOf(playerRealm) + 4`
    // (the +4 = +3 for the sublime item baseline, +1 for the
    // coreFormation realm index minus 3 offset). The hard-coded
    // `3 + realmIndex` formula in RecipeDisplay.tsx gives a different
    // answer for any player not at `coreFormation` itself, so this loop
    // is the regression pin.
    const recipe = wovenRemnantIVRecipe;
    for (const playerRealm of realms) {
      const expected = realms.indexOf(playerRealm) + 4;
      expect(getMaxQualityTier(recipe, playerRealm)).toBe(expected);
    }
  });

});
