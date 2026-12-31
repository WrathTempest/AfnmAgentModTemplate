import { describe, expect, it } from 'vitest';
import { getDelveSourceReplacement } from './getDelveSourceReplacement';
import { getQitherSourcePower } from './getQitherSourcePower';
import { starfallTear } from '../data/items/pillarShards/lf/sources/fallenStar/starfallTear';

describe('getDelveSourceReplacement', () => {
  const source = starfallTear.name;
  const sourcePower = getQitherSourcePower(starfallTear);

  it('returns undefined when no source was consumed', () => {
    expect(
      getDelveSourceReplacement({
        consumedSourceItem: undefined,
        inventoryItems: [{ name: source, stacks: 3 }],
      }),
    ).toBeUndefined();
  });

  it('returns undefined when the player owns no spare copy', () => {
    expect(
      getDelveSourceReplacement({
        consumedSourceItem: source,
        inventoryItems: [],
      }),
    ).toBeUndefined();
    expect(
      getDelveSourceReplacement({
        consumedSourceItem: source,
        inventoryItems: [{ name: source, stacks: 0 }],
      }),
    ).toBeUndefined();
  });

  it('returns undefined for an item that is not a qither source', () => {
    expect(
      getDelveSourceReplacement({
        consumedSourceItem: 'Definitely Not A Real Qither Source 99999',
        inventoryItems: [{ name: 'Definitely Not A Real Qither Source 99999', stacks: 5 }],
      }),
    ).toBeUndefined();
  });

  it('returns the matching source and its power when a spare copy is available', () => {
    expect(sourcePower).toBeGreaterThan(0);
    expect(
      getDelveSourceReplacement({
        consumedSourceItem: source,
        inventoryItems: [{ name: source, stacks: 2 }],
      }),
    ).toEqual({ itemName: source, power: sourcePower });
  });
});
