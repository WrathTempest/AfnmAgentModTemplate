import { describe, expect, it } from 'vitest';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { getThresholds } from '../../types/forgeThreshold';
import { getThresholdCombatBuff, getThresholdCraftingBuff } from '../../util/getThresholdBuffs';
import { t } from '../../util/translation';

describe('Heavenjudging Eyes tier scaling', () => {
  it('grants 15 crit multiplier per minor threshold in both modes', () => {
    const path = forgedStats.eyes.paths['Heavenjudging Eyes'];
    for (const bonus of [path.combatMinor, path.craftingMinor]) {
      expect(bonus).toMatchObject({ stat: 'critmultiplier', increment: { value: 15 } });
    }
  });

  it.each([
    { eyes: 20, critChance: 30 },
    { eyes: 30, critChance: 60 },
  ])('scales its combat finisher bonus at $eyes Eyes', ({ eyes, critChance }) => {
    const threshold = getThresholds(eyes, forgedStats.eyes.thresholds).currentMajor;
    const buff = getThresholdCombatBuff('eyes', 'major', threshold, 'Heavenjudging Eyes').buff;

    expect(buff.finisherCritBonus?.critchance).toBe(critChance);
    if (buff.tooltip === undefined) throw new Error('Combat buff tooltip is missing');
    expect(t(buff.tooltip, undefined, undefined, true)).toContain(`+${critChance}%`);
  });

  it.each([
    { eyes: 20, critChance: 30 },
    { eyes: 30, critChance: 60 },
  ])('scales its crafting crit cycle at $eyes Eyes', ({ eyes, critChance }) => {
    const threshold = getThresholds(eyes, forgedStats.eyes.thresholds).currentMajor;
    const buff = getThresholdCraftingBuff('eyes', 'major', threshold, 'Heavenjudging Eyes').buff;

    expect(buff.critCycle?.critchance).toBe(critChance);
    if (buff.tooltip === undefined) throw new Error('Crafting buff tooltip is missing');
    expect(t(buff.tooltip, undefined, undefined, true)).toContain(`+${critChance}%`);
  });
});
