import { describe, expect, it } from 'vitest';
import { formationIconCount } from './formationIconCount';
import { Buff, FormationCombatImage } from '../../types/buff';

const icon = 'fake.png';

const makeBuff = (overrides: {
  combatImage?: FormationCombatImage;
  stacks: number;
}): Buff => {
  const baseCombatImage: FormationCombatImage = {
    position: 'formation',
    image: icon,
    showSingleInstance: true,
  };
  const { stacks, combatImage = baseCombatImage } = overrides;
  return {
    name: 'Meteor',
    icon,
    canStack: true,
    stats: undefined,
    stacks,
    combatImage,
  } as Buff;
};

// Regression for issue #6661: a spent single-instance Meteor (or any
// showSingleInstance formation buff) was still rendering an orbiting icon even
// after the buff's stacks dropped to 0, because the bound the per-buff loop
// used (`showSingleInstance ? 1 : stacks`) ignored the stacks === 0 case while
// the other places that count icons (`useRecentBuffs`'s `stacks > 0` filter)
// correctly hid it. The buff bar showed the real state, but the orbiting VFX
// disagreed, so the meteor appeared to linger after it had already fallen.
describe('formationIconCount', () => {
  it('returns 0 for a 0-stack showSingleInstance buff', () => {
    const buff = makeBuff({ stacks: 0 });
    expect(formationIconCount(buff)).toBe(0);
  });

  it('returns 1 for a positive-stack showSingleInstance buff', () => {
    const buff = makeBuff({ stacks: 3 });
    expect(formationIconCount(buff)).toBe(1);
  });

  it('returns 0 for an undefined-stack showSingleInstance buff', () => {
    const buff = makeBuff({ stacks: 0 });
    // Defensive: even if a buff definition somehow leaves stacks undefined, the
    // count must not silently default to 1 and leave an extra icon in the DOM.
    (buff as { stacks: number | undefined }).stacks = undefined;
    expect(formationIconCount(buff)).toBe(0);
  });

  it('returns the stack count for a stacked (non-single-instance) formation buff', () => {
    const buff = makeBuff({
      stacks: 3,
      combatImage: { position: 'formation', image: icon },
    });
    expect(formationIconCount(buff)).toBe(3);
  });

  it('clamps a negative stack count to 0 for a stacked formation buff', () => {
    const buff = makeBuff({
      stacks: -2,
      combatImage: { position: 'formation', image: icon },
    });
    expect(formationIconCount(buff)).toBe(0);
  });

  it('returns 0 for a buff with no combatImage', () => {
    const buff = makeBuff({ stacks: 5 });
    (buff as { combatImage: FormationCombatImage | undefined }).combatImage = undefined;
    expect(formationIconCount(buff)).toBe(0);
  });

  it('returns 0 for a buff whose combatImage is for another position', () => {
    const buff = makeBuff({
      stacks: 5,
      combatImage: { position: 'arc', image: icon } as unknown as FormationCombatImage,
    });
    expect(formationIconCount(buff)).toBe(0);
  });

  it('matches the reduce total when several showSingleInstance buffs are mixed in', () => {
    // The formation totals and the per-buff loop both call formationIconCount,
    // so an entire mixed lineup sums the same way either way.
    const buffs = [
      makeBuff({ stacks: 2 }), // showSingleInstance: 1
      makeBuff({ stacks: 0 }), // showSingleInstance: 0
      makeBuff({
        stacks: 4,
        combatImage: { position: 'formation', image: icon }, // not single: 4
      }),
      makeBuff({ stacks: 1 }), // showSingleInstance: 1
    ];
    const total = buffs.reduce((acc, b) => acc + formationIconCount(b), 0);
    expect(total).toBe(6);
  });
});
