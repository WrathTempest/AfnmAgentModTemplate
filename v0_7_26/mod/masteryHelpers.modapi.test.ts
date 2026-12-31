/**
 * Regression tests for issue #8649: mods that define their own techniques or
 * crafting techniques need the same mastery builders the basegame data uses
 * (`createStacksUpgradeMap`, `createPowerUpgradeMap`, and the rest of that
 * family) to populate `upgradeMasteries`.
 *
 * Before the fix those helpers lived only in `src/data/techniques/mastery/` and
 * `src/data/crafting/mastery/` and were never re-exported on `ModAPI.utils`, so
 * `window.modAPI.utils.createStacksUpgradeMap(...)` failed to type-check with
 * "Property 'createStacksUpgradeMap' does not exist".
 *
 * These tests pin the contract:
 *   1. `ModAPI['utils']` declares each helper with a callable signature matching
 *      the real implementation (compile-time assertions).
 *   2. The helpers still produce the mastery shapes mods depend on (runtime
 *      assertions on the returned rarity maps).
 */
import { describe, expect, it } from 'vitest';

import {
  createPowerUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapStepped,
} from '../data/techniques/mastery/createUpgradeMap';
import {
  createStacksUpgradeMap as createCraftingStacksUpgradeMap,
  createStabilityUpgradeMap as createCraftingStabilityUpgradeMap,
} from '../data/crafting/mastery/createUpgradeMap';
import { createSingleTierMastery } from '../data/techniques/mastery/createSingleTierMastery';
import { createFullKindMap } from '../data/techniques/mastery/createFullKindMap';
import type { ModAPI } from '../types/mod';

describe('modapi exposes the mastery helpers (issue #8649)', () => {
  it('declares the combat technique upgrade-map builders on ModAPI.utils', () => {
    // Each assignment is the contract: if a helper is missing from
    // `ModAPI['utils']`, or is declared with a signature that does not accept
    // the real implementation, the assignment fails to type-check (caught by
    // `npm run lint`). Calling through the ModAPI-typed reference then proves
    // the declared signature is actually usable, not just present.
    const exposedStacks: ModAPI['utils']['createStacksUpgradeMap'] = createStacksUpgradeMap;
    const exposedPower: ModAPI['utils']['createPowerUpgradeMap'] = createPowerUpgradeMap;
    const exposedStepped: ModAPI['utils']['createUpgradeMapStepped'] = createUpgradeMapStepped;
    const exposedSingleTier: ModAPI['utils']['createSingleTierMastery'] = createSingleTierMastery;
    const exposedKindMap: ModAPI['utils']['createFullKindMap'] = createFullKindMap;

    expect(exposedStacks('stacks', 'empowered', 'Clouds', 3).rarity).toBe('empowered');
    expect(exposedPower('power', 'empowered').rarity).toBe('empowered');
    expect(exposedStepped('stacks', 'empowered', '<num>{change}</num>', 5).rarity).toBe(
      'empowered',
    );

    const singleTier = exposedSingleTier({ kind: 'critchance', percentage: 5 });
    expect(singleTier.rarity).toBe('transcendent');
    expect(singleTier.mundane).toBeUndefined();

    // The kind map hands the same pool to every technique effect kind.
    const pool = { boost: exposedPower('power', 'empowered') };
    const kindMap = exposedKindMap(pool);
    expect(kindMap.damage).toBe(pool);
    expect(kindMap.buffSelf).toBe(pool);
  });

  it('declares the crafting technique upgrade-map builders on ModAPI.utils', () => {
    // The crafting builders return `CraftingTechniqueMasteryRarityMap`, so they
    // are exposed under `createCrafting*` names to avoid colliding with the
    // combat builders above. Calling through the ModAPI-typed reference proves
    // the crafting names really map to the crafting implementations.
    const exposedStacks: ModAPI['utils']['createCraftingStacksUpgradeMap'] =
      createCraftingStacksUpgradeMap;
    const exposedStability: ModAPI['utils']['createCraftingStabilityUpgradeMap'] =
      createCraftingStabilityUpgradeMap;

    expect(exposedStacks('stacks', 'resplendent', 'Gentle Stabilize', 2).rarity).toBe(
      'resplendent',
    );

    const stability = exposedStability('stability', 'empowered');
    expect(stability.empowered).toEqual({
      kind: 'upgrade',
      upgradeKey: 'stability',
      change: 0.15,
      tooltip: 'Increase stability gained by <num>15%</num>.',
      shouldMultiply: true,
    });
  });

  it('builds the stepped stacks mastery a modded technique would use', () => {
    // Mirrors the use site in the issue: `createStacksUpgradeMap('stacks', 'empowered', clouds.name, 3)`.
    const map = createStacksUpgradeMap('stacks', 'empowered', 'Clouds', 3);

    expect(map.rarity).toBe('empowered');
    // maxChange 3 steps by ceil(3 / 5) = 1, so mundane/qitouched fall to <= 0
    // and are dropped from the rollable pool.
    expect(map.mundane).toBeUndefined();
    expect(map.qitouched).toBeUndefined();
    expect(map.empowered).toEqual({
      kind: 'upgrade',
      upgradeKey: 'stacks',
      change: 1,
      tooltip: 'Increase the <name>Clouds</name> stacks gained by <num>1</num>.',
      shouldMultiply: false,
    });
    expect(map.incandescent?.kind === 'upgrade' ? map.incandescent.change : undefined).toBe(3);
    expect(map.transcendent?.kind === 'upgrade' ? map.transcendent.change : undefined).toBe(4);
  });

  it('builds the multiplicative power mastery a modded technique would use', () => {
    const map = createPowerUpgradeMap('power', 'empowered');

    expect(map.rarity).toBe('empowered');
    expect(map.empowered).toEqual({
      kind: 'upgrade',
      upgradeKey: 'power',
      change: 0.15,
      tooltip: 'Increase technique base power by <num>15%</num>.',
      shouldMultiply: true,
    });
    expect(map.transcendent?.kind === 'upgrade' ? map.transcendent.change : undefined).toBe(0.3);
  });

  it('builds the crafting stacks mastery a modded crafting technique would use', () => {
    const map = createCraftingStacksUpgradeMap('stacks', 'resplendent', 'Gentle Stabilize', 2);

    expect(map.rarity).toBe('resplendent');
    expect(map.incandescent).toEqual({
      kind: 'upgrade',
      upgradeKey: 'stacks',
      change: 2,
      tooltip: 'Increase the <name>Gentle Stabilize</name> stacks gained by <num>2</num>.',
      shouldMultiply: false,
    });
  });

  it('steps by maxChange / 5 rounded away from zero, as the JSDoc documents', () => {
    // maxChange 5 divides evenly, so every tier survives: 1/2/3/4/5 with 6 at transcendent.
    const even = createUpgradeMapStepped('stacks', 'empowered', '<num>{change}</num>', 5);
    const changeAt = (mastery: (typeof even)['mundane']): number | undefined =>
      mastery?.kind === 'upgrade' ? mastery.change : undefined;

    expect(changeAt(even.mundane)).toBe(1);
    expect(changeAt(even.qitouched)).toBe(2);
    expect(changeAt(even.empowered)).toBe(3);
    expect(changeAt(even.resplendent)).toBe(4);
    expect(changeAt(even.incandescent)).toBe(5);
    expect(changeAt(even.transcendent)).toBe(6);

    // maxChange 1 rounds the step up to the whole value, collapsing the map to
    // the top two tiers. Mods sizing a small mastery need to expect this.
    const small = createUpgradeMapStepped('stacks', 'transcendent', '<num>{change}</num>', 1);
    expect(small.mundane).toBeUndefined();
    expect(small.qitouched).toBeUndefined();
    expect(small.empowered).toBeUndefined();
    expect(small.resplendent).toBeUndefined();
    expect(changeAt(small.incandescent)).toBe(1);
    expect(changeAt(small.transcendent)).toBe(2);
  });

  it('does not use the rarity argument to gate which tiers can roll', () => {
    // `rarity` is a pool weight (masteryUtils.rollMasteryTier), not a minimum.
    // Passing 'empowered' must NOT strip the mundane/qitouched tiers.
    const map = createPowerUpgradeMap('power', 'empowered');

    expect(map.rarity).toBe('empowered');
    expect(map.mundane).toBeDefined();
    expect(map.qitouched).toBeDefined();
  });
});
