import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { RecipeHarmonyType } from '../../../types/crafting';
import { ClothingItem } from '../../../types/item';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { bloodfistWrapsS } from './bloodfistWraps';

const corruptionAmount = (item: ClothingItem): { value?: number } | undefined =>
  item.buffs?.[0]?.buff.triggeredBuffEffects?.[0]?.effects.find((e) => e.kind === 'buffSelf')
    ?.amount;

const flowAmount = (item: ClothingItem): { value?: number } | undefined =>
  item.buffs?.[0]?.buff.onRoundStartEffects?.find((e) => e.kind === 'buffSelf')?.amount;

const augment = (type: RecipeHarmonyType, quality: number): ClothingItem => {
  const item = cloneDeep(bloodfistWrapsS);
  item.harmonyAugment = { type, quality };
  applyHarmonyAugment(item);
  return item;
};

const renderTooltip = (item: ClothingItem): string => {
  const buff = item.buffs?.[0]?.buff;
  if (!buff) throw new Error('expected Bloodfist Wraps S to carry its buff');
  return getBuffTooltipString(buff).tooltip;
};

describe('Bloodfist Wraps S harmony upgrades', () => {
  it('increases Blood Corruption gained per Fist technique with Inscribed Patterns', () => {
    expect(corruptionAmount(bloodfistWrapsS)?.value).toBe(1);
    expect(corruptionAmount(augment('inscription', 12))?.value).toBe(1);

    const upgraded = augment('inscription', 13);
    expect(corruptionAmount(upgraded)?.value).toBe(2);
    expect(renderTooltip(upgraded)).toContain('2');
    expect(renderTooltip(upgraded)).not.toBe(renderTooltip(bloodfistWrapsS));
  });

  it('increases Flow gained per Blood Corruption with Forge Works', () => {
    expect(flowAmount(bloodfistWrapsS)?.value).toBe(2);
    expect(flowAmount(augment('forge', 7))?.value).toBe(2);

    const upgraded = augment('forge', 16);
    expect(flowAmount(upgraded)?.value).toBe(4);
    expect(renderTooltip(upgraded)).not.toBe(renderTooltip(bloodfistWrapsS));
  });
});
