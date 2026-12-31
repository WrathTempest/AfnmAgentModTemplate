/**
 * Regression test for the Meteor buff's mass scaling.
 *
 * Issue #6362: a Meteor with >100,000 mass dealt no mass bonus. The displayed
 * combat log showed `... x (1 + state.mass x 0.1) = <base>` with the multiplier
 * collapsed to 1. Root cause: the meteor's `onRoundEffects` damage equation
 * referenced `state.mass`, but `createBuffVariables` spreads `internalState` as
 * flat keys onto the variables dict, so eqns must use the bare key. Other
 * equations in the same buff already use the bare `mass`.
 *
 * Each scenario below sets the Meteor buff's `internalState.mass` to a known
 * value and runs the damage scaling through `evaluateScaling`, exactly as
 * `executeBuff` does in production (see `logScalingBreakdown` /
 * `evaluateScaling` flow in `src/combat/effects/executeBuff.ts`).
 */

import { describe, it, expect } from 'vitest';
import { meteor } from '../../data/techniques/celestial/celestial';
import { evaluateScaling } from '../../util/evaluateScaling';
import { getBuffTooltipString } from '../../util/getBuffTooltipString';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import type { Buff } from '../../types';
import type { BuffEffect } from '../../types/buff';

const findMeteorDamageEffect = (): BuffEffect & { kind: 'damage' } => {
  const effect = (meteor.onRoundEffects ?? []).find(
    (e): e is BuffEffect & { kind: 'damage' } =>
      e.kind === 'damage' &&
      e.condition?.kind === 'condition' &&
      e.condition.condition === 'stacks >= 3',
  );
  if (!effect) throw new Error('Meteor damage onRoundEffect not found');
  return effect;
};

/**
 * Build the same variables map `createBuffVariables` would build for a meteor
 * instance at the moment its damage onRoundEffect fires: `stacks`, the
 * meteor's stored values, and `internalState` flattened on top.
 */
const meteorVariables = (mass: number, stacks = 3, power = 1000): Record<string, number> => {
  const inst: Buff = {
    ...meteor,
    stacks,
    internalState: { mass, absorbedSun: 0, absorbedMoon: 0 },
  };
  return {
    stacks,
    power,
    ...(inst.storedValues ?? {}),
    ...(inst.internalState ?? {}),
  };
};

describe('Meteor buff mass scaling', () => {
  it('shows the earned delay bonus below mass only on a delayed Meteor', () => {
    expect(getBuffTooltipString(meteor).tooltip).not.toContain('Refusal to Fall');
    const { tooltip } = getBuffTooltipString({
      ...meteor,
      internalState: { mass: 20, refusalDamageBonus: 100, absorbedMoon: 0, absorbedSun: 0 },
    });
    const text = tooltip.replaceAll(/<\/?span\b[^>]*>/g, '');
    expect(text).toMatch(/Mass: 20\.?\s*<br \/>Damage from Refusal to Fall: \+100%/);
  });

  it('adds 50% of the mass-scaled impact per Refusal to Fall delay', () => {
    const update = meteor.triggeredBuffEffects
      ?.find((trigger) => trigger.trigger === 'meteorDelay')
      ?.effects.find((effect) => effect.kind === 'setState');
    if (update?.kind !== 'setState') throw new Error('Missing Meteor delay state update');
    const vars = { ...meteorVariables(20), refusalDamageBonus: 0 };
    const slots = getTechniqueSlots('lifeFlourishing');
    const impact = findMeteorDamageEffect().amount;
    const normalDamage = evaluateScaling(impact, vars, slots);
    for (let delays = 1; delays <= 20; delays++) {
      const bonus = evaluateScaling(update.value, vars, slots);
      Object.assign(vars, { [update.key]: bonus });
      expect(evaluateScaling(impact, vars, slots)).toBe(normalDamage * (1 + delays * 0.5));
    }
  });

  it('scales damage by (1 + 0.1 x mass) once mass is present in internalState', () => {
    const effect = findMeteorDamageEffect();
    const vars = meteorVariables(100, 3);
    const slots = getTechniqueSlots('lifeFlourishing');

    // Pre-fix: `state.mass` resolves to 0 (no `state` key on vars), so the eqn
    // collapses to 1 and damage == 3 * power.
    // Post-fix: eqn reads bare `mass`, so damage == 3 * power * (1 + 10) = 11x.
    const damage = evaluateScaling(effect.amount, vars, slots);

    expect(damage).toBe(3 * 1000 * (1 + 0.1 * 100));
  });

  it('caps at base damage when mass is zero (no mass stacks built up yet)', () => {
    const effect = findMeteorDamageEffect();
    const vars = meteorVariables(0, 3);
    const slots = getTechniqueSlots('lifeFlourishing');

    const damage = evaluateScaling(effect.amount, vars, slots);

    expect(damage).toBe(3 * 1000);
  });

  it('matches the reported 100,000-mass case (was dealing only base damage)', () => {
    // From the issue screenshot: 3 x power 31,778,654 = 95,335,962 base, but
    // the mass multiplier contributed nothing. The fixed damage must equal
    // base x (1 + 0.1 x 100_000) = base x 10_001.
    const effect = findMeteorDamageEffect();
    const vars = meteorVariables(100_000, 3, 31_778_654);
    const slots = getTechniqueSlots('lifeFlourishing');

    const damage = evaluateScaling(effect.amount, vars, slots);

    const base = 3 * 31_778_654;
    expect(damage).toBe(Math.floor(base * (1 + 0.1 * 100_000)));
    // Guard against the bug regressing silently: the multiplier must NOT be 1.
    expect(damage).toBeGreaterThan(base * 1000);
  });
});
