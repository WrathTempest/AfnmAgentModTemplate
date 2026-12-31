import { describe, expect, test, beforeAll } from 'vitest';
import { barrier } from './barrier';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Lifeform',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 0, maxhp: 1000, power: 100, ...overrideStats },
    stance: { name: 'test', techniques: [] },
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

describe('barrier() - dead target guard (issue #6447)', () => {
  // Bug report: a dead lifeform (pet) added to the player's party could still
  // receive barrier from a player technique's barrier effect (e.g. "barrier
  // self + allies"). The barrier pipeline should skip dead entities when the
  // barrier is being directed at someone other than the caster, mirroring the
  // existing heal() resurrection guard so a dead pet cannot stockpile
  // barrier that becomes available the instant it is resurrected.
  // Self barrier (source === target) is intentionally allowed.

  test('does not give barrier to an entity at exactly 0 HP when targeted by another', () => {
    const dead = makeEntity({ hp: 0, maxhp: 1000, maxbarrier: 5000 });
    const caster = makeEntity({ hp: 1000, maxhp: 1000, maxbarrier: 5000 });
    const combatState = makeCombatState(caster, dead);

    barrier(
      500,
      dead,
      caster,
      { maxhp: 1000, maxbarrier: 5000, power: 100, critchance: 0, critmultiplier: 1 },
      'Barrier',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.barrier).toBe(0);
  });

  test('does not give barrier to an entity at negative HP when targeted by another', () => {
    const dead = makeEntity({ hp: -250, maxhp: 1000, maxbarrier: 5000 });
    const caster = makeEntity({ hp: 1000, maxhp: 1000, maxbarrier: 5000 });
    const combatState = makeCombatState(caster, dead);

    barrier(
      500,
      dead,
      caster,
      { maxhp: 1000, maxbarrier: 5000, power: 100, critchance: 0, critmultiplier: 1 },
      'Barrier',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.barrier).toBe(0);
  });

  test('does not push a tracked-barrier message for a dead target of another caster', () => {
    const dead = makeEntity({ hp: 0, maxhp: 1000, maxbarrier: 5000 });
    const caster = makeEntity({ hp: 1000, maxhp: 1000, maxbarrier: 5000 });
    const combatState = makeCombatState(caster, dead);

    barrier(
      500,
      dead,
      caster,
      { maxhp: 1000, maxbarrier: 5000, power: 100, critchance: 0, critmultiplier: 1 },
      'Barrier',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.messages.length).toBe(0);
  });

  test('allows a self barrier on a dead caster (source === target)', () => {
    const dead = makeEntity({ hp: 0, maxhp: 1000, maxbarrier: 5000 });
    const combatState = makeCombatState(dead, dead);

    barrier(
      500,
      dead,
      dead,
      { maxhp: 1000, maxbarrier: 5000, power: 100, critchance: 0, critmultiplier: 1 },
      'Barrier',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.barrier).toBeGreaterThan(0);
  });

  test('still gives barrier to a living entity normally', () => {
    const alive = makeEntity({ hp: 100, maxhp: 1000, maxbarrier: 5000 });
    const enemy = makeEntity({ hp: 1000, maxhp: 1000, maxbarrier: 5000 });
    const combatState = makeCombatState(alive, enemy);

    barrier(
      500,
      alive,
      enemy,
      { maxhp: 1000, maxbarrier: 5000, power: 100, critchance: 0, critmultiplier: 1 },
      'Barrier',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(alive.stats.barrier).toBe(500);
  });
});
/**
 * The barrier AMOUNT pipeline and the overmax gain curve.
 *
 * names the assertion to read here.
 */
describe('barrier: the amount pipeline', () => {
  /** Gives barrier to a living entity and reports what it actually gained. */
  const gain = (
    amount: number,
    opts: {
      stats?: Partial<CombatStatsMap>;
      variables?: Record<string, number>;
      setupPercent?: number;
      scalesOffPower?: boolean;
    } = {},
  ): number => {
    const self = makeEntity({ hp: 1000, maxbarrier: 5000, ...(opts.stats ?? {}) });
    if (opts.setupPercent !== undefined) {
      self.buffs = [
        {
          name: 'Setup',
          icon: 'icon',
          canStack: true,
          stats: undefined,
          stacks: 1,
          setupPercent: opts.setupPercent,
        },
      ];
    }
    const before = self.stats.barrier;
    barrier(
      amount,
      self,
      self,
      { critchance: 0, critmultiplier: 0, ...(opts.variables ?? {}) },
      'Barrier',
      undefined,
      undefined,
      makeCombatState(self, self),
      [],
      undefined,
      'p',
      opts.scalesOffPower ?? true,
    );
    return self.stats.barrier - before;
  };

  test('rounds flat barrier gains down to whole points', () => {
    expect(gain(0.99, { scalesOffPower: false })).toBe(0);
    expect(gain(1.99, { scalesOffPower: false })).toBe(1);
  });

  test('adds the full amount below max barrier (case 1)', () => {
    expect(gain(500)).toBe(500);
  });

  test('clamps a negative amount to zero (case 2)', () => {
    expect(gain(-100)).toBe(0);
  });

  test('fills exactly to max without scaling (case 3)', () => {
    expect(gain(100, { stats: { maxbarrier: 100 } })).toBe(100);
  });

  test('applies diminishing returns past max (case 4)', () => {
    expect(gain(200, { stats: { maxbarrier: 100 } })).toBe(151);
  });

  test('scales from the current overmax position (case 5)', () => {
    expect(gain(100, { stats: { maxbarrier: 100, barrier: 100 } })).toBe(51);
    expect(gain(100, { stats: { maxbarrier: 100, barrier: 150 } })).toBe(22);
    expect(gain(100, { stats: { maxbarrier: 100, barrier: 200 } })).toBe(8);
  });

  test('strongly discounts a burst that previously reached ten times max barrier', () => {
    expect(gain(5050, { stats: { maxbarrier: 100 } })).toBe(300);
  });

  test('treats a zero max barrier as 1, so gains collapse hard (case 6)', () => {
    expect(gain(50, { stats: { maxbarrier: 0 } })).toBe(2);
  });

  test('applies barrierBoost as a percentage (case 7)', () => {
    expect(gain(100, { variables: { barrierBoost: 50 } })).toBe(150);
  });

  test('tracks the barrier gained after overmax scaling', () => {
    const self = makeEntity({ maxbarrier: 100, barrier: 100 });
    barrier(
      100,
      self,
      self,
      { critchance: 0, critmultiplier: 0 },
      'Barrier',
      undefined,
      undefined,
      makeCombatState(self, self),
      [],
      undefined,
      'p',
      false,
    );

    expect(self.effectTracking.Barrier.barrier).toBe(51);
  });

  test('applies the setup percent, floored (case 8)', () => {
    // 101 * 0.5 = 50.5 -> 50.
    expect(gain(101, { setupPercent: 0.5 })).toBe(50);
  });

  test('skips crit and barrierBoost when it does not scale off power (case 9)', () => {
    // How heal() dispatches overheal-derived barrier.
    expect(gain(100, { variables: { barrierBoost: 50 }, scalesOffPower: false })).toBe(100);
  });

  test('still applies the setup percent when it does not scale off power (case 10)', () => {
    expect(gain(100, { setupPercent: 0.5, scalesOffPower: false })).toBe(50);
  });

  test('refuses a dead entity targeted by another, but allows self barrier (case 11)', () => {
    const dead = makeEntity({ hp: 0, maxbarrier: 5000 });
    const caster = makeEntity({ hp: 1000, maxbarrier: 5000 });
    const run = (self: CombatEntity, at: CombatEntity) =>
      barrier(
        500,
        self,
        at,
        { critchance: 0, critmultiplier: 0 },
        'Barrier',
        undefined,
        undefined,
        makeCombatState(caster, dead),
        [],
        undefined,
        'p',
        false,
      );
    run(dead, caster);
    expect(dead.stats.barrier).toBe(0);
    run(dead, dead);
    expect(dead.stats.barrier).toBe(500);
  });

  test('runs AMPLIFIERS even when it does not scale off power (case 12)', () => {
    // The amplifier stage sits outside the scalesOffPower gate on purpose, so
    // heal()'s overheal-derived barrier is still amplified by a Mirrored buff.
    // Contrast case 9, where barrierBoost is skipped under the same flag.
    const self = makeEntity({ hp: 1000, maxbarrier: 5000 });
    self.buffs = [
      {
        name: 'Mirrored',
        icon: 'icon',
        canStack: true,
        stats: undefined,
        stacks: 1,
        techniqueAmplifierEffects: [
          { amplifier: { stat: undefined, value: 2 }, appliesTo: ['barrier'] },
        ],
      },
    ] as unknown as Buff[];
    barrier(
      100,
      self,
      self,
      { critchance: 0, critmultiplier: 0 },
      'Barrier',
      undefined,
      undefined,
      makeCombatState(self, self),
      [],
      undefined,
      'p',
      false,
    );
    expect(self.stats.barrier).toBe(200);
  });
});
