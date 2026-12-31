import { describe, it, expect } from 'vitest';
import type { EnemyEntity, GameLocation, LocationEnemy } from '../types';
import type { LocalMapItem } from '../types/item';
import { createLocalMapEvent } from './createLocalMapEvent';
import { twistedMapByRealm } from '../data/items/localMaps/localMaps';
import { twistedRemnant } from '../data/items/tokens/twistedRemnant';

const makeEnemy = (): EnemyEntity =>
  ({
    name: 'Forest Boar',
    image: '',
    imageScale: 1,
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
  }) as EnemyEntity;

const makeLocation = (): GameLocation =>
  ({
    name: 'Test Wilds',
    description: '',
    image: '',
    icon: '',
    screenEffect: 'dust',
    music: 'Forest',
    ambience: 'Forest',
    position: { x: 0, y: 0 },
    size: 'normal',
    unlocks: [],
    realm: 'bodyForging',
    enemies: [
      {
        enemy: makeEnemy(),
        intro: [],
        rarity: 'mundane',
        condition: '1',
      } as LocationEnemy,
    ],
  }) as GameLocation;

const findVictoryDrop = (mapItem: LocalMapItem) => {
  const event = createLocalMapEvent(mapItem, makeLocation());
  expect(event).not.toBeNull();
  const combatStep = event!.steps.find((s) => s.kind === 'combat');
  expect(combatStep).toBeDefined();
  if (combatStep?.kind !== 'combat') return undefined;
  const dropStep = combatStep.victory.find((s) => s.kind === 'dropItem');
  if (dropStep?.kind !== 'dropItem') return undefined;
  return dropStep;
};

describe('createLocalMapEvent - Twisted Map batch reward', () => {
  // The Twisted Map's per-enemy Twisted Remnant drop outpaced its token cost
  // (issue #8515). It was first restructured to a flat 9-remnant batch, but
  // that still dwarfed the rank-1/2 shop costs. The reward now scales by
  // rank so each run nets the player ~50% more remnants than the map costs
  // in starGuild.ts (1/4/6/10 tokens -> 2/6/9/15 remnants).

  it('hands the rank-1 player 2 Twisted Remnants (1 token cost + 50%)', () => {
    const mapItem = twistedMapByRealm.meridianOpening as LocalMapItem;
    const dropStep = findVictoryDrop(mapItem);
    expect(dropStep).toBeDefined();
    expect(dropStep?.count).toBe('2');
    const remnantEntry = dropStep!.items.find((i) => i.item.name === twistedRemnant.name);
    expect(remnantEntry).toBeDefined();
    expect(remnantEntry?.amount).toBe('1');
  });

  it('hands the rank-2 player 6 Twisted Remnants (4 token cost + 50%)', () => {
    const mapItem = twistedMapByRealm.qiCondensation as LocalMapItem;
    const dropStep = findVictoryDrop(mapItem);
    expect(dropStep).toBeDefined();
    expect(dropStep?.count).toBe('6');
  });

  it('hands the rank-3 player 9 Twisted Remnants (6 token cost + 50%)', () => {
    const mapItem = twistedMapByRealm.coreFormation as LocalMapItem;
    const dropStep = findVictoryDrop(mapItem);
    expect(dropStep).toBeDefined();
    expect(dropStep?.count).toBe('9');
  });

  it('hands the rank-4 player 15 Twisted Remnants (10 token cost + 50%)', () => {
    const mapItem = twistedMapByRealm.pillarCreation as LocalMapItem;
    const dropStep = findVictoryDrop(mapItem);
    expect(dropStep).toBeDefined();
    expect(dropStep?.count).toBe('15');
  });

  it('drops a single Twisted Remnant item with amount 1 across all ranks', () => {
    const realms = [
      twistedMapByRealm.meridianOpening,
      twistedMapByRealm.qiCondensation,
      twistedMapByRealm.coreFormation,
      twistedMapByRealm.pillarCreation,
    ] as LocalMapItem[];

    for (const mapItem of realms) {
      const dropStep = findVictoryDrop(mapItem);
      expect(dropStep).toBeDefined();
      const remnantEntry = dropStep!.items.find((i) => i.item.name === twistedRemnant.name);
      expect(remnantEntry).toBeDefined();
      expect(remnantEntry?.amount).toBe('1');
      expect(dropStep!.items).toHaveLength(1);
    }
  });

  it('hands the rank-5 (lifeFlourishing) player a Twisted Remnant batch', () => {
    const mapItem = twistedMapByRealm.lifeFlourishing as LocalMapItem;
    const dropStep = findVictoryDrop(mapItem);
    expect(dropStep).toBeDefined();
    const remnantEntry = dropStep!.items.find((i) => i.item.name === twistedRemnant.name);
    expect(remnantEntry).toBeDefined();
    expect(remnantEntry?.amount).toBe('1');
    expect(Number(dropStep!.count)).toBeGreaterThan(0);
  });
});