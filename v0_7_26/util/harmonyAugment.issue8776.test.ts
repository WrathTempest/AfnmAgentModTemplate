import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { dualInfuserDevicesPlus } from '../data/items/device/dualInfuser';
import {
  applyHarmonyAugment,
  harmonyGrantsEffect,
  shouldStampCraftedHarmony,
} from './harmonyAugment';

/**
 * Issue #8776: crafting a Harmonious Fountain+ with Sublime craft using
 * Inscribed Patterns produced an item that showed 3 gold stars and an
 * "Inscribed Patterns Harmony. Quality Tier +3" label, but the displayed
 * stats were identical to an instant-crafted perfect item with no stars.
 * The stars were decoration only.
 *
 * Root cause: the manual sublime branch in CraftingScreen stamped the
 * player's chosen harmony as the augment's `type` even when no harmony
 * grants the III recipe's perfect item any effect. dualInfuserDeviceIIIRecipe
 * has no sublimeItem of its own, so the sublime branch falls back to the
 * perfectItem (a device with no `upgradeHarmonies`); the harmony picker
 * even tells the player "For this recipe it produces the same result
 * regardless of which harmony you choose." Yet the manual path still
 * stamped `type: <chosen>` onto the result.
 *
 * Fix: `shouldStampCraftedHarmony` checks whether the chosen harmony would
 * grant the item any effect. When nothing does, the crafting paths stamp no
 * augment at all, so the quality stars the manual path used to draw no
 * longer sit as decoration on an item whose stats match an instant-craft.
 */

describe('issue #8776', () => {
  it('no harmony grants the III perfect item any effect (drives the bug)', () => {
    const perfect = dualInfuserDevicesPlus.qiCondensation;
    expect(harmonyGrantsEffect(perfect, 'inscription')).toBe(false);
    expect(harmonyGrantsEffect(perfect, 'forge')).toBe(false);
    expect(harmonyGrantsEffect(perfect, 'formless')).toBe(false);
  });

  it('applyHarmonyAugment is a no-op on a perfect item with a no-effect harmony stamped (the bug)', () => {
    // This is the pre-fix behaviour: stamping `{type: 'inscription', quality: 3}`
    // onto the III perfect item produced display-only stars because the
    // apply walk for a no-effect harmony changes nothing. Reproducing it here
    // pins down the asymmetry the manual sublime branch created.
    const unstamped = cloneDeep(dualInfuserDevicesPlus.qiCondensation);
    applyHarmonyAugment(unstamped);

    const stamped = cloneDeep(dualInfuserDevicesPlus.qiCondensation);
    stamped.harmonyAugment = { type: 'inscription', quality: 3 };
    applyHarmonyAugment(stamped);

    expect(stamped.deviceEffects).toEqual(unstamped.deviceEffects);
    expect(stamped.harmonyAugment).toBeDefined();
  });

  it('shouldStampCraftedHarmony says false for the III perfect item (the fix)', () => {
    // The fix lives here: the manual sublime branch now gates the stamp on
    // this predicate, so the bug above (a stamped, no-effect harmonyAugment)
    // can no longer be produced by crafting.
    const perfect = dualInfuserDevicesPlus.qiCondensation;
    expect(shouldStampCraftedHarmony(perfect, 'inscription')).toBe(false);
    expect(shouldStampCraftedHarmony(perfect, 'forge')).toBe(false);
    expect(shouldStampCraftedHarmony(perfect, 'formless')).toBe(false);
  });
});
