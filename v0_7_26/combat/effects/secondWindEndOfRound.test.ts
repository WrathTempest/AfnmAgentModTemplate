/**
 * Regression test for issue #7125:
 * "Buff never falls off making him unkillable".
 *
 * The bug: when a self-negating-at-end buff like Second Wind (the 100% DR
 * buff granted by endureDefeat after Twisted Revival) is the ONLY
 * round-end effect on either combatant, the end-of-round buff step was
 * skipped entirely. `hasRoundBuffs` in `roundHandling.ts` only consulted
 * the `onRound` bucket, and the call site in `combatActions.ts` only
 * checked `onRound` for the end-of-round step. Self-negating buffs are
 * routed to the dedicated `onRoundLast` bucket by `isSelfNegatingRoundBuff`
 * (so Phase 1 in `doEndOfRoundBuffs` cannot consume them early), so they
 * were silently never processed: Second Wind persisted forever, the
 * enemy took zero damage, and the fight became unwinnable.
 *
 * The fix:
 *   - `hasRoundBuffs` now accepts `'onRoundLast'` (typed).
 *   - The `case 'buffs'` step in `combatActions.ts` also checks both
 *     combatants' `onRoundLast` buckets before deciding to short-circuit.
 *
 * These tests pin that contract end-to-end: the gate logic that
 * `combatActions.ts` runs around `doEndOfRoundBuffs` must return true
 * when only a self-negating buff is present, and `doEndOfRoundBuffs`
 * must actually consume it.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { doEndOfRoundBuffs, hasRoundBuffs } from '../roundHandling';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 1_000_000;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[],
  overrideStats: Partial<CombatStatsMap> = {},
  entityType: 'Player' | 'Enemy' = 'Player',
): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 10_000, ...overrideStats },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makePlayer = (buffs: Buff[] = []): CombatEntity =>
  makeEntity(buffs, {}, 'Player');
const makeEnemy = (buffs: Buff[] = []): CombatEntity => makeEntity(buffs, {}, 'Enemy');

const makeCombatState = (
  player: CombatEntity,
  enemy: CombatEntity,
): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

// Mirror of the Second Wind buff created by endureDefeat
// (src/combat/effects/endureDefeat.ts). Single onRoundEffects entry is an
// unconditional `negate`, so `isSelfNegatingRoundBuff` routes it to the
// `onRoundLast` bucket rather than `onRound`.
const makeSecondWindInstance = (): Buff =>
  ({
    name: 'Second Wind',
    canStack: false,
    stats: {
      dr: { value: 100, stat: undefined },
    },
    onRoundEffects: [{ kind: 'negate' }],
    stacks: 1,
  }) as Buff;

const enemyHasSecondWind = (state: CurrentCombatState): boolean =>
  state.enemyState!.buffs.some((b) => b.name === 'Second Wind');

/**
 * Mirrors the gate in combatActions.ts `case 'buffs'`. Before the fix the
 * call site only checked `onRound` and so short-circuited to no-op whenever
 * a self-negating buff was the only end-of-round effect. That is the bug.
 */
const endOfRoundGateShouldFire = (state: CurrentCombatState): boolean =>
  hasRoundBuffs(state.playerState, 'onRound') ||
  hasRoundBuffs(state.enemyState, 'onRound') ||
  hasRoundBuffs(state.playerState, 'onRoundLast') ||
  hasRoundBuffs(state.enemyState, 'onRoundLast');

describe('Second Wind end-of-round removal (issue #7125)', () => {
  it('REGRESSION: end-of-round gate fires when only a self-negating buff is present', () => {
    // Before the fix, combatActions.ts only checked `onRound`. Second Wind
    // is routed to `onRoundLast` by isSelfNegatingRoundBuff, so the gate
    // would short-circuit and doEndOfRoundBuffs would never run. Second
    // Wind would stay in place indefinitely and the enemy would be at a
    // permanent 100% DR.
    const player = makePlayer();
    const enemy = makeEnemy([makeSecondWindInstance()]);
    const state = makeCombatState(player, enemy);

    expect(endOfRoundGateShouldFire(state)).toBe(true);
  });

  it('REGRESSION: doEndOfRoundBuffs removes Second Wind even when no other onRound buffs exist', () => {
    // End-to-end check: with only Second Wind on the enemy, doEndOfRoundBuffs
    // must still consume it.
    const player = makePlayer();
    const enemy = makeEnemy([makeSecondWindInstance()]);
    const state = makeCombatState(player, enemy);

    expect(enemyHasSecondWind(state)).toBe(true);

    doEndOfRoundBuffs(state);

    expect(enemyHasSecondWind(state)).toBe(false);
  });
});
