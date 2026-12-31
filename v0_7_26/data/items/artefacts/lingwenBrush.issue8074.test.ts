import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { lingwenBrushS } from './lingwenBrush';

describe('Lingwen Brush S enhancing echo harmony (#8074)', () => {
  it('makes Fabled Routing S more negative at the first quality threshold', () => {
    const augmented = cloneDeep(lingwenBrushS);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 4 };

    applyHarmonyAugment(augmented);

    const debuffEffect = augmented.techniques[0].effects[0];
    expect(debuffEffect.kind).toBe('buffTarget');
    if (debuffEffect.kind !== 'buffTarget') {
      throw new Error('Expected Lingwen Brush S to apply Fabled Routing S to the target');
    }

    expect(debuffEffect.buff.stats?.barrierMitigation?.value).toBeCloseTo(-2.4);
  });
});
