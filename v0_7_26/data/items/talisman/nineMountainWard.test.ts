import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { RecipeHarmonyType } from '../../../types/crafting';
import { applyHarmonyFieldUpgrades } from '../../../util/harmonyAugment';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { nineMountainWard } from './nineMountainWard';

const upgradedWith = (type: RecipeHarmonyType) => {
  const item = cloneDeep(nineMountainWard);
  const upgrade = item.upgradeHarmonies?.[type];
  if (!upgrade) throw new Error(`Missing ${type} harmony`);
  applyHarmonyFieldUpgrades(item, [upgrade], upgrade.threshold);
  return item;
};

describe('Nine Mountain Ward harmonies', () => {
  it('upgrades each barrier effect through its matching harmony', () => {
    expect(upgradedWith('forge').buffs[0].buff.stats?.maxbarrier?.value).toBeCloseTo(0.24);
    expect(upgradedWith('resonance').buffs[0].buff.stats?.barrierMitigation?.value).toBe(12);

    const restored = upgradedWith('alchemical').buffs[0].buff.triggeredBuffEffects?.[0].effects[0];
    expect(restored?.kind).toBe('barrier');
    if (restored?.kind !== 'barrier') throw new Error('Expected barrier restoration');
    expect(restored.amount.value).toBeCloseTo(0.24);

    const modifier =
      upgradedWith('inscription').buffs[0].buff.damageInterceptorEffects?.[0].damageModifier;
    expect(modifier?.kind).toBe('reduce');
    if (modifier?.kind !== 'reduce') throw new Error('Expected damage reduction');
    expect(modifier.percent * (modifier.percentScaling?.value ?? 1)).toBe(60);
  });

  it('shows the upgraded hit reduction in the tooltip', () => {
    const base = getBuffTooltipString(nineMountainWard.buffs[0].buff).tooltip;
    const upgraded = getBuffTooltipString(upgradedWith('inscription').buffs[0].buff).tooltip;

    expect(base).toContain('50%');
    expect(upgraded).toContain('60%');
    expect(upgraded).not.toContain('{damageInterceptor.percent}');
  });

  it('limits the barrier hit reduction to once every three techniques', () => {
    const ward = nineMountainWard.buffs[0].buff;
    const interceptor = ward.damageInterceptorEffects?.[0];
    const cooldownEffect = ward.beforeTechniqueEffects?.[0];

    expect(ward.initialState?.cooldown).toBe('0');
    expect(interceptor?.trigger).toEqual({
      kind: 'condition',
      condition: 'barrierAtHitStart > 0 && cooldown == 0',
    });
    expect(interceptor?.effects?.[0]).toMatchObject({
      kind: 'setState',
      key: 'cooldown',
      mode: 'set',
      value: { value: 3, cantUpgrade: true },
    });
    expect(cooldownEffect).toMatchObject({
      kind: 'setState',
      key: 'cooldown',
      mode: 'add',
      value: { value: -1 },
    });
  });
});
