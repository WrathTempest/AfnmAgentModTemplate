import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { starbreakingWedge } from '../data/items/talisman/starbreakingWedge';
import {
  applyHarmonyAugment,
} from './harmonyAugment';
import { RecipeHarmonyType } from '../types';

describe('starbreaking wedge per-X harmony bonus (#9906)', () => {
  it('defines upgradeHarmonies so the harmony card has at least one Per X line', () => {
    expect(
      starbreakingWedge.upgradeHarmonies,
      'Starbreaking Wedge must declare upgradeHarmonies for the LF rank-5 shop display',
    ).toBeDefined();
    const harmonies = Object.keys(starbreakingWedge.upgradeHarmonies ?? {}) as RecipeHarmonyType[];
    expect(harmonies.length, 'at least one harmony must have an upgrade mapping').toBeGreaterThan(
      0,
    );
  });

  it('applies the per-X upgrade so the wedge effect scales at quality 4', () => {
    const augmented = cloneDeep(starbreakingWedge);
    augmented.harmonyAugment = { type: 'resonance', quality: 4 };
    applyHarmonyAugment(augmented);

    const damageEffect = (augmented.buffs?.[0]?.buff?.triggeredBuffEffects ?? [])
      .flatMap((tbe) => tbe.effects)
      .find((e) => e.kind === 'damage');
    const value = (damageEffect?.amount as { value?: number } | undefined)?.value ?? 0;
    expect(value, 'wedge damage coefficient should scale beyond the 0.02 base').toBeGreaterThan(
      0.02,
    );
  });
});
