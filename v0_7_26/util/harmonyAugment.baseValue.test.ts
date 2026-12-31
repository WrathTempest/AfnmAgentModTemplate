import { describe, it, expect } from 'vitest';
import { applyHarmonyAugment } from './harmonyAugment';
import { remnantWillCauldronSIV } from '../data/items/cauldron/firmamentsAssaultCauldron';
import { cloneDeep } from 'lodash';
import { CraftingBuff, CraftingBuffEffect } from '../types/craftingBuff';
import { Scaling } from '../types/stat';

// Reproduction for issue #7917: the "Outer World's Invasion" buff's effects
// (stability, pool, changeToxicity) each carry an upgradeKey whose value gets
// mutated by applyHarmonyAugment when the cauldron's resonance/alchemical/forge
// harmony is active. The tooltip needs to read the original authored value so
// it can show the upgrade bonus in X (+Y) format, so applyHarmonyAugment must
// snapshot it into baseValue before mutating.

// Narrow the effect union to the amount-bearing variants we need to assert on.
const hasAmount = (
  effect: CraftingBuffEffect,
): effect is CraftingBuffEffect & { amount: Scaling } =>
  effect.kind === 'stability' ||
  effect.kind === 'maxStability' ||
  effect.kind === 'pool' ||
  effect.kind === 'completion' ||
  effect.kind === 'perfection' ||
  effect.kind === 'changeToxicity';

describe('harmonyAugment baseValue snapshot (#7917)', () => {
  it('snapshots the original effect value into baseValue before the upgrade mutates it', () => {
    const cauldron = cloneDeep(remnantWillCauldronSIV);
    const firmness = cauldron.buffs?.[0].buff as CraftingBuff;
    const [stability, pool, changeToxicity] = firmness.effects;

    if (!hasAmount(stability) || !hasAmount(pool) || !hasAmount(changeToxicity)) {
      throw new Error('Test fixture expected three amount-bearing effects');
    }

    // Before applying the augment, baseValue is undefined (it isn't authored).
    expect(stability.amount.baseValue).toBeUndefined();
    expect(pool.amount.baseValue).toBeUndefined();
    expect(changeToxicity.amount.baseValue).toBeUndefined();

    // Apply the spiritual-resonance harmony at a quality that triggers the
    // recTox upgrade (threshold 13 to mult 1 to value doubled).
    cauldron.harmonyAugment = { type: 'resonance', quality: 13 };
    applyHarmonyAugment(cauldron);

    // After applying, the toxic effect's value should have been doubled AND
    // baseValue should preserve the original 10 so the tooltip can show
    // "Cleanse 20 (+10) Toxicity".
    expect(changeToxicity.amount.value).toBe(20);
    expect(changeToxicity.amount.baseValue).toBe(10);

    // The other effects share the same upgradeKey shape but the cauldron's
    // active harmony is resonance so only the recTox upgrade applies.
    // stability/pool keep their authored values untouched along with no
    // baseValue snapshot.
    expect(stability.amount.value).toBe(-2);
    expect(stability.amount.baseValue).toBeUndefined();
    expect(pool.amount.value).toBe(5);
    expect(pool.amount.baseValue).toBeUndefined();
  });

  it('only sets baseValue the first time the upgrade mutates a value', () => {
    // Two passes at increasing qualities should not overwrite baseValue with
    // the post-first-upgrade value. Applying twice would otherwise bake a
    // partial augmentation into the snapshot.
    const cauldron = cloneDeep(remnantWillCauldronSIV);
    const firmness = cauldron.buffs?.[0].buff as CraftingBuff;
    const changeToxicity = firmness.effects[2];
    if (!hasAmount(changeToxicity)) {
      throw new Error('Test fixture expected the third effect to carry an amount');
    }

    cauldron.harmonyAugment = { type: 'resonance', quality: 13 };
    applyHarmonyAugment(cauldron);
    const firstBase = changeToxicity.amount.baseValue;
    const firstValue = changeToxicity.amount.value;

    // Push quality to 26 so the upgrade applies twice (mult 2 to x4).
    cauldron.harmonyAugment = { type: 'resonance', quality: 26 };
    applyHarmonyAugment(cauldron);

    expect(changeToxicity.amount.baseValue).toBe(firstBase);
    expect(changeToxicity.amount.value).toBeGreaterThan(firstValue);
  });
});
