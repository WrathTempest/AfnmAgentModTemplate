/**
 * Regression tests for the issue #7031 fix:
 * "Buff priority doesn't seem to be working correctly".
 *
 * The diagnostic version of this file asserted both bugs were present.
 * With the fix landed, REGRESSION #1 (IS consumed before enemy Blood Echo
 * lands) is gone. REGRESSION #2 (true-damage self-damage bypasses IS) is
 * documented as intended behaviour in the IS tooltip via a True Damage
 * carve-out, and the test asserts that carve-out still applies.
 *
 * Issue summary (Lyeeedar + Discord):
 *   - Blood Echo (priority -3) and Isolation Space (priority -1000) were
 *     interacting incorrectly: "Blood Echo still procs after".
 *   - Reviewer decision after the diagnostic was filed: keep the
 *     true-damage bypass behaviour (game design keeps true damage as the
 *     one thing IS does not zero) and document it via the tooltip.
 *   - Earlier diagnostic tests in this file recorded both behaviours; the
 *     inverted assertions below match the agreed-on contract.
 *
 * Fix architecture:
 *   - REGRESSION #1: `doEndOfRoundBuffs` (`src/combat/roundHandling.ts`)
 *     now runs a Phase 2 over `onRoundLast` (self-negating-at-end buffs
 *     from BOTH combatants) after Phase 1 (normal onRound). IS is
 *     captured automatically because its `onRoundEffects` ends with an
 *     unconditional `negate`, so its protective setupPercent is still in
 *     force when the opponent's Blood Echo lands.
 *   - REGRESSION #2: documented behaviour. The IS `statsTooltip` now
 *     reads "...to 0, except True Damage", and `damageSelf` keeps the
 *     `damageType !== 'true'` skip around the `setupPercent` block.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { doEndOfRoundBuffs } from '../roundHandling';
import { bloodEcho } from '../../data/techniques/blood/bloodEcho';
import { bloodCorruption } from '../../data/techniques/blood/blood';
import { isolationSpace } from '../../data/techniques/none/starObservers/rank4/isolationSpace';
import { isSelfNegatingRoundBuff } from '../../util/buffIndexes';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 1_000_000;
const POWER = 10_000;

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
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: POWER, ...overrideStats },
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

const makeEnemy = (buffs: Buff[] = []): CombatEntity => makeEntity(buffs, {}, 'Enemy');

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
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

const makeBloodEchoInstance = (stacks: number): Buff =>
  ({
    ...bloodEcho,
    stacks,
    priority: bloodEcho.priority,
  }) as Buff;

const makeBloodCorruptionInstance = (stacks: number): Buff =>
  ({
    ...bloodCorruption,
    stacks,
    priority: bloodCorruption.priority,
  }) as Buff;

const makeIsolationSpaceInstance = (): Buff => {
  // The isolationSpace technique applies this buff to self via buffSelf.
  // We construct an instance that mirrors the inner buff definition.
  const innerBuff = (isolationSpace.effects?.[0] as { buff: Buff }).buff;
  return {
    ...innerBuff,
    stacks: 1,
  } as Buff;
};

const enemyHp = (state: CurrentCombatState): number => state.enemyState!.stats.hp;
const playerHp = (state: CurrentCombatState): number => state.playerState!.stats.hp;
const playerHasIsolatedSpace = (state: CurrentCombatState): boolean =>
  state.playerState!.buffs.some((b) => b.name === 'Isolated Space');

describe('Buff priority ordering (issue #7031)', () => {
  it('compareBuffPriority orders Blood Echo (higher priority) before Isolated Space (lower priority)', async () => {
    const { compareBuffPriority } = await import('../../util/compareBuffPriority');
    const ordered = [makeIsolationSpaceInstance(), makeBloodEchoInstance(5)].sort(
      compareBuffPriority,
    );
    expect(ordered[0].name).toBe('Blood Echo');
    expect(ordered[1].name).toBe('Isolated Space');
  });
});

describe('Blood Echo + Isolated Space end-of-round (issue #7031)', () => {
  it('WORKS: SOURCE case (both on player) - IS zeroes Blood Echo outgoing damage via setupPercent', () => {
    // The author's comment "Run last so other end of round effects are blocked
    // while active" works for this case. Blood Echo runs at priority -3
    // (first) and IS's setupPercent 0 is still on the player when the damage
    // is applied. IS consumes itself afterwards.
    const player = makeEntity([makeBloodEchoInstance(5), makeIsolationSpaceInstance()]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    const hpBefore = enemyHp(state);
    expect(playerHasIsolatedSpace(state)).toBe(true);

    doEndOfRoundBuffs(state);

    const hpAfter = enemyHp(state);
    expect(hpAfter).toBe(hpBefore);
  });

  it('REGRESSION #1: TARGET case (enemy Blood Echo, player IS) - damage is blocked', () => {
    // With the fix, IS (priority -1000) is auto-captured into the onRoundLast
    // bucket via `isSelfNegatingRoundBuff` (last onRoundEffects entry is an
    // unconditional `negate`). It now runs AFTER the enemy's Blood Echo, so
    // setupPercent is still in force when the hit lands. The player should
    // not lose HP this round.
    const player = makeEntity([makeIsolationSpaceInstance()]);
    const enemy = makeEnemy([makeBloodEchoInstance(5)]);
    const state = makeCombatState(player, enemy);

    const hpBefore = playerHp(state);
    expect(playerHasIsolatedSpace(state)).toBe(true);

    doEndOfRoundBuffs(state);

    const hpAfter = playerHp(state);
    expect(hpAfter).toBe(hpBefore);
  });

  it('run-last bucket: IS is captured by isSelfNegatingRoundBuff', () => {
    const is = makeIsolationSpaceInstance();
    expect(is.onRoundEffects?.at(-1)?.kind).toBe('negate');
    expect(isSelfNegatingRoundBuff(is)).toBe(true);

    // Blood Echo's last onRoundEffects entry is a conditional multiply, not
    // an unconditional negate, so it is not captured.
    const echo = makeBloodEchoInstance(5);
    expect(isSelfNegatingRoundBuff(echo)).toBe(false);
  });

  it('SANITY: without Isolated Space, Blood Echo deals end-of-round damage to the enemy', () => {
    const player = makeEntity([makeBloodEchoInstance(5)]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    const hpBefore = enemyHp(state);

    doEndOfRoundBuffs(state);

    const hpAfter = enemyHp(state);
    expect(hpAfter).toBeLessThan(hpBefore);
  });

  it('Isolated Space self-application still happens at end of round', () => {
    const player = makeEntity([makeBloodEchoInstance(5), makeIsolationSpaceInstance()]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(playerHasIsolatedSpace(state)).toBe(true);

    doEndOfRoundBuffs(state);

    expect(playerHasIsolatedSpace(state)).toBe(false);

    const fractured = state.playerState!.buffs.find((b) => b.name === 'Fractured Space');
    expect(fractured).toBeDefined();
    expect(fractured!.stacks).toBe(3);
  });
});

describe('Blood Corruption true-damage self-damage bypasses IS (intended carve-out)', () => {
  it('REGRESSION #2: Blood Corruption self-damage (true) still lands while Isolated Space is active', () => {
    // True damage is the documented carve-out of Isolated Space's
    // `setupPercent: 0` modifier. The IS `statsTooltip` reads:
    // "Reduce taken damage and inflicted effects (Damage, Barrier,
    // Healing) to 0, except True Damage". `damageSelf` keeps the
    // `damageType !== 'true'` skip around the `setupPercent` block, so
    // a true-damage self-cost (e.g. Eternal Immolation HP cost, Blood
    // Corruption self-damage) still lands on the source even while IS
    // is active. This test pins that contract.
    const player = makeEntity([makeBloodCorruptionInstance(5), makeIsolationSpaceInstance()]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    const hpBefore = playerHp(state);
    expect(playerHasIsolatedSpace(state)).toBe(true);

    doEndOfRoundBuffs(state);

    const hpAfter = playerHp(state);
    expect(hpAfter).toBeLessThan(hpBefore);
  });
});
