import { describe, expect, it } from 'vitest';
import { trueBifangFlameConsuming } from '../../data/items/flames/trueBifangFlame';
import { getCraftingBuffStatTooltipValues } from '../../util/getCraftingBuffStatTooltipValues';

describe('CraftingBuffTooltip per-resource stats', () => {
  it('shows True Bifang Flame control per blaze when the buff stores blazes', () => {
    const buff = trueBifangFlameConsuming.buffs?.[0]?.buff;
    if (!buff) throw new Error('True Bifang Flame (Consuming) has no buff');

    const values = getCraftingBuffStatTooltipValues(buff, {
      control: 867,
      blaze: 69,
    });

    expect(values.get('control')).toBe('<num>+3%</num>');
  });
});
