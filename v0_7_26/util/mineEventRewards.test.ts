import { describe, expect, it } from 'vitest';
import { getEventChamberRewards } from './mineEventRewards';
import type { EventStep } from '../types/event';
import type { ItemDesc } from '../types/item';
import type { MineChamber } from '../types/mine';

const silverDesc: ItemDesc = { name: 'Resonating Silver' };
const nuggetDesc: ItemDesc = { name: 'Resonating Silver Nugget' };
const shardDesc: ItemDesc = { name: 'Origin Fragment' };

const asEvent = (event: EventStep[]): MineChamber => ({
  kind: 'event',
  icon: '',
  name: 'Test Chamber',
  description: '',
  rarity: 'mundane',
  condition: '1',
  event,
});

const asOre = (): MineChamber => ({
  kind: 'ore',
  icon: '',
  name: 'Ore Deposit',
  description: '',
  rarity: 'mundane',
  condition: '1',
  ores: [{ item: silverDesc.name, rarity: 'mundane' }],
  quantity: 1,
});

describe('getEventChamberRewards', () => {
  it('returns an empty array for non-event chambers', () => {
    expect(getEventChamberRewards(asOre())).toEqual([]);
  });

  it('returns an empty array for event chambers with no item grants', () => {
    const chamber = asEvent([
      { kind: 'text', text: 'No rewards here.' },
      { kind: 'exit' },
    ]);
    expect(getEventChamberRewards(chamber)).toEqual([]);
  });

  it('extracts a single item from an addItem step', () => {
    const chamber = asEvent([
      { kind: 'text', text: 'You find a shard.' },
      { kind: 'addItem', item: shardDesc, amount: '1' },
    ]);
    expect(getEventChamberRewards(chamber)).toEqual([shardDesc]);
  });

  it('extracts every item from an addMultipleItem step in declaration order', () => {
    const chamber = asEvent([
      { kind: 'text', text: 'Treasure.' },
      {
        kind: 'addMultipleItem',
        items: [
          { item: silverDesc, amount: '20' },
          { item: nuggetDesc, amount: '1' },
        ],
      },
    ]);
    expect(getEventChamberRewards(chamber)).toEqual([silverDesc, nuggetDesc]);
  });

  it('extracts items from displayAddItem steps', () => {
    const chamber = asEvent([
      { kind: 'displayAddItem', item: shardDesc },
    ]);
    expect(getEventChamberRewards(chamber)).toEqual([shardDesc]);
  });

  it('only collects victory branch items from combat steps (defeat ends the run)', () => {
    const chamber = asEvent([
      { kind: 'text', text: 'A beast appears.' },
      {
        kind: 'combat',
        enemies: [],
        victory: [
          { kind: 'addItem', item: shardDesc, amount: '1' },
        ],
        defeat: [
          { kind: 'addItem', item: silverDesc, amount: '99' },
        ],
      },
    ]);
    expect(getEventChamberRewards(chamber)).toEqual([shardDesc]);
  });

  it('collects items from every conditional branch', () => {
    const chamber = asEvent([
      {
        kind: 'conditional',
        branches: [
          {
            condition: '1',
            children: [{ kind: 'addItem', item: silverDesc, amount: '1' }],
          },
          {
            condition: '1',
            children: [{ kind: 'addItem', item: nuggetDesc, amount: '1' }],
          },
        ],
      },
    ]);
    expect(getEventChamberRewards(chamber).map((i) => i.name)).toEqual([
      silverDesc.name,
      nuggetDesc.name,
    ]);
  });

  it('collects items from every choice children list', () => {
    const chamber = asEvent([
      {
        kind: 'choice',
        choices: [
          {
            text: 'Take silver',
            children: [{ kind: 'addItem', item: silverDesc, amount: '1' }],
          },
          {
            text: 'Take nugget',
            children: [{ kind: 'addItem', item: nuggetDesc, amount: '1' }],
          },
        ],
      },
    ]);
    expect(getEventChamberRewards(chamber).map((i) => i.name)).toEqual([
      silverDesc.name,
      nuggetDesc.name,
    ]);
  });

  it('deduplicates items granted at multiple steps by name', () => {
    const chamber = asEvent([
      { kind: 'addItem', item: silverDesc, amount: '5' },
      {
        kind: 'addMultipleItem',
        items: [
          { item: silverDesc, amount: '10' },
          { item: nuggetDesc, amount: '1' },
        ],
      },
      { kind: 'displayAddItem', item: silverDesc },
    ]);
    expect(getEventChamberRewards(chamber)).toEqual([silverDesc, nuggetDesc]);
  });

  it('matches the Resonating Silver Trove: 20 silver + 1 nugget', () => {
    const chamber = asEvent([
      { kind: 'text', text: 'corridor' },
      {
        kind: 'addMultipleItem',
        items: [
          { item: silverDesc, amount: '20' },
          { item: nuggetDesc, amount: '1' },
        ],
      },
      { kind: 'text', text: 'leave' },
    ]);
    const rewards = getEventChamberRewards(chamber);
    expect(rewards.map((r) => r.name)).toEqual([
      silverDesc.name,
      nuggetDesc.name,
    ]);
  });
});
