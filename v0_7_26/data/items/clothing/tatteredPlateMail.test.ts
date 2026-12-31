import { describe, expect, it } from 'vitest';
import { Buff, ClothingItem } from '../../../types';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import {
  refinedPlateMailII,
  refinedPlateMailIII,
  refinedPlateMailIV,
  refinedPlateMailV,
  refinedPlateMailVI,
} from './tatteredPlateMail';

const constructBuff = (item: ClothingItem): Buff => {
  const buff = item.buffs?.[0]?.buff;
  if (!buff) throw new Error(`${item.name} is missing its armour construct buff`);
  return buff;
};

const visibleTooltip = (buff: Buff): string =>
  getBuffTooltipString(buff).tooltip.replace(/<[^>]*>/g, '');

describe('Refined Plate Mail armour construct healing trigger', () => {
  const items = [
    refinedPlateMailII,
    refinedPlateMailIII,
    refinedPlateMailIV,
    refinedPlateMailV,
    refinedPlateMailVI,
  ];

  it.each(items)('allows $name to trigger without a per-round limit', (item) => {
    const buff = constructBuff(item);
    const triggeredEffect = buff.triggeredBuffEffects?.[0];
    const triggerEffects = triggeredEffect?.effects ?? [];

    expect(triggeredEffect?.trigger).toBe('takeDamage-normal');
    expect(triggerEffects.some((effect) => effect.kind === 'heal')).toBe(true);
    expect(triggerEffects.every((effect) => effect.condition === undefined)).toBe(true);
    expect(buff.initialState?.triggersThisRound).toBeUndefined();
    expect(
      buff.onRoundEffects?.some(
        (effect) => effect.kind === 'setState' && effect.key === 'triggersThisRound',
      ),
    ).not.toBe(true);
    expect(visibleTooltip(buff)).toContain('Normal Damage');
    expect(visibleTooltip(buff)).not.toContain('times per round');
    expect(item.upgradeHarmonies?.enhancingEcho).toBeUndefined();
  });
});
