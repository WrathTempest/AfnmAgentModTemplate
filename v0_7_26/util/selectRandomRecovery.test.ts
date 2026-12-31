import { describe, expect, it } from 'vitest';
import { selectRandomRecovery } from './selectRandomRecovery';

describe('selectRandomRecovery', () => {
  const candidates = [
    { key: 'first', item: 'First Pill', count: 2 },
    { key: 'second', item: 'Second Pill', count: 1 },
  ];

  it('selects from individual consumed items according to the random roll', () => {
    expect(selectRandomRecovery(candidates, 1, () => 0)).toEqual([
      { key: 'first', item: 'First Pill', count: 1 },
    ]);
    expect(selectRandomRecovery(candidates, 1, () => 0.99)).toEqual([
      { key: 'second', item: 'Second Pill', count: 1 },
    ]);
  });

  it('can recover the same pill multiple times when multiple copies were consumed', () => {
    expect(selectRandomRecovery(candidates, 2, () => 0)).toEqual([
      { key: 'first', item: 'First Pill', count: 2 },
    ]);
  });

  it('splices each selected copy out of the pool', () => {
    expect(selectRandomRecovery(candidates, 3, () => 0)).toEqual([
      { key: 'first', item: 'First Pill', count: 2 },
      { key: 'second', item: 'Second Pill', count: 1 },
    ]);
  });

  it('caps recovery at the number of available items', () => {
    expect(selectRandomRecovery(candidates, 10, () => 0.99)).toEqual([
      { key: 'second', item: 'Second Pill', count: 1 },
      { key: 'first', item: 'First Pill', count: 2 },
    ]);
  });
});
