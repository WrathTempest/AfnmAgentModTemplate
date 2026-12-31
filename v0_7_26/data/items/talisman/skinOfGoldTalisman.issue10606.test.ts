import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { TalismanItem } from '../../../types';
import { skinOfGoldTalismanV } from './skinOfGoldTalisman';

const tempHpBoostValue = (item: TalismanItem): number => {
  const stats = item.buffs[0].buff.stats;
  if (!stats || !(stats as Record<string, unknown>).temphpBoost) {
    throw new Error('Skin of Gold Talisman has no temphpBoost stat on its buff');
  }
  return (stats as { temphpBoost: { value: number } }).temphpBoost.value;
};

const barrierConversionValue = (item: TalismanItem): number => {
  const amplifier = item.buffs[0].buff.techniqueAmplifierEffects?.[0];
  if (!amplifier) {
    throw new Error('Skin of Gold Talisman has no techniqueAmplifierEffects on its buff');
  }
  const tempHpEffect = amplifier.effects?.find((e) => e.kind === 'temporaryHealth');
  if (!tempHpEffect || tempHpEffect.kind !== 'temporaryHealth') {
    throw new Error('Skin of Gold Talisman amplifier is missing a temporaryHealth effect');
  }
  return tempHpEffect.amount.value;
};

const tooltipFor = (item: TalismanItem): string =>
  getBuffTooltipString(item.buffs[0].buff).tooltip;

describe('Skin of Gold Talisman V (issue #10606: sublime bonus missing)', () => {
  it('lifts the Temporary Health Boost bonus at threshold quality of Resonance', () => {
    const base = cloneDeep(skinOfGoldTalismanV);
    applyHarmonyAugment(base);

    const augmented = cloneDeep(skinOfGoldTalismanV);
    augmented.harmonyAugment = { type: 'resonance', quality: 4 };
    applyHarmonyAugment(augmented);

    expect(tempHpBoostValue(augmented)).toBeGreaterThan(tempHpBoostValue(base));
  });

  it('lifts the barrier-to-temp-hp conversion ratio at threshold quality of Forge', () => {
    const base = cloneDeep(skinOfGoldTalismanV);
    applyHarmonyAugment(base);

    const augmented = cloneDeep(skinOfGoldTalismanV);
    augmented.harmonyAugment = { type: 'forge', quality: 4 };
    applyHarmonyAugment(augmented);

    expect(barrierConversionValue(augmented)).toBeGreaterThan(barrierConversionValue(base));
  });

  it('renders the upgraded conversion ratio in the tooltip after Forge', () => {
    // The static "10%" was the only place the conversion ratio showed up; without
    // a dynamic placeholder the harmony upgrade would lift the value but leave
    // the tooltip pinned at the authored 10% (reviewer feedback on #10790).
    const base = cloneDeep(skinOfGoldTalismanV);
    applyHarmonyAugment(base);
    const baseTooltip = tooltipFor(base);
    expect(baseTooltip).toMatch(/<span class="tooltip-num">10%<\/span>/);

    const augmented = cloneDeep(skinOfGoldTalismanV);
    augmented.harmonyAugment = { type: 'forge', quality: 4 };
    applyHarmonyAugment(augmented);
    const augmentedTooltip = tooltipFor(augmented);
    expect(augmentedTooltip).toMatch(/<span class="tooltip-num">12%<\/span>/);
    expect(augmentedTooltip).not.toMatch(/<span class="tooltip-num">10%<\/span>/);
  });
});
