import { beforeEach, describe, expect, it, vi } from 'vitest';
import { itemMap } from '../../data/items/items';
import type { ItemDesc, TransportSealItem } from '../../types/item';
import { findTransportSeals } from './findTransportSeals';

vi.mock('../../data/items/items', () => ({ itemMap: {} }));

const seal = (name: string, destination: string, omni = false): TransportSealItem => ({
  kind: 'transport_seal',
  name,
  destination,
  omni,
  description: '',
  icon: '',
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
});

beforeEach(() => {
  for (const key of Object.keys(itemMap)) delete itemMap[key];
  itemMap.local = seal('local', 'destination');
  itemMap.other = seal('other', 'elsewhere');
  itemMap.gilded = seal('gilded', '', true);
});

describe('map transport seal lookup', () => {
  it('preserves the first matching held seal and its stack count', () => {
    const local: ItemDesc = { name: 'local', stacks: 8 };
    const gilded: ItemDesc = { name: 'gilded', stacks: 2 };
    const found = findTransportSeals(
      [{ name: 'other', stacks: 3 }, local, { name: 'local', stacks: 4 }, gilded],
      'destination',
    );
    expect(found.transportSeal).toBe(local);
    expect(found.omniSeal).toBe(gilded);
    expect(findTransportSeals([local], 'elsewhere')).toEqual({
      transportSeal: undefined,
      omniSeal: undefined,
    });
  });

  it('matches a fixed destination seal when its target is zero days from the selected location', () => {
    const sectSeal = { name: 'local', stacks: 2 };
    itemMap.local = seal('local', 'Nine Mountain Sect');
    const canReachSealDestination = (sealDestination: string) =>
      sealDestination === 'Nine Mountain Sect';

    expect(
      findTransportSeals([sectSeal], 'Third Mountain', canReachSealDestination).transportSeal,
    ).toBe(sectSeal);
    expect(findTransportSeals([sectSeal], 'Third Mountain').transportSeal).toBeUndefined();
  });

  it('prefers a seal for the selected destination over a seal for a zero-day neighbor', () => {
    const citySeal = { name: 'other', stacks: 19 };
    const hiddenBaseSeal = { name: 'local', stacks: 100 };
    itemMap.other = seal('other', 'Shen Henda City');
    itemMap.local = seal('local', 'Refuse Shower Hidden Base');

    const found = findTransportSeals(
      [citySeal, hiddenBaseSeal],
      'Refuse Shower Hidden Base',
      (sealDestination) => sealDestination === 'Shen Henda City',
    );

    expect(found.transportSeal).toBe(hiddenBaseSeal);
  });

  it('ignores missing definitions and uses live modded seal definitions', () => {
    const held = { name: 'new-mod-seal' };
    expect(findTransportSeals([held], 'destination').transportSeal).toBeUndefined();
    itemMap[held.name] = seal(held.name, 'destination');
    expect(findTransportSeals([held], 'destination').transportSeal).toBe(held);
    itemMap[held.name] = seal(held.name, 'elsewhere');
    expect(findTransportSeals([held], 'destination').transportSeal).toBeUndefined();
  });

  it('handles a capture-sized inventory without reading or cloning item contents', () => {
    const unrelated = {
      kind: 'treasure',
      name: 'ordinary',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: 'mundane',
      get description(): string {
        throw new Error('Hydrated an unrelated item');
      },
    } satisfies (typeof itemMap)[string];
    itemMap.ordinary = unrelated;
    const items: ItemDesc[] = Array.from({ length: 12615 }, () => ({
      name: 'ordinary',
      stacks: 1,
    }));
    const local = { name: 'local', stacks: 7 };
    items.push(local);
    expect(findTransportSeals(items, 'destination')).toEqual({
      transportSeal: local,
      omniSeal: undefined,
    });
  });
});
