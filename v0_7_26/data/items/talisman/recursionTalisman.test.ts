import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { evaluateCondition } from '../../../util/evaluateCondition';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { flag } from '../../../util/flag';
import { formationPartFlag } from '../combatConsumables/formationParts/formationFlag';
import { recursionTalisman, recursionTalismanPlus, recursionTalismanS } from './recursionTalisman';
import { TalismanItem } from '../../../types';
import { TechniqueCondition } from '../../../types/buff';
import { RecipeHarmonyType } from '../../../types/crafting';

/** The condition guarding the end-of-round negate: the Formation Part gate. */
const gate = (item: TalismanItem): TechniqueCondition => {
  const negate = (item.buffs?.[0]?.buff.onRoundEffects ?? []).find((e) => e.kind === 'negate');
  if (!negate?.condition) throw new Error('no gate on the recursion buff');
  return negate.condition;
};

/** The Formation Part limit the gate allows before the buff falls off. */
const limit = (item: TalismanItem): number | undefined => {
  const condition = gate(item);
  return condition.kind === 'condition' ? condition.count : undefined;
};

/** Extra activations each Formation trigger grants. */
const procs = (item: TalismanItem): number | undefined =>
  item.buffs?.[0]?.buff.triggeredBuffEffects?.[0]?.effects.find((e) => e.kind === 'trigger')?.amount
    .value;

/** True when the buff would be removed at the end of a round in which the
 *  wielder holds `parts` Formation Parts. */
const negates = (item: TalismanItem, parts: number): boolean =>
  evaluateCondition(gate(item), { [flag(formationPartFlag)]: parts }, 1);

const augment = (item: TalismanItem, type: RecipeHarmonyType, quality: number): TalismanItem => {
  const built = cloneDeep(item);
  built.harmonyAugment = { type, quality };
  applyHarmonyAugment(built);
  return built;
};

describe('Recursion Talisman Formation Part gate', () => {
  // The gate used to read `Formation Part > 1`, which mathjs parses as the
  // implicit product of two unknown symbols (0 * 0), so it was never true and
  // the buff never fell off however many parts were on the field.
  it('removes the buff once the wielder holds more parts than the limit', () => {
    for (const item of [recursionTalisman, recursionTalismanPlus, recursionTalismanS]) {
      expect(negates(item, 1)).toBe(false);
      expect(negates(item, 2)).toBe(true);
    }
  });

});

describe('Recursion Talisman S harmonies', () => {
  // A lifeFlourishing recipe tops out at quality 6 + realms.indexOf(playerRealm),
  // so 12 for a crafter of the item's own realm and 15 at soulAscension. Both
  // upgrades sit at 13: reachable only by crafting well above the item's realm,
  // and never twice.
  it('lifts the Formation Part limit by one at 13 stars of Enhancing Echo', () => {
    expect(limit(augment(recursionTalismanS, 'enhancingEcho', 12))).toBe(1);
    expect(limit(augment(recursionTalismanS, 'enhancingEcho', 13))).toBe(2);
    expect(limit(augment(recursionTalismanS, 'enhancingEcho', 15))).toBe(2);
  });

  it('keeps the raised limit in force when the gate is evaluated', () => {
    const echoed = augment(recursionTalismanS, 'enhancingEcho', 13);
    expect(negates(echoed, 2)).toBe(false);
    expect(negates(echoed, 3)).toBe(true);
  });

  it('triples the activations at 13 stars of Alchemical Arts', () => {
    // The base one extra activation is a doubling, so two is a tripling.
    expect(procs(augment(recursionTalismanS, 'alchemical', 12))).toBe(1);
    expect(procs(augment(recursionTalismanS, 'alchemical', 13))).toBe(2);
  });

  it('leaves the other tier untouched by either harmony', () => {
    for (const harmony of ['alchemical', 'enhancingEcho'] as RecipeHarmonyType[]) {
      const built = augment(recursionTalisman, harmony, 13);
      expect(limit(built)).toBe(1);
      expect(procs(built)).toBe(1);
    }
  });

  it('states the raised limit in the buff tooltip', () => {
    const tooltipFor = (item: TalismanItem): string =>
      getBuffTooltipString(item.buffs![0].buff).tooltip;

    const statedLimit = (item: TalismanItem): string | undefined =>
      /more than <span class="tooltip-num">(\d+)<\/span>/.exec(tooltipFor(item))?.[1];

    expect(statedLimit(recursionTalismanS)).toBe('1');
    expect(statedLimit(augment(recursionTalismanS, 'enhancingEcho', 13))).toBe('2');
    // Nothing is left for the reader to resolve.
    expect(tooltipFor(recursionTalismanS)).not.toContain('{');
  });

  it('moves only the field its own harmony claims', () => {
    for (const harmony of ['forge', 'inscription', 'resonance'] as RecipeHarmonyType[]) {
      const built = augment(recursionTalismanS, harmony, 13);
      expect(limit(built)).toBe(1);
      expect(procs(built)).toBe(1);
    }
  });
});
