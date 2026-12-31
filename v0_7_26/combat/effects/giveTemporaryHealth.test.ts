import { describe, expect, test, beforeAll } from 'vitest';
import { giveTemporaryHealth } from './giveTemporaryHealth';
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

describe('giveTemporaryHealth() - dead target guard (issue #6447)', () => {
  // Bug report: a dead lifeform (pet) added to the player's party could still
  // receive temporary HP from a player technique's temp HP effect (e.g. "temp
  // HP self + allies"). The temp HP pipeline should skip dead entities when
  // the temp HP is being directed at someone other than the caster, mirroring
  // the existing heal() resurrection guard so a dead pet cannot stockpile
  // temp HP that becomes available the instant it is resurrected.
  // Self temp HP (source === target) is intentionally allowed.

  test('does not give temp HP to an entity at exactly 0 HP when targeted by another', () => {
    const dead = makeEntity({ hp: 0, maxhp: 1000 });
    const caster = makeEntity({ hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(caster, dead);

    giveTemporaryHealth(
      500,
      dead,
      caster,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Temp HP',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.temphp).toBe(0);
  });

  test('does not give temp HP to an entity at negative HP when targeted by another', () => {
    const dead = makeEntity({ hp: -250, maxhp: 1000 });
    const caster = makeEntity({ hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(caster, dead);

    giveTemporaryHealth(
      500,
      dead,
      caster,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Temp HP',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.temphp).toBe(0);
  });

  test('does not push a tracked-temp-hp message for a dead target of another caster', () => {
    const dead = makeEntity({ hp: 0, maxhp: 1000 });
    const caster = makeEntity({ hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(caster, dead);

    giveTemporaryHealth(
      500,
      dead,
      caster,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Temp HP',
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

  test('allows self temp HP on a dead caster (source === target)', () => {
    const dead = makeEntity({ hp: 0, maxhp: 1000 });
    const combatState = makeCombatState(dead, dead);

    giveTemporaryHealth(
      500,
      dead,
      dead,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Temp HP',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.temphp).toBeGreaterThan(0);
  });

  test('still gives temp HP to a living entity normally', () => {
    const alive = makeEntity({ hp: 100, maxhp: 1000 });
    const enemy = makeEntity({ hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(alive, enemy);

    giveTemporaryHealth(
      500,
      alive,
      enemy,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Temp HP',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(alive.stats.temphp).toBe(500);
  });
});
/**
 * The temporary-health AMOUNT pipeline and the max-HP cap.
 *
 * Rust failure names the assertion to read here.
 */
describe('giveTemporaryHealth: the amount pipeline', () => {
  /** Grants temp health to a living entity and reports what it actually gained. */
  const gain = (
    amount: number,
    opts: {
      stats?: Partial<CombatStatsMap>;
      variables?: Record<string, number>;
      setupPercent?: number;
      scalesOffPower?: boolean;
    } = {},
  ): number => {
    const self = makeEntity({ hp: 1000, ...(opts.stats ?? {}) });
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
    const before = self.stats.temphp;
    giveTemporaryHealth(
      amount,
      self,
      self,
      { critchance: 0, critmultiplier: 0, ...(opts.variables ?? {}) },
      'Temp',
      undefined,
      undefined,
      makeCombatState(self, self),
      [],
      undefined,
      'p',
      opts.scalesOffPower ?? true,
    );
    return self.stats.temphp - before;
  };

  test('adds the full amount below max HP (case 1)', () => {
    expect(gain(500)).toBe(500);
  });

  test('clamps a negative amount to zero (case 2)', () => {
    expect(gain(-100)).toBe(0);
  });

  test('caps the total at max HP, not at the amount (case 3)', () => {
    // maxhp 1000, already holding 900: only 100 of the 500 lands.
    expect(gain(500, { stats: { temphp: 900 } })).toBe(100);
  });

  test('gains nothing when already at the cap (case 4)', () => {
    expect(gain(500, { stats: { temphp: 1000 } })).toBe(0);
  });

  test('applies temphpBoost as a percentage (case 5)', () => {
    expect(gain(100, { variables: { temphpBoost: 50 } })).toBe(150);
  });

  test('clamps a negative temphpBoost at zero instead of removing temp health', () => {
    expect(gain(100, { variables: { temphpBoost: -150 } })).toBe(0);
    expect(gain(100, { stats: { temphp: 250 }, variables: { temphpBoost: -150 } })).toBe(0);
  });

  test('skips crit and temphpBoost when it does not scale off power (case 6)', () => {
    // How heal() dispatches vital-overheal-derived temp health.
    expect(gain(100, { variables: { temphpBoost: 50 }, scalesOffPower: false })).toBe(100);
  });

  test('IGNORES the setup percent, unlike heal and barrier (case 7)', () => {
    // giveTemporaryHealth has no setupPercent stage at all. A setup buff that
    // halves heals and barriers leaves temp health untouched.
    expect(gain(100, { setupPercent: 0.5 })).toBe(100);
  });

  test('refuses a dead entity targeted by another, but allows self (case 8)', () => {
    const dead = makeEntity({ hp: 0 });
    const caster = makeEntity({ hp: 1000 });
    const run = (self: CombatEntity, at: CombatEntity) =>
      giveTemporaryHealth(
        500,
        self,
        at,
        { critchance: 0, critmultiplier: 0 },
        'Temp',
        undefined,
        undefined,
        makeCombatState(caster, dead),
        [],
        undefined,
        'p',
        false,
      );
    run(dead, caster);
    expect(dead.stats.temphp).toBe(0);
    run(dead, dead);
    expect(dead.stats.temphp).toBe(500);
  });

  test('runs amplifiers INSIDE the scalesOffPower gate, unlike barrier (case 9)', () => {
    // barrier() runs its amplifier outside the gate so overheal-derived barrier
    // is still amplified. This one is inside, so vital-overheal-derived temp
    // health is NOT.
    const amped = (scalesOffPower: boolean) => {
      const self = makeEntity({ hp: 1000 });
      self.buffs = [
      {
        name: 'Mirrored',
        icon: 'icon',
        canStack: true,
        stats: undefined,
        stacks: 1,
        techniqueAmplifierEffects: [
          { amplifier: { stat: undefined, value: 2 }, appliesTo: ['tempHealth'] },
        ],
      },
      ] as unknown as Buff[];
      giveTemporaryHealth(
        100,
        self,
        self,
        { critchance: 0, critmultiplier: 0 },
        'Temp',
        undefined,
        undefined,
        makeCombatState(self, self),
        [],
        undefined,
        'p',
        scalesOffPower,
      );
      return self.stats.temphp;
    };
    expect(amped(false)).toBe(100);
    expect(amped(true)).toBe(200);
  });
});
