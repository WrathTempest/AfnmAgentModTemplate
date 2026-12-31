import { getPhysicalStatValue } from '../util/physicalStatScaling';
import { basePhysicalStats } from '../types/stat';
/** Issue #9208: Meridians effect tracking icon was empty, producing a generic Avatar silhouette. */

import { describe, expect, it } from 'vitest';
import { initCombat } from './combatActions';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const ENEMY_IMAGE = 'images/enemy/portrait.webp';

const makePlayerState = (meridians: number): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Early',
    startingBarrierPercent: getPhysicalStatValue('startBarrier', {
      ...basePhysicalStats,
      meridians,
    }),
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
    image: ENEMY_IMAGE,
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

const makePayload = (playerState: CombatEntity, enemyDef = makeEnemyDef()): CombatState =>
  ({
    player: makePlayer(),
    playerState,
    breakthrough: {},
    enemies: [enemyDef],
    enemyState: createEnemyCombatEntity(enemyDef, {}),
    background: '',
    screenEffect: 'rain',
  }) as unknown as CombatState;

describe('meridian starting barrier icon (issue #9208)', () => {
  it('records the player portrait as the Meridians effect tracking icon', () => {
    const state = initCombat(makePayload(makePlayerState(10)), {}, []);
    const player = state.playerState!;
    const meridianEntry = player.effectTracking?.['Meridians'];

    expect(meridianEntry).toBeDefined();
    expect(meridianEntry?.icon).not.toBe('');
    expect(meridianEntry?.icon).toBe(player.image);
  });

  it('records the enemy portrait as the Meridians effect tracking icon for a character enemy', () => {
    const enemyDef = makeEnemyDef({ isCharacter: true });
    const payload = {
      ...makePayload(makePlayerState(10), enemyDef),
    } as unknown as CombatState;

    const state = initCombat(payload, {}, []);
    const enemy = state.enemyState!;
    const enemyMeridianEntry = enemy.effectTracking?.['Meridians'];

    expect(enemyMeridianEntry).toBeDefined();
    expect(enemyMeridianEntry?.icon).not.toBe('');
    expect(enemyMeridianEntry?.icon).toBe(enemy.image);
  });
});
