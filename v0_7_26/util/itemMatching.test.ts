import { describe, it, expect, vi } from 'vitest';
import { hasInventoryUseAction } from '../components/game/inventory/itemActions';
import { store } from '../store';
import type { Item } from '../types/item';

const isUsableItem = (item: Item, flags: Record<string, number> = {}) => {
  const state = store.getState();
  return hasInventoryUseAction({
    item,
    flags,
    player: state.player.player,
    inventory: state.inventory,
    breakthrough: state.breakthrough,
    knownManuals: [],
    dispatch: store.dispatch,
    playSfx: vi.fn(),
    setClicked: vi.fn(),
    setResult: vi.fn(),
    usageRestricted: false,
  });
};

const makeMisc = (name: string, actions?: Item['actions']): Item =>
  ({
    kind: 'misc',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    actions,
  }) as Item;

const makeClothing = (name: string): Item =>
  ({
    kind: 'clothing',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

const makeTalisman = (name: string): Item =>
  ({
    kind: 'talisman',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

const makeEnchantment = (name: string): Item =>
  ({
    kind: 'enchantment',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    targetKind: 'clothing',
    enchantmentKind: 'test',
  }) as Item;

const makePill = (
  name: string,
  pillKind:
    'consumable' | 'combat' | 'crafting' | 'advancement' | 'appearance_change' = 'consumable',
): Item =>
  ({
    kind: 'pill',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    physicalStats: {},
    socialStats: {},
    pillKind,
    max: 1,
  }) as Item;

const makeFruit = (name: string): Item =>
  ({
    kind: 'fruit',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    subKind: 'affinity',
    amounts: { fist: 1 },
    max: 1,
  }) as unknown as Item;

const makeFlare = (name: string): Item =>
  ({
    kind: 'flare',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

const makeConcoction = (name: string): Item =>
  ({
    kind: 'concoction',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

const makeTransportSeal = (name: string): Item =>
  ({
    kind: 'transport_seal',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    destination: 'anywhere',
  }) as unknown as Item;

const makeConsumable = (name: string): Item =>
  ({
    kind: 'consumable',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

const makeRecuperation = (name: string): Item =>
  ({
    kind: 'recuperation',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

describe('isUsableItem', () => {
  it('includes a fragment with a Combine action even below the required stack size', () => {
    expect(
      isUsableItem({
        kind: 'misc',
        name: 'Fragment',
        description: '',
        icon: '',
        realm: 'any',
        rarity: 'mundane',
        stacks: 1,
        combine: { amount: 10, result: { name: 'Orb' } },
      }),
    ).toBe(true);
  });

  it('includes equipment when its attached use action is available', () => {
    const item = {
      ...makeClothing('Robe'),
      actions: [{ name: 'Activate', condition: 'unlocked', event: [] }],
    };
    expect(isUsableItem(item, { unlocked: 0 })).toBe(false);
    expect(isUsableItem(item, { unlocked: 1 })).toBe(true);
  });

  it('treats equipment (clothing) as not usable', () => {
    expect(isUsableItem(makeClothing('Robe'))).toBe(false);
  });

  it('treats equipment (talisman) as not usable', () => {
    expect(isUsableItem(makeTalisman('Charm'))).toBe(false);
  });

  it('treats enchantments as not usable', () => {
    expect(isUsableItem(makeEnchantment('Rune'))).toBe(false);
  });

  it('treats misc items with no actions field as not usable', () => {
    expect(isUsableItem(makeMisc('Trinket'))).toBe(false);
  });

  it('treats misc items with empty actions array as not usable', () => {
    expect(isUsableItem(makeMisc('Trinket', []))).toBe(false);
  });

  it('treats misc items with at least one action as usable', () => {
    const item = makeMisc('Bell', [
      {
        name: 'Ring',
        event: [],
      },
    ]);
    expect(isUsableItem(item)).toBe(true);
  });

  it('treats consumable pills as usable', () => {
    expect(isUsableItem(makePill('Stat Pill', 'consumable'))).toBe(true);
  });

  it('treats combat pills as not usable', () => {
    expect(isUsableItem(makePill('Combat Pill', 'combat'))).toBe(false);
  });

  it('treats crafting pills as not usable', () => {
    expect(isUsableItem(makePill('Crafting Pill', 'crafting'))).toBe(false);
  });

  it('treats advancement pills as not usable', () => {
    expect(isUsableItem(makePill('Advancement Pill', 'advancement'))).toBe(false);
  });

  it('treats appearance-change pills as usable', () => {
    expect(isUsableItem(makePill('Appearance Pill', 'appearance_change'))).toBe(true);
  });

  it('treats affinity fruits as usable', () => {
    expect(isUsableItem(makeFruit('Affinity Fruit'))).toBe(true);
  });

  it('treats flares as not usable', () => {
    expect(isUsableItem(makeFlare('Signal Flare'))).toBe(false);
  });

  it('treats concoctions as not usable', () => {
    expect(isUsableItem(makeConcoction('Brew'))).toBe(false);
  });

  it('includes transport seals with a travel action', () => {
    expect(isUsableItem(makeTransportSeal('Waypoint Seal'))).toBe(true);
  });

  it('treats consumables as not usable', () => {
    expect(isUsableItem(makeConsumable('Bandage'))).toBe(false);
  });

  it('treats recuperations as not usable', () => {
    expect(isUsableItem(makeRecuperation('Tonic'))).toBe(false);
  });
});
