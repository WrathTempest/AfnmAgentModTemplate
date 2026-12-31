import { describe, expect, it } from 'vitest';
import type { HistoryItem } from '../../types/reduxState';
import { getCurrentEventRewards } from './eventControllerState';

const line: HistoryItem = { text: 'Test history', sfx: 'Confirm' };

describe('current event reward inspection', () => {
  it('includes all reward entries from the current message group', () => {
    const money = { ...line, messageGroupId: 2, money: 50 };
    const item = { ...line, messageGroupId: 2, items: [{ name: 'Test item', stacks: 1 }] };
    expect(
      getCurrentEventRewards(
        [{ ...line, messageGroupId: 1, money: 10 }, money, item, { ...line, messageGroupId: 2 }],
        false,
      ),
    ).toEqual([money, item]);
  });
  it('does not expose rewards from a previous page or at a choice', () => {
    const reward = { ...line, money: 10 };
    expect(getCurrentEventRewards([reward, line], false)).toEqual([]);
    expect(getCurrentEventRewards([reward], true)).toEqual([]);
    expect(getCurrentEventRewards([], false)).toEqual([]);
  });
  it('preserves amounts and removal metadata for the original renderer', () => {
    const reward = { ...line, favour: -12, isRemove: true };
    expect(getCurrentEventRewards([reward], false)).toEqual([reward]);
  });
  it('includes technique and other non-item rewards', () => {
    const technique = { ...line, technique: 'Test technique' };
    const destiny = { ...line, destiny: 'Test destiny' };
    expect(getCurrentEventRewards([technique], false)).toEqual([technique]);
    expect(getCurrentEventRewards([destiny], false)).toEqual([destiny]);
  });
});
