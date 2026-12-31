import { describe, expect, it } from 'vitest';
import { cruiserCannonBuffUVI } from './observerMounts';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { cruiserShot } from './cruiserShot';

const visibleTooltip = (inventoryItems?: { name: string; stacks: number }[]): string =>
  getBuffTooltipString(cruiserCannonBuffUVI, { inventoryItems }).tooltip.replace(/<[^>]*>/g, '');

describe('Cruiser Cannon buff tooltip (issue #10295)', () => {
  it('shows how many Cruiser Shots the player currently holds', () => {
    const text = visibleTooltip([{ name: cruiserShot.name, stacks: 5 }]);
    expect(text).toMatch(/5 Cruiser Shot/);
  });

  it('reports zero when the player has none in inventory', () => {
    const text = visibleTooltip([{ name: cruiserShot.name, stacks: 0 }]);
    expect(text).toMatch(/0 Cruiser Shot/);
  });

  it('omits the inventory count when no inventory context is supplied', () => {
    const text = visibleTooltip();
    expect(text).not.toMatch(/inventory/i);
  });
});
