// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import { handleAffinityFruitActions } from './fruitActions';
import type { ItemActionContext } from '../itemAction';
import { AffinityFruitItem } from '../../../../types/item';
import type { PlayerEntity } from '../../../../types/entity';
import type { InventoryItemState } from '../../../../types/reduxState';

vi.mock('../../../../util/translation', () => ({
  t: (s: string) => s,
  tr: (s: string) => s,
}));

vi.mock('../../../../util/getFullItem', () => ({
  getFullItem: (desc: { name: string }) => desc,
}));

const makeFruit = (
  name: string,
  max: number,
  stacks: number,
  amount: number,
): InventoryItemState & AffinityFruitItem =>
  ({
    kind: 'fruit',
    subKind: 'affinity',
    name,
    description: '',
    icon: 'test.webp',
    stacks,
    rarity: 'mundane',
    realm: 'bodyForging',
    max,
    amounts: { fist: amount },
  }) as unknown as InventoryItemState & AffinityFruitItem;

const makePlayer = (fist = 0): PlayerEntity =>
  ({
    affinities: {
      fist,
      blossom: 0,
      weapon: 0,
      cloud: 0,
      blood: 0,
      celestial: 0,
      none: 0,
    },
  }) as unknown as PlayerEntity;

const buildContext = (
  player: PlayerEntity,
  inventoryItems: InventoryItemState[],
): ItemActionContext => {
  const dispatched: unknown[] = [];
  const context: ItemActionContext = {
    item: inventoryItems[0] as never,
    player,
    inventory: { items: inventoryItems, storage: [], recipes: [], money: 0, favour: 0 },
    breakthrough: { previous: {} },
    knownManuals: [],
    flags: {},
    dispatch: ((action: unknown) => {
      dispatched.push(action);
    }) as never,
    setResult: (_r: ReactNode) => {},
    setClicked: (_c: boolean) => {},
    playSfx: (_s: string) => {},
    usageRestricted: false,
  };
  (context as unknown as { __dispatched: unknown[] }).__dispatched = dispatched;
  return context;
};

const findRemoveItem = (context: ItemActionContext & { __dispatched: unknown[] }) =>
  (context.__dispatched as { type: string; payload: { stacks: number; name: string } }[])
    .filter((a) => a.type === 'inventory/removeItem')
    .map((a) => a.payload);

describe('handleAffinityFruitActions - consume all fruits (issue #10604)', () => {
  it('"All Spirit Fruits" does not consume stacks past the affinity cap on large stacks', () => {
    const fruitA = makeFruit('Fruit A', 100, 5986, 10);
    const fruitB = makeFruit('Fruit B', 200, 200, 20);
    const player = makePlayer(0);
    const context = buildContext(player, [fruitA, fruitB]);

    const result = handleAffinityFruitActions(context);
    const allGroup = result.groups.find((g) => g.id === 'consume-all');
    expect(allGroup).toBeDefined();
    const allButton = allGroup!.buttons[0];
    allButton.onClick();

    const removals = findRemoveItem(context as never);
    const removeA = removals.find((r) => r.name === 'Fruit A');
    const removeB = removals.find((r) => r.name === 'Fruit B');

    expect(removeA?.stacks).toBe(10);
    expect(removeB?.stacks).toBeLessThan(200);
  });

  it('"All Spirit Fruits" leaves affinity exactly at the cap', () => {
    const fruitA = makeFruit('Fruit A', 100, 5986, 10);
    const fruitB = makeFruit('Fruit B', 50, 100, 5);
    const player = makePlayer(0);
    const context = buildContext(player, [fruitA, fruitB]);

    const result = handleAffinityFruitActions(context);
    const allGroup = result.groups.find((g) => g.id === 'consume-all');
    allGroup!.buttons[0].onClick();

    const updateAction = (
      context as unknown as { __dispatched: { type: string; payload: { affinities: { fist: number } } }[] }
    ).__dispatched.find((a) => a.type === 'player/updatePlayer');
    expect(updateAction).toBeDefined();
    expect(updateAction!.payload.affinities.fist).toBe(100);
  });
});
