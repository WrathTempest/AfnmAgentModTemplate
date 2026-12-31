import { getPhysicalStatValue } from '../util/physicalStatScaling';
import { basePhysicalStats } from '../types/stat';
/**
 * Issue #8828: When the player (Aei Ma) and the enemy both pre-fill barrier
 * from their Meridians at combat start, the combat log emitted the same
 * "Meridians grant X barrier" line for each entity with no indication of which
 * side it belonged to. From the player's perspective the two entries read as
 * duplicates and looked like a bug. The fix names the actor on each entry, and
 * a follow-up review asks that we use the entity's actual name (the player's
 * forename+surname, the enemy's display name, the lifeform/party member's
 * own name) instead of the generic "Player" / "Enemy" / "Party Member"
 * fallback so the player can immediately tell who gained the barrier.
 */

import { describe, expect, it } from 'vitest';
import { initCombat } from './combatActions';
import { resolveEnglish } from '../util/translation';
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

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
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeEnemyDef = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'Test Opponent',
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

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    imageIndex: 0,
    realm: 'meridianOpening',
    realmProgress: 'Early',
    qi: 0,
    hp: 10000,
    sex: 'male',
    forename: 'Aei',
    surname: 'Ma',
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
    ...overrides,
  }) as unknown as PlayerEntity;

const makePayload = (
  playerState: CombatEntity,
  enemyDef: EnemyEntity,
  playerOverrides: Partial<PlayerEntity> = {},
): CombatState =>
  ({
    player: makePlayer(playerOverrides),
    playerState,
    breakthrough: {},
    enemies: [enemyDef],
    enemyState: createEnemyCombatEntity(enemyDef, {}),
    background: '',
    screenEffect: 'rain',
  }) as unknown as CombatState;

const meridianGrantEntries = (combatLog: { path: string; message: unknown }[]) =>
  combatLog
    .filter((e) => e.path === 'combat.init')
    .map((e) => resolveEnglish(e.message as never))
    .filter((m) => /meridian/i.test(m));

describe('meridian starting barrier log differentiation (issue #8828)', () => {
  it('names the actual player and enemy in the meridian barrier entries', () => {
    const enemyDef = makeEnemyDef({ name: 'Beryl the Bold', isCharacter: true });
    const state = initCombat(makePayload(makePlayerState(10), enemyDef), {}, []);

    const grantMessages = meridianGrantEntries(state.combatLog);

    // Sanity: both sides filled, so we must see both messages in the log.
    expect(state.playerState!.stats.barrier).toBeGreaterThan(0);
    expect(state.enemyState!.stats.barrier).toBeGreaterThan(0);
    expect(grantMessages).toHaveLength(2);

    // The two messages must be distinguishable by their actor. The player's
    // reaction to seeing "Meridians grant X barrier" twice (issue #8828) was
    // to think they got barrier twice. The fixed text should name each actor
    // so the two entries cannot be mistaken for duplicates.
    expect(new Set(grantMessages).size).toBe(2);

    // Each entry must name the actor by its actual display name, not the
    // generic "Player" / "Enemy" / "Party Member" fallback. Player forename
    // is "Aei", surname is "Ma"; enemy is "Beryl the Bold".
    expect(grantMessages.some((m) => m.includes('Aei Ma'))).toBe(true);
    expect(grantMessages.some((m) => m.includes('Beryl the Bold'))).toBe(true);
    expect(grantMessages.some((m) => /\bPlayer\b/.test(m))).toBe(false);
    expect(grantMessages.some((m) => /\bEnemy\b/.test(m))).toBe(false);
  });
});
