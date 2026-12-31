import { describe, expect, it } from 'vitest';
import { dantianForging, majorDantianCraftingBuffs } from '../../data/physicalStats/dantian';
import { getCraftingBuffTooltipString } from '../../util/getCraftingBuffTooltipString';
import { applyMainTooltipDiff, finalizeTooltip } from './tooltipUtils';

describe('Dantian crafting upgrade tooltip', () => {
  it('uses linked-buff sentences and compares recovery as percentages', () => {
    const base = majorDantianCraftingBuffs(1).buff;
    const path = dantianForging.paths['Infinite Dantian'];
    const upgraded = { ...base, ...path.crafting(1) };
    const before = getCraftingBuffTooltipString(base);
    const after = getCraftingBuffTooltipString(upgraded, { variables: { maxpool: 644 } });

    expect(base.forgingTooltip).toBeUndefined();
    expect(upgraded.forgingTooltip).toBeUndefined();
    expect(path.compareWithBase).toBe(true);
    expect(before).toContain('each action');
    expect(before).not.toContain('<br>');
    expect(after).toContain('25%');
    expect(after).not.toContain('161');
    expect(after).toContain('Infinite Dantian');
    const diff = applyMainTooltipDiff(finalizeTooltip(after), finalizeTooltip(before));
    expect(diff).toContain('<good>(+23%)</good>');
    expect(diff.match(/<good>/g)).toHaveLength(1);
  });
});
