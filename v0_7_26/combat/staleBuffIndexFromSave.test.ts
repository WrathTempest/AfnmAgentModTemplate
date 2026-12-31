/**
 * `state.combat` is persisted, so `playerState`, `enemyState` and any
 * `preconfiguredCombatEntity` on an `EnemyEntity` are written to the save file
 * with whatever runtime caches were attached at the time, `_buffIndexes` among
 * them. JSON is not a valid carrier for that index:
 *
 *  - its buckets hold direct references into `entity.buffs`, and a round trip
 *    turns every one of them into a detached copy;
 *  - an index written before a bucket existed comes back without the key, and
 *    `createBuff` iterating `getBuffIndexes(entity).interceptBuff` throws
 *    "is not iterable" the moment combat starts.
 *
 * Both entry points therefore drop the runtime caches before the entity is used.
 */

import { describe, expect, it } from 'vitest';
import { initCombat } from './combatActions';
import { martyredZealTalisman } from '../data/items/talisman/martyredZealTalisman';
import { combatStatIndex, combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { Buff } from '../types/buff';
import type { BuffIndexes } from '../types/buffIndexes';
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { getBuffIndexes } from '../util/buffIndexes';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makePlayerState = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 10000, maxhp: 10000, maxbarrier: 10000, power: 100 },
    stance: { name: 'test', techniques: [] },
    stances: [],
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeEnemyDef = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'dummy',
    image: 'img',
    imageScale: 1,
    realm: 'meridianOpening',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [{ name: 's', techniques: [] }],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  }) as unknown as EnemyEntity;

const makePlayer = (): PlayerEntity =>
  ({
    imageIndex: 0,
    realm: 'meridianOpening',
    realmProgress: 'Early',
    qi: 0,
    hp: 10000,
    sex: 'male',
    forename: 'Test',
    surname: '',
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: { pillsPerRound: 1, lifespan: 100, age: 20 },
    affinities: { weapon: 0, blood: 0, fist: 0, celestial: 0, cloud: 0, blossom: 0, none: 0 },
    stances: [],
    knownTechniques: [],
    reputation: {},
    talismans: [],
    artefacts: [],
    destiny: [],
    background: [],
    craftingLoadout: [],
    craftingTechniques: [],
  }) as unknown as PlayerEntity;

const makePayload = (enemyDef: EnemyEntity, enemyState: CombatEntity): CombatState =>
  ({
    player: makePlayer(),
    playerState: makePlayerState(),
    breakthrough: {},
    enemies: [enemyDef],
    enemyState,
    background: '',
    screenEffect: 'rain',
  }) as unknown as CombatState;

/** A buff carrying a stat contribution, so it lands in a `byStat` bucket. */
const statBuff = (): Buff => ({
  name: 'Test Vigour',
  icon: '',
  canStack: true,
  stats: { power: { value: 5, stat: undefined } },
  stacks: 1,
});

/** What a save file does to an entity: serialise it, read it back. */
const roundTripThroughSave = (entity: CombatEntity): CombatEntity =>
  JSON.parse(JSON.stringify(entity)) as CombatEntity;

/**
 * The entity as a save written before the `interceptBuff` bucket existed holds
 * it: a full index minus that one key.
 */
const stripInterceptBuffBucket = (entity: CombatEntity): void => {
  const legacy: Omit<BuffIndexes, 'interceptBuff'> & { interceptBuff?: Buff[] } = {
    ...entity._buffIndexes!,
  };
  delete legacy.interceptBuff;
  entity._buffIndexes = legacy as BuffIndexes;
};

describe('runtime buff index carried in from a save', () => {
  it('starts combat when the persisted index predates the interceptBuff bucket', () => {
    // The talisman's buff is applied by initialiseEnemyCombatEquipment, which is
    // the createBuff call that reads the interceptBuff bucket.
    const enemyDef = makeEnemyDef({ talismans: [{ name: martyredZealTalisman.name }] });
    const enemyState = createEnemyCombatEntity(enemyDef, {});
    enemyState.buffs.push(statBuff());
    getBuffIndexes(enemyState);

    const persisted = roundTripThroughSave(enemyState);
    stripInterceptBuffBucket(persisted);
    expect(persisted._buffIndexes!.interceptBuff).toBeUndefined();

    const state = initCombat(makePayload(enemyDef, persisted), {}, []);

    const rebuilt = getBuffIndexes(state.enemyState!);
    expect(rebuilt.interceptBuff).toEqual([]);
    expect(state.enemyState!.buffs.some((b) => b.name === 'Martyred Zeal')).toBe(true);
  });

  it('rebuilds the index against the live buff list rather than the serialised copies', () => {
    // No equipment on this enemy, so nothing inside combat start mutates the buff
    // set: only the explicit invalidation can drop the index carried in.
    const enemyDef = makeEnemyDef();
    const enemyState = createEnemyCombatEntity(enemyDef, {});
    enemyState.buffs.push(statBuff());
    getBuffIndexes(enemyState);

    const persisted = roundTripThroughSave(enemyState);
    // A round trip is enough on its own to detach the index from the buff list.
    expect(persisted._buffIndexes!.byStat[combatStatIndex.power]![0]).not.toBe(persisted.buffs[0]);

    const state = initCombat(makePayload(enemyDef, persisted), {}, []);

    const enemy = state.enemyState!;
    const powerBuffs = getBuffIndexes(enemy).byStat[combatStatIndex.power] ?? [];
    expect(powerBuffs.length).toBeGreaterThan(0);
    for (const buff of powerBuffs) {
      expect(enemy.buffs).toContain(buff);
    }
  });

  it('drops the index off a preconfigured combat entity', () => {
    const enemyState = createEnemyCombatEntity(makeEnemyDef(), {});
    enemyState.buffs.push(statBuff());
    getBuffIndexes(enemyState);

    const persisted = roundTripThroughSave(enemyState);
    stripInterceptBuffBucket(persisted);

    const built = createEnemyCombatEntity(
      makeEnemyDef({ preconfiguredCombatEntity: persisted }),
      {},
    );

    expect(built._buffIndexes).toBeUndefined();
    expect(getBuffIndexes(built).interceptBuff).toEqual([]);
  });
});
