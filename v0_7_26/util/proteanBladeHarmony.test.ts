import { describe, it, expect } from 'vitest';
import { cloneDeep } from 'lodash';
import { proteanBladeS } from '../data/items/artefacts/proteanBlade';
import { applyHarmonyAugment } from './harmonyAugment';
import { getBuffTooltipString } from './getBuffTooltipString';
import { getRawTemplate } from './translation';
import type { BuffEffect } from '../types/buff';

const proteanAmount = (item: typeof proteanBladeS): number => {
  const effect = item.buffs?.[0]?.buff?.beforeTechniqueEffects?.[0];
  if (!effect || effect.kind !== 'buffSelf') {
    throw new Error('Expected protean blade buff to carry a buffSelf effect');
  }
  return (effect as Extract<BuffEffect, { kind: 'buffSelf' }>).amount.value;
};

describe('Protean Blade S enhancingEcho harmony updates the buff tooltip amount', () => {
  // The enhancingEcho harmony upgrades the buff's `beforeTechniqueEffects[0].amount.value`
  // by +1 per 13 stars on the proteanBladeBuff itself. The buff's static
  // tooltip must reference the dynamic amount value rather than hardcoding <num>1</num>,
  // otherwise the tooltip shows "+1 stack per Dancing Weapon" even after the harmony
  // upgrade makes the actual effect grant more (issue #7829).
  const baseItem = proteanBladeS;

  it('the buff amount is upgraded at quality 13', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 13 };
    applyHarmonyAugment(augmented);
    expect(proteanAmount(augmented)).toBe(2);
  });

  it('the buff amount is upgraded at quality 26', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 26 };
    applyHarmonyAugment(augmented);
    expect(proteanAmount(augmented)).toBe(3);
  });

  it('the rendered buff tooltip at quality 26 mentions the upgraded amount, not the hardcoded 1', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 26 };
    applyHarmonyAugment(augmented);

    const buff = augmented.buffs?.[0]?.buff;
    if (!buff) {
      throw new Error('Expected protean blade buff to exist after cloneDeep');
    }
    const result = getBuffTooltipString(buff, { entity: undefined });

    // The actual effect grants 3 metal fragment stacks per dancing weapon at
    // quality 26 (base 1 + floor(26/13) = 2). The tooltip must reflect this.
    expect(result.tooltip).toContain('3');
    expect(result.tooltip).not.toContain('gain <num>1</num>');
  });

  it('the raw buff tooltip references the dynamic amount placeholder, not a hardcoded number', () => {
    // The hardcoded "<num>1</num>" leaves the tooltip claiming +1 stack even after
    // the harmony upgrade; the dynamic placeholder resolves to the live amount.
    const buff = baseItem.buffs?.[0]?.buff;
    if (!buff || !buff.tooltip) {
      throw new Error('Expected protean blade buff tooltip to exist');
    }
    const rawTooltip = getRawTemplate(buff.tooltip);
    expect(rawTooltip).not.toContain('<num>1</num>');
    expect(rawTooltip).toMatch(/\{(\[\d+\]|\w+)\.amount\}/);
  });
});
