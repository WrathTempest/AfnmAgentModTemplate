import { getThresholdCombatBuff } from '../util/getThresholdBuffs';
/**
 * Regression tests for issue #8827: barrier pre-filled from meridians at combat
 * start was applied to entity.stats.barrier but never recorded in the entity's
 * effectTracking, so the Combat Results page (which aggregates per-effect
 * barrier contributions from effectTracking) had no row for the meridian
 * contribution. The barrier value was real, but invisible to the post-combat
 * breakdown shown in the victory dialog.
 *
 * The fix: applyMeridianStartingBarrier adds an effectTracking entry for
 * 'Meridians' with the same barrier amount it writes to entity.stats.barrier.
 */

import { describe, expect, it } from 'vitest';
import { initCombat } from './combatActions';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { getStartingBarrier } from '../util/getStartingBarrier';
import { getPhysicalStatValue } from '../util/physicalStatScaling';
import { basePhysicalStats } from '../types/stat';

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
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeEnemyDef = (): EnemyEntity =>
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

const makePayload = (playerState: CombatEntity): CombatState =>
  ({
    player: makePlayer(),
    playerState,
    breakthrough: {},
    enemies: [makeEnemyDef()],
    enemyState: createEnemyCombatEntity(makeEnemyDef(), {}),
    background: '',
    screenEffect: 'rain',
  }) as unknown as CombatState;

const MAX_BARRIER = 10000;
const MERIDIANS = 10;
const EXPECTED_BARRIER = getStartingBarrier(
  getPhysicalStatValue('startBarrier', { ...basePhysicalStats, meridians: MERIDIANS }),
  MAX_BARRIER,
);

describe('meridian starting barrier appears in combat results (#8827)', () => {
  it('records the meridian barrier in the player effectTracking', () => {
    const state = initCombat(makePayload(makePlayerState(MERIDIANS)), {}, []);
    const player = state.playerState!;

    // Sanity: the barrier value itself is unchanged.
    expect(player.stats.barrier).toBe(EXPECTED_BARRIER);

    // The Combat Results page aggregates barrier per effect by reading
    // entity.effectTracking, so the meridian contribution must be there too.
    const tracking = player.effectTracking ?? {};
    const meridianEntry = tracking['Meridians'];
    expect(meridianEntry).toBeDefined();
    expect(meridianEntry?.barrier).toBe(EXPECTED_BARRIER);
  });

  it('converts starting barrier through the same awakening effects', () => {
    const player = makePlayerState(MERIDIANS);
    player.buffs.push(getThresholdCombatBuff('meridians', 'major', 1, 'Ambrosial Meridians').buff);
    const state = initCombat(makePayload(player), {}, []);
    expect(state.playerState?.stats.barrier).toBe(Math.floor(EXPECTED_BARRIER / 2));
    expect(state.playerState?.stats.temphp).toBe(Math.floor(EXPECTED_BARRIER * 0.2));
  });

  it('records the meridian barrier in the enemy effectTracking for a character enemy', () => {
    const enemyDef = {
      ...makeEnemyDef(),
      isCharacter: true,
    } as EnemyEntity;
    const payload = {
      ...makePayload(makePlayerState(MERIDIANS)),
      enemies: [enemyDef],
      enemyState: createEnemyCombatEntity(enemyDef, {}),
    } as unknown as CombatState;

    const state = initCombat(payload, {}, []);
    const enemy = state.enemyState!;

    expect(enemy.stats.barrier).toBeGreaterThan(0);
    const meridianEntry = enemy.effectTracking?.['Meridians'];
    expect(meridianEntry).toBeDefined();
    expect(meridianEntry?.barrier).toBe(enemy.stats.barrier);
  });

  it('does not add a Meridians tracking entry when the player has no meridians', () => {
    const state = initCombat(makePayload(makePlayerState(0)), {}, []);
    const tracking = state.playerState!.effectTracking ?? {};
    expect(tracking['Meridians']).toBeUndefined();
  });
});
