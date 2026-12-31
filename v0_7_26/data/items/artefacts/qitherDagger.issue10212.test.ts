import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { qitherDaggerS } from './qitherDagger';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { TechniqueEffect } from '../../../types/technique';

describe('Qither Dagger true damage (#10212)', () => {
  it('enhancingEcho harmony scales the true damage value at quality 12', () => {
    const augmented = cloneDeep(qitherDaggerS);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 12 };
    applyHarmonyAugment(augmented);

    const special = augmented.techniques.flatMap((technique) => technique.effects).find((effect) => {
      if (effect.kind !== 'damage') return false;
      const damage = effect as TechniqueEffect & { kind: 'damage'; damageType?: string };
      return damage.damageType === 'true' || damage.damageType === 'corrupt';
    }) as (TechniqueEffect & { kind: 'damage'; damageType?: string; amount: { value: number } }) | undefined;

    expect(special).toBeDefined();
    expect(special?.damageType).toBe('corrupt');
    expect(special?.amount.value).toBeCloseTo(0.56);
  });
});