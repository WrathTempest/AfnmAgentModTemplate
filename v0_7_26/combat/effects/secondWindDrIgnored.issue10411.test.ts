/**
 * Regression test for issue #10411: Failsafe Protocol's Second Wind is ignored
 * by Formation:Blade / Formation:Bead damage (and other onRound damage).
 *
 * The sequence: the player's HP falls to 0 mid-round, `endureDefeat` runs
 * Failsafe Protocol, the player is revived to 25% maxhp and granted a
 * Second Wind buff (dr = 100). On the SAME round, the enemy fires its
 * Formation:Blade / Formation:Bead damage. That damage must be reduced to 0
 * by Second Wind's 100% DR; instead the screenshot showed only the player's
 * 9% base DR applied, killing the revived player before the round ended.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { dealDamage } from './dealDamage';
import { endureDefeat } from './endureDefeat';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import {
  beginStatSnapshotScope,
  endStatSnapshotScope,
} from '../../util/statSnapshotScope';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<CombatStatsMap> = {}, buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: '',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  stats: { ...zeroStats(), hp: 1_000_000, maxhp: 1_000_000, dr: 9, ...overrides },
  stance: { name: '', techniques: [] },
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
});

const state = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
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

const endurer = (endurePercent: number): Buff =>
  ({
    name: 'Failsafe Protocol',
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    endurePercent,
  }) as unknown as Buff;

describe('Second Wind 100% DR is honored by subsequent same-round damage (issue #10411)', () => {
  it('a normal-damage hit against a Second Wind target deals 0 damage', () => {
    const target = makeEntity({}, [makeSecondWindInstance()]);
    const source = makeEntity({ power: 50_000_000 }, []);
    const before = target.stats.hp;

    dealDamage(
      100_000,
      {},
      source,
      target,
      [],
      undefined,
      undefined,
      undefined,
      state(target, source),
      undefined,
      [],
      [],
      undefined,
      'p',
    );

    expect(target.stats.hp).toBe(before);
  });

  it('Second Wind granted by endureDefeat inside a snapshot scope gives 100% DR to the next hit in the same scope', () => {
    // Simulates the exact sequence from the issue: the enemy fires a
    // technique that opens a snapshot scope, knocks the player below 0 HP,
    // endureDefeat grants Second Wind, then a SECOND hit lands in the same
    // technique (Formation:Blade's triggered damage). Before the fix, the
    // second hit ignored Second Wind's 100% DR.
    beginStatSnapshotScope();
    try {
      const player = makeEntity({ dr: 9 }, [endurer(0.25)]);
      const source = makeEntity({ power: 50_000_000 }, []);

      dealDamage(
        100_000_000_000,
        {},
        source,
        player,
        [],
        undefined,
        undefined,
        undefined,
        state(player, source),
        undefined,
        [],
        [],
        undefined,
        'p',
      );

      expect(player.buffs.some((b) => b.name === 'Second Wind')).toBe(true);
      expect(player.stats.hp).toBeGreaterThan(0);

      // Deliberately no markStatSnapshotBoundary between the two hits:
      // executeTechnique only bumps between EFFECTS, so the boundary
      // separating triggered sub-hits in the same effect must come from
      // endureDefeat itself. Without the fix this test would see stale
      // dr and fail.

      const hpAfterRevive = player.stats.hp;

      dealDamage(
        100_000,
        {},
        source,
        player,
        [],
        undefined,
        undefined,
        undefined,
        state(player, source),
        undefined,
        [],
        [],
        undefined,
        'p',
      );

      expect(player.stats.hp).toBe(hpAfterRevive);
    } finally {
      endStatSnapshotScope();
    }
  });
});

const makeSecondWindInstance = (): Buff =>
  ({
    name: 'Second Wind',
    icon: '',
    canStack: false,
    stats: { dr: { value: 100, stat: undefined } },
    onRoundEffects: [{ kind: 'negate' }],
    stacks: 1,
  }) as unknown as Buff;
