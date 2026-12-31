/**
 * Tests for getVariablesFromEntity — the function that computes all combat
 * variables (stats, buff stacks, weakness penalty, guardian health, etc.)
 * from a CombatEntity.
 */

import { describe, it, expect } from 'vitest';
import { alliedFormationBuff } from '../data/techniques/none/starObservers/rank5/alliedFormation';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import type { CombatStatsMap } from '../types/stat';
import { combatStatistics } from '../types/stat';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import {
  beginStatSnapshotScope,
  endStatSnapshotScope,
  markStatSnapshotBoundary,
} from './statSnapshotScope';
import { invalidateEntityHash } from './combatEntityHash';
import { evalExp } from './evalExpNoFloor';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let entitySeed = 1000;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/** Creates a minimal CombatEntity. Each call uses a unique power value to
 *  avoid hash collisions in the module-level LRU cache. */
const makeEntity = (
  statOverrides: Partial<CombatStatsMap> = {},
  buffs: Buff[] = [],
): CombatEntity => {
  const uniqueSeed = entitySeed++;
  return {
    entityType: 'Player',
    image: `img_${uniqueSeed}`,
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), power: uniqueSeed, ...statOverrides },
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
  };
};

const makeBuff = (name: string, stacks: number, overrides: Partial<Buff> = {}): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks,
  ...overrides,
});

// ---------------------------------------------------------------------------
// Basic stat passthrough
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — base stats', () => {
  it('includes raw combat statistics in output', () => {
    const entity = makeEntity({ maxhp: 5000, hp: 4000, defense: 50 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['maxhp']).toBeGreaterThanOrEqual(5000);
    expect(vars['hp']).toBe(4000);
  });

  // Only base_power and base_maxhp are built: they are the only base_<stat> keys
  // anything (combat code, data expressions, the stats UI) actually reads. Building
  // base_<stat> for all ~47 stats every call was dead allocation, so the others are
  // intentionally absent.
  it('exposes base_power and base_maxhp raw stat values', () => {
    const entity = makeEntity({ power: 250, maxhp: 4000 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['base_power']).toBe(250);
    expect(vars['base_maxhp']).toBe(4000);
    expect(vars['base_defense']).toBeUndefined();
  });

  it('base_power reflects the entity raw power (before weakness)', () => {
    const entity = makeEntity({ power: 300, weakness: 50 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['base_power']).toBe(300);
  });
});

// ---------------------------------------------------------------------------
// Buff stack accumulation
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — buff stacks', () => {
  it('accumulates single buff stacks by name', () => {
    const entity = makeEntity({}, [makeBuff('FireBolt', 7)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['FireBolt']).toBe(7);
  });

  it('ignores buffs with zero stacks', () => {
    const entity = makeEntity({}, [makeBuff('ZeroBuff', 0)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['ZeroBuff']).toBeUndefined();
  });

  it('accumulates stacks across two buffs with the same name', () => {
    const entity = makeEntity({}, [makeBuff('ShieldBuff', 3), makeBuff('ShieldBuff', 5)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['ShieldBuff']).toBe(8);
  });

  it('flagged name (spaces replaced with _) also captures stacks', () => {
    const entity = makeEntity({}, [makeBuff('Blood Bolt', 4)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    // Original name key
    expect(vars['Blood Bolt']).toBe(4);
    // Flagged key (non-word chars → '_')
    expect(vars['Blood_Bolt']).toBe(4);
  });

  it('only stores flagged name once when name has no special chars', () => {
    const entity = makeEntity({}, [makeBuff('PowerBuff', 6)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['PowerBuff']).toBe(6);
  });
});

// ---------------------------------------------------------------------------
// Buff flag tracking
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — buff.flag', () => {
  it('accumulates buff.flag stacks in output', () => {
    const entity = makeEntity({}, [makeBuff('BloodBolt', 5, { flag: 'ElementalTag' })]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['ElementalTag']).toBe(5);
    expect(vars['BloodBolt']).toBe(5);
  });

  it('accumulates flag stacks from multiple buffs sharing the same flag', () => {
    const entity = makeEntity({}, [
      makeBuff('Buff A', 3, { flag: 'SharedFlag' }),
      makeBuff('Buff B', 2, { flag: 'SharedFlag' }),
    ]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['SharedFlag']).toBe(5);
    expect(vars['unique_SharedFlag']).toBe(2);
  });

  it('unique_ count is 1 when only one buff name uses a flag', () => {
    const entity = makeEntity({}, [makeBuff('SoloBuff', 8, { flag: 'UniqueFlag' })]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['unique_UniqueFlag']).toBe(1);
  });

  it('unique_ counts distinct NAMES, so two of the same name count once', () => {
    // Added for the Rust port. The cases above use either one buff or two with
    // DIFFERENT names, so neither exercises the Set the counter keeps: removing
    // the de-duplication passes both. Two buffs sharing a name and a flag are the
    // case that separates "distinct names" from "buffs".
    const entity = makeEntity({}, [
      makeBuff('SameName', 3, { flag: 'GroupFlag' }),
      makeBuff('SameName', 4, { flag: 'GroupFlag' }),
    ]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['GroupFlag']).toBe(7);
    expect(vars['unique_GroupFlag']).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// buffType tracking
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — buff.buffType', () => {
  it('accumulates buff.buffType stacks when different from flag', () => {
    const entity = makeEntity({}, [makeBuff('TypeBuff', 4, { buffType: 'AttackType' })]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['AttackType']).toBe(4);
  });

  it('does not double count when buffType equals flag', () => {
    const entity = makeEntity({}, [
      makeBuff('DualBuff', 3, { flag: 'SameTag', buffType: 'SameTag' }),
    ]);
    const vars = getVariablesFromEntity(entity).asRecord();

    // SameTag should be accumulated once from flag path and NOT again from buffType
    // (condition: buff.buffType !== buff.flag skips the buffType branch)
    expect(vars['SameTag']).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// Max / min stacks tracking
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — max_ and min_ stacks', () => {
  it('tracks max/min stacks across instances of a multi-instance buff', () => {
    const entity = makeEntity({}, [
      makeBuff('StackBuff', 3, { allowMultipleInstances: true }),
      makeBuff('StackBuff', 9, { allowMultipleInstances: true }),
    ]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['max_StackBuff']).toBe(9);
    expect(vars['min_StackBuff']).toBe(3);
  });

  it('max_ and min_ equal the stacks for a single multi-instance entry', () => {
    const entity = makeEntity({}, [makeBuff('SingleBuff', 5, { allowMultipleInstances: true })]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['max_SingleBuff']).toBe(5);
    expect(vars['min_SingleBuff']).toBe(5);
  });

  it('does not build max_/min_ for non-multi-instance buffs', () => {
    // max_/min_ are per-instance aggregates; for a single-instance buff they would
    // just duplicate the plain count, and nothing reads them (the "(Any) X" rule that
    // produces these keys is offered only for allowMultipleInstances buffs).
    const entity = makeEntity({}, [makeBuff('NormalBuff', 5)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['NormalBuff']).toBe(5);
    expect(vars['max_NormalBuff']).toBeUndefined();
    expect(vars['min_NormalBuff']).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// allowMultipleInstances — instance counting
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — allowMultipleInstances', () => {
  it('counts instances when allowMultipleInstances is true', () => {
    const entity = makeEntity({}, [
      makeBuff('MultiInst', 2, { allowMultipleInstances: true }),
      makeBuff('MultiInst', 4, { allowMultipleInstances: true }),
    ]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['instances_MultiInst']).toBe(2);
  });

  it('does not add instances_ key when allowMultipleInstances is false/absent', () => {
    const entity = makeEntity({}, [makeBuff('NormalBuff', 5)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['instances_NormalBuff']).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Weakness multiplier
// ---------------------------------------------------------------------------

// Weakness is applied via buff stats, not entity base stats.
// getActualStat('weakness') uses only buff scaling, ignoring entity.stats.weakness.
const makeWeaknessBuff = (weaknessPercent: number): Buff =>
  makeBuff('WeaknessDebuff' + weaknessPercent, 1, {
    stats: {
      weakness: { value: weaknessPercent, stat: undefined },
    },
  });

describe('getVariablesFromEntity — weakness multiplier', () => {
  it('reports only buff variables used by a math function in the power breakdown', () => {
    const lunarRegalia = makeBuff('Lunar Regalia', 1, {
      stats: {
        power: {
          value: 0.01,
          stat: 'power',
          eqn: 'max(Sunlight, Moonlight)',
        },
      },
    });
    const entity = makeEntity({ power: 200 }, [
      lunarRegalia,
      makeBuff('Sunlight', 4),
      makeBuff('Moonlight', 7),
    ]);

    const contribution = getVariablesFromEntity(entity).getStatBreakdown('power').buffs[0];

    expect(contribution.value).toBe(14);
    expect(contribution.inputs).toMatchObject({ power: 200, Sunlight: 4, Moonlight: 7 });
    expect(contribution.inputs).not.toHaveProperty('max(Sunlight, Moonlight)');
    expect(contribution.inputs).not.toHaveProperty('max');
  });

  it('reports power contributed by buffs and their scaling inputs before weakness', () => {
    const powerBuff = makeBuff('Power Bonus', 3, {
      stats: {
        power: { value: 0.1, stat: 'power', scaling: 'stacks', eqn: 'barrier / maxbarrier' },
      },
    });
    const entity = makeEntity({ power: 200, barrier: 50, maxbarrier: 100 }, [
      powerBuff,
      makeWeaknessBuff(50),
    ]);
    const vars = getVariablesFromEntity(entity);

    expect(vars.getStatBreakdown('power')).toEqual({
      base: 200,
      buffs: [
        {
          buff: powerBuff,
          value: 30,
          inputs: { power: 200, stacks: 3, barrier: 50, maxbarrier: 100 },
        },
      ],
    });
    expect(vars.get('power')).toBe(115);
  });

  it('applies weakness buff as a power reduction', () => {
    const weaknessBuff = makeWeaknessBuff(50);
    // weakness=50 → weaknessMultiplier = max(0.1, 1 - 50/100) = 0.5
    const basePower = 200;
    const entity = makeEntity({ power: basePower }, [weaknessBuff]);
    const vars = getVariablesFromEntity(entity).asRecord();

    // Buff-applied weakness: (1-0.5^1)*100=50 → multiplier=0.5
    expect(vars['power']).toBe(Math.floor(basePower * 0.5));
  });

  it('zero weakness (no weakness buff) leaves power unchanged', () => {
    const basePower = 300;
    const entity = makeEntity({ power: basePower });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['power']).toBe(basePower);
  });

  it('weakness is clamped so power never falls below 10% of base', () => {
    // weakness buff of 95 → (1-0.05^1)*100=95 → weaknessMultiplier=max(0.1,0.05)=0.1
    const weaknessBuff = makeWeaknessBuff(95);
    const basePower = 1000;
    const entity = makeEntity({ power: basePower }, [weaknessBuff]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['power']).toBe(Math.floor(basePower * 0.1));
  });

  it('100% weakness buff gives minimum power (10% of base)', () => {
    const weaknessBuff = makeWeaknessBuff(100);
    const basePower = 500;
    const entity = makeEntity({ power: basePower }, [weaknessBuff]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['power']).toBe(Math.floor(basePower * 0.1));
  });

  it('reports the stored base for multiplicative stats without floating-point residue', () => {
    const firstBarrierResistance = makeBuff('First Barrier Resistance', 1, {
      stats: { barrierDR: { value: 0.01, stat: undefined } },
    });
    const secondBarrierResistance = makeBuff('Second Barrier Resistance', 1, {
      stats: { barrierDR: { value: 4.03, stat: undefined } },
    });
    const entity = makeEntity({ barrierDR: 0 }, [
      firstBarrierResistance,
      secondBarrierResistance,
    ]);

    const variables = getVariablesFromEntity(entity);
    const breakdown = variables.getStatBreakdown('barrierDR');
    const buffTotal = breakdown.buffs.reduce((total, buff) => total + buff.value, 0);

    expect(breakdown.base).toBe(0);
    expect(breakdown.buffs).toHaveLength(2);
    expect((variables.get('barrierDR') ?? 0) - buffTotal).not.toBe(0);
  });
});

// ---------------------------------------------------------------------------
// noCrit handling
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — noCrit', () => {
  it('sets critchance to 0 when entity.noCrit is true', () => {
    const entity = makeEntity({ critchance: 50 });
    (entity as any).noCrit = true;
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['critchance']).toBe(0);
  });

  it('preserves critchance when noCrit is false', () => {
    const entity = makeEntity({ critchance: 30 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['critchance']).toBe(30);
  });
});

// ---------------------------------------------------------------------------
// defenseMitigation
// ---------------------------------------------------------------------------

// calculateMitigation returns a damage multiplier (1 = no reduction, <1 = reduced).
// At defense=0, the mitigation is 1.0 (no reduction). Positive defense lowers it.

describe('getVariablesFromEntity — defenseMitigation', () => {
  it('includes defenseMitigation in output', () => {
    const entity = makeEntity({ defense: 0 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(typeof vars['defenseMitigation']).toBe('number');
  });

  it('defenseMitigation is 1 (no reduction) when defense is 0', () => {
    const entity = makeEntity({ defense: 0 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['defenseMitigation']).toBe(1);
  });

  it('defenseMitigation is less than 1 when defense is positive', () => {
    const entity = makeEntity({ defense: 200 });
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['defenseMitigation']).toBeLessThan(1);
  });
});

// ---------------------------------------------------------------------------
// Guardian health variables
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity — guardian health', () => {
  it('computes weakest_ and average_ for guardian buffs sharing a buffType', () => {
    const guardian1 = makeBuff('Guardian A', 1, {
      buffType: 'GuardianGroup',
      guardianHp: 50,
      guardianMaxHp: 100,
    });
    const guardian2 = makeBuff('Guardian B', 1, {
      buffType: 'GuardianGroup',
      guardianHp: 30,
      guardianMaxHp: 100,
    });

    const entity = makeEntity({}, [guardian1, guardian2]);
    const vars = getVariablesFromEntity(entity).asRecord();

    // weakest = min(50/100, 30/100) = 0.3
    expect(vars['weakest_GuardianGroup']).toBeCloseTo(0.3);
    // average = (0.5 + 0.3) / 2 = 0.4
    expect(vars['average_GuardianGroup']).toBeCloseTo(0.4);
  });

  it('does not emit guardian variables when no guardian buffs present', () => {
    const entity = makeEntity({}, [makeBuff('NormalBuff', 3)]);
    const vars = getVariablesFromEntity(entity).asRecord();

    const guardianKeys = Object.keys(vars).filter(
      (k) => k.startsWith('weakest_') || k.startsWith('average_'),
    );
    expect(guardianKeys.length).toBe(0);
  });

  it('handles a single guardian correctly (weakest_ equals its own ratio)', () => {
    const guardian = makeBuff('Solo Guardian', 1, {
      buffType: 'SoloGroup',
      guardianHp: 75,
      guardianMaxHp: 100,
    });

    const entity = makeEntity({}, [guardian]);
    const vars = getVariablesFromEntity(entity).asRecord();

    expect(vars['weakest_SoloGroup']).toBeCloseTo(0.75);
    expect(vars['average_SoloGroup']).toBeCloseTo(0.75);
  });
});

// ---------------------------------------------------------------------------
// target-scaled stats (a stat whose eqn references the opponent)
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity target-scaled stats', () => {
  it('computes a stat whose eqn counts unique opponent debuffs (Soulbone Knuckle-Seal)', () => {
    // Opponent has two distinctly-named buffs both flagged 'Sealed Meridian'.
    const opponent = makeEntity({}, [
      makeBuff('Sealed Meridian A', 1, { flag: 'Sealed Meridian' }),
      makeBuff('Sealed Meridian B', 1, { flag: 'Sealed Meridian' }),
    ]);

    // Wearer carries the knuckle-seal buff: fistBoost = 30 * target.unique_Sealed_Meridian.
    const wearer = makeEntity({}, [
      makeBuff('Soulbone Knuckle-Seal', 1, {
        stats: {
          fistBoost: {
            value: 30,
            stat: undefined,
            eqn: 'target.unique_Sealed_Meridian',
          },
        },
      }),
    ]);

    const vars = getVariablesFromEntity(wearer, opponent).asRecord();

    // Opponent has 2 unique Sealed Meridian buffs, so fistBoost = 30 * 2 = 60.
    expect(vars['fistBoost']).toBe(60);
  });
});

// ---------------------------------------------------------------------------
// Stat snapshot scope (boundary-based reuse)
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity snapshot scope', () => {
  it('does not accumulate stat-memo slots across generations (bounded byOpp)', () => {
    // Regression: paced combat clones both entities every step, so the opponent's
    // identity (the byOpp key) changes each step. A memo that kept byOpp across
    // generation boundaries grew one dead slot per opponent without bound; that memo
    // rides into Redux state, where the DEV serializableCheck walks it every dispatch
    // (firing each slot's enumerable scope.target getter), grinding combat to a halt.
    // The memo must reset per generation, keeping byOpp bounded to the live opponents.
    const entity = makeEntity({ maxhp: 100 });
    beginStatSnapshotScope();
    try {
      for (let i = 0; i < 25; i++) {
        const opponent = makeEntity({ maxhp: 100 });
        getVariablesFromEntity(entity, opponent).get('power');
        markStatSnapshotBoundary();
      }
      const memo = entity._lazyStatMemo;
      expect(memo).toBeDefined();
      // Capped (MAX_OPP_SLOTS = 16), so it stays bounded instead of reaching 25.
      expect(Object.keys(memo!.byOpp).length).toBeLessThanOrEqual(16);
    } finally {
      endStatSnapshotScope();
    }
  });

  it('reuses the stat block across stack changes within a scope, but keeps counts live', () => {
    // Per-stack power buff: power = base + 50 * stacks. statsStatic (stacks is
    // not a resource), so inside a scope the stat block is reused across stack
    // changes; only the live buff-count is refreshed.
    const buff = makeBuff('Stacking Power', 2, {
      stats: { power: { value: 50, stat: undefined, scaling: 'stacks' } },
    });
    const entity = makeEntity({ power: 1000 }, [buff]);

    beginStatSnapshotScope();
    try {
      const first = getVariablesFromEntity(entity).asRecord();
      expect(first.power).toBe(1100); // 1000 + 50 * 2
      expect(first['Stacking Power']).toBe(2);

      // Stacks change mid-chunk (no boundary). Stat reused (stale), count live.
      entity.buffs[0].stacks = 5;
      invalidateEntityHash(entity);

      const mid = getVariablesFromEntity(entity).asRecord();
      expect(mid.power).toBe(1100); // reused snapshot, NOT recomputed on stack change
      expect(mid['Stacking Power']).toBe(5); // count is live

      // Crossing a boundary recaptures the snapshot.
      markStatSnapshotBoundary();
      const after = getVariablesFromEntity(entity).asRecord();
      expect(after.power).toBe(1250); // 1000 + 50 * 5
      expect(after['Stacking Power']).toBe(5);
    } finally {
      endStatSnapshotScope();
    }
  });

  it('keeps health live within a scope while reusing the stat block', () => {
    const entity = makeEntity({ power: 4242, maxhp: 1000, hp: 1000, defense: 100 });

    beginStatSnapshotScope();
    try {
      const first = getVariablesFromEntity(entity).asRecord();
      expect(first.hp).toBe(1000);
      expect(first.defense).toBe(100);

      entity.stats.hp = 250;
      invalidateEntityHash(entity);

      const after = getVariablesFromEntity(entity).asRecord();
      expect(after.hp).toBe(250); // live
      expect(after.defense).toBe(100); // reused
    } finally {
      endStatSnapshotScope();
    }
  });

  it('freezes a resource-scaling stat within a scope but keeps health live', () => {
    // A power buff that scales off missing hp is NOT statsStatic (resource
    // dependent), so OUTSIDE a scope it recomputes per call. INSIDE a scope it is
    // reused regardless (no gate): the stat is frozen until the next boundary
    // while hp stays live. This is what lets the hot path (entities carrying
    // resource/opponent-applied debuffs) skip the per-hit getActualStat recompute.
    const buff = makeBuff('Berserk', 1, {
      stats: { power: { value: 1, stat: undefined, additiveEqn: 'maxhp - hp' } },
    });
    const entity = makeEntity({ power: 0, maxhp: 1000, hp: 1000 }, [buff]);

    beginStatSnapshotScope();
    try {
      const first = getVariablesFromEntity(entity).asRecord();
      expect(first.power).toBe(1); // 1 + (1000 - 1000)
      expect(first.hp).toBe(1000);

      entity.stats.hp = 400;
      invalidateEntityHash(entity);

      const mid = getVariablesFromEntity(entity).asRecord();
      expect(mid.power).toBe(1); // frozen: resource-scaling stat reused within the chunk
      expect(mid.hp).toBe(400); // health is live

      markStatSnapshotBoundary();
      const after = getVariablesFromEntity(entity).asRecord();
      expect(after.power).toBe(601); // 1 + (1000 - 400), recomputed at the boundary
      expect(after.hp).toBe(400);
    } finally {
      endStatSnapshotScope();
    }
  });

  it('recomputes normally again after the scope ends', () => {
    const buff = makeBuff('Stacking Power', 2, {
      stats: { power: { value: 50, stat: undefined, scaling: 'stacks' } },
    });
    const entity = makeEntity({ power: 2000 }, [buff]);

    beginStatSnapshotScope();
    try {
      expect(getVariablesFromEntity(entity).get('power')).toBe(2100); // 2000 + 50 * 2
    } finally {
      endStatSnapshotScope();
    }

    // Outside the scope, a stack change recomputes immediately (structural hash
    // includes stacks).
    entity.buffs[0].stacks = 4;
    invalidateEntityHash(entity);
    expect(getVariablesFromEntity(entity).get('power')).toBe(2200); // 2000 + 50 * 4
  });
});

// ---------------------------------------------------------------------------
// Cache contract (B1: return by reference, freeze in dev mode)
// ---------------------------------------------------------------------------

describe('getVariablesFromEntity value contract', () => {
  it('resolves the same values on repeat calls', () => {
    const entity = makeEntity({ maxhp: 1234, power: 999111 });
    const first = getVariablesFromEntity(entity).asRecord();
    const second = getVariablesFromEntity(entity).asRecord();
    expect(second.power).toBe(first.power);
    expect(second.maxhp).toBe(first.maxhp);
  });

  it('layered child scopes override without mutating the base scope', () => {
    const entity = makeEntity({ maxhp: 4321, power: 888222 });
    const vars = getVariablesFromEntity(entity);
    const basePower = vars.get('power');
    const child = vars.child({ power: 0 });
    expect(child.get('power')).toBe(0);
    // The base scope is unaffected by the child override.
    expect(vars.get('power')).toBe(basePower);
  });

  /**
   * `child()` is how every amplifier, interceptor and blocker injects its context:
   * `applyBuffAmplifiers` layers `{ amount, stacks }` before evaluating a trigger,
   * `applyDamageInterceptors` layers `{ damage }`, `createBuff` layers
   * `{ incoming }`. Only the override-wins case above was covered, and the three
   * properties those callers actually depend on were not.
   */
  it('a non-overridden key DELEGATES to the parent (case 8)', () => {
    // The reason child() exists rather than a spread: the parent's computed stats
    // and aggregations are reused, not rebuilt.
    const entity = makeEntity({ maxhp: 4321, power: 888222 });
    const vars = getVariablesFromEntity(entity);
    const child = vars.child({ power: 0 });
    expect(child.get('maxhp')).toBe(vars.get('maxhp'));
  });

  it('an override exposes a key the parent does NOT have (case 9)', () => {
    // `amount` and `damage` are not entity variables. They exist only because the
    // caller injected them, and a trigger reading one has to see it.
    const entity = makeEntity({ maxhp: 4321, power: 888222 });
    const vars = getVariablesFromEntity(entity);
    expect(vars.get('amount')).toBeUndefined();
    expect(vars.child({ amount: 7 }).get('amount')).toBe(7);
  });

  it('a missing key is still undefined through a child, not 0 (case 10)', () => {
    // Expressions distinguish the two: `evalExpNoFloor` returns a present 0 from
    // its whole-string lookup and falls through on an absent key.
    const entity = makeEntity({ maxhp: 4321, power: 888222 });
    const child = getVariablesFromEntity(entity).child({ amount: 7 });
    expect(child.get('symbolTable.test absent')).toBeUndefined();
    // And an override of 0 IS present.
    expect(child.child({ amount: 0 }).get('amount')).toBe(0);
  });

  it('children layer, and the innermost override wins (case 11)', () => {
    const entity = makeEntity({ maxhp: 4321, power: 888222 });
    const vars = getVariablesFromEntity(entity);
    const outer = vars.child({ amount: 3 });
    const inner = outer.child({ amount: 9 });
    expect(inner.get('amount')).toBe(9);
    // The outer layer still reads its own value, and the base is untouched.
    expect(outer.get('amount')).toBe(3);
    expect(vars.get('amount')).toBeUndefined();
  });

  it('bakes critchance=0 into a noCrit entity', () => {
    const a = makeEntity({ maxhp: 999, power: 777333, critchance: 50 });
    const b = makeEntity({ maxhp: 999, power: 777333, critchance: 50 });
    b.noCrit = true;

    const aVars = getVariablesFromEntity(a).asRecord();
    const bVars = getVariablesFromEntity(b).asRecord();
    expect(aVars.critchance).toBe(50);
    expect(bVars.critchance).toBe(0);
  });

  it('reuses computed stats across hp changes for a static entity (structural cache)', () => {
    // A flat power buff makes power independent of current hp, so the entity is
    // statsStatic: the structural template is reused across the hit and only the
    // resource scalars are patched.
    const buff = makeBuff('Power Up', 1, { stats: { power: { value: 50, stat: undefined } } });
    const entity = makeEntity({ power: 300, maxhp: 1000, hp: 1000 }, [buff]);

    const before = getVariablesFromEntity(entity).asRecord();
    expect(before.power).toBe(350);
    expect(before.hp).toBe(1000);

    // Mirror a hit: hp drops, hash invalidated.
    entity.stats.hp = 400;
    invalidateEntityHash(entity);

    const after = getVariablesFromEntity(entity).asRecord();
    // Computed stat is invariant under hp drain, so it stays 350.
    expect(after.power).toBe(350);
    // Resource scalars reflect the new value.
    expect(after.hp).toBe(400);
  });

  it('recomputes stat contributions when buff stacks change (stacks are in the structural hash)', () => {
    // A per-stack power buff: contribution = 50 * stacks. The entity is still
    // statsStatic (stacks is not a resource scalar), so it uses the fast path.
    // Stacks are part of the structural hash, so a stack change must bust the
    // template and recompute rather than patch a stale one.
    const buff = makeBuff('Stacking Power', 2, {
      stats: { power: { value: 50, stat: undefined, scaling: 'stacks' } },
    });
    const entity = makeEntity({ power: 1000 }, [buff]);

    const before = getVariablesFromEntity(entity).asRecord();
    // 1000 base + 50 * 2 stacks
    expect(before.power).toBe(1100);

    entity.buffs[0].stacks = 5;
    invalidateEntityHash(entity);

    const after = getVariablesFromEntity(entity).asRecord();
    // 1000 base + 50 * 5 stacks
    expect(after.power).toBe(1250);
  });

  it('patches qiDroplets and missingQiDroplets on the static fast path', () => {
    const entity = makeEntity({ power: 4242, qiDroplets: 5 });
    entity.maxqiDroplets = 8;

    const before = getVariablesFromEntity(entity).asRecord();
    expect(before.qiDroplets).toBe(5);
    expect(before.missingQiDroplets).toBe(3);

    entity.stats.qiDroplets = 2;
    invalidateEntityHash(entity);

    const after = getVariablesFromEntity(entity).asRecord();
    expect(after.qiDroplets).toBe(2);
    expect(after.missingQiDroplets).toBe(6);
  });

  it('exposes the total Qi Droplet technique cost used during combat', () => {
    const entity = makeEntity({ qiDroplets: 2 });
    entity.qiDropletsUsed = 7;

    expect(getVariablesFromEntity(entity).get('qiDropletsUsed')).toBe(7);
  });

  it('recomputes stats when a buff scales off current hp (non-static)', () => {
    // The power buff adds (maxhp - hp) on top of its flat value, so its
    // contribution depends on current hp. The entity is NOT statsStatic and must
    // recompute on the hit rather than reuse a structural template.
    const buff = makeBuff('Berserk', 1, {
      stats: { power: { value: 1, stat: undefined, additiveEqn: 'maxhp - hp' } },
    });
    const entity = makeEntity({ power: 0, maxhp: 1000, hp: 1000 }, [buff]);

    const full = getVariablesFromEntity(entity).asRecord();
    // base 0 + (1 + (1000 - 1000)) = 1
    expect(full.power).toBe(1);

    entity.stats.hp = 400;
    invalidateEntityHash(entity);

    const wounded = getVariablesFromEntity(entity).asRecord();
    // base 0 + (1 + (1000 - 400)) = 601
    expect(wounded.power).toBe(601);
  });

  it('keeps the target sub-object fresh on the static fast path when the opponent changes', () => {
    const makeOpponent = (hp: number) => makeEntity({ maxhp: 5000, hp });
    // Static wearer: flat defense buff, no resource/opponent scaling.
    const wearer = makeEntity({ power: 5151, defense: 100 }, [
      makeBuff('Guard', 1, { stats: { defense: { value: 25, stat: undefined } } }),
    ]);

    const opponent = makeOpponent(5000);
    const first = getVariablesFromEntity(wearer, opponent).asRecord();
    expect(first.defense).toBe(125);
    expect((first.target as unknown as Record<string, number>).hp).toBe(5000);

    // Opponent takes damage; wearer's own structure is unchanged.
    opponent.stats.hp = 1200;
    invalidateEntityHash(opponent);

    const second = getVariablesFromEntity(wearer, opponent).asRecord();
    // Wearer's computed stat is reused from the structural template.
    expect(second.defense).toBe(125);
    // The target sub-object reflects the opponent's new hp.
    expect((second.target as unknown as Record<string, number>).hp).toBe(1200);
  });

  it('picks up hp changes after the entity hash is invalidated', () => {
    // Regression for issue #5411: in dialogue scenes the player's combat
    // entity is created with hp=0 and then has hp updated to the player's
    // actual hp. If the entity hash isn't invalidated at that point,
    // getVariablesFromEntity returns the stale hp=0 entry from the cache,
    // which makes variant conditions like `hp <= 0` falsely match in
    // dialogue scenes (player appears wounded at full health).
    const entity = makeEntity({ maxhp: 155600, hp: 0 });
    const initial = getVariablesFromEntity(entity).asRecord();
    expect(initial.hp).toBe(0);

    // Mirror the production pattern: update hp, then invalidate the cached
    // hash so the next getVariablesFromEntity call recomputes against the
    // new stat value rather than returning a stale cached entry.
    entity.stats.hp = 155600;
    invalidateEntityHash(entity);

    const refreshed = getVariablesFromEntity(entity).asRecord();
    expect(refreshed.hp).toBe(155600);
  });
});

/**
 * Added for the Rust port. Case numbers match `self_test` in
 * `rust/combat-sim/src/util/get_variables_from_entity.rs`.
 *
 * Everything above tests what the scope EXPOSES. This function's own body is
 * five lines choosing a memo key, and none of it is covered: which of three keys
 * an entity gets, and whether the opponent is folded into the slot, decide when a
 * computed stat block is REUSED. Getting that wrong does not throw, it silently
 * changes how often stats refresh mid-fight.
 *
 * `statKey` is private, but it is what lands on `_lazyStatMemo.key`, so the
 * branch taken is observable once a stat has been read.
 */
describe('getVariablesFromEntity: the memo key, for the port', () => {
  /** Forces the memo to build, then reports its key and opponent slots. */
  const keyFor = (
    entity: CombatEntity,
    opponent?: CombatEntity,
  ): { key: string; slots: string[] } => {
    const variables = getVariablesFromEntity(entity, opponent);
    // Any computed read builds the slot; power is always present.
    variables.get('power');
    const memo = (entity as unknown as { _lazyStatMemo?: { key: string; byOpp: object } })
      ._lazyStatMemo;
    return { key: memo?.key ?? '', slots: Object.keys(memo?.byOpp ?? {}) };
  };

  it('keys a DYNAMIC entity on the full hash, outside a scope (case 1)', () => {
    // A buff whose stats scale off a resource makes the entity dynamic, so the
    // block must refresh whenever any resource changes.
    const dynamic = makeEntity({ hp: 100, maxhp: 100 }, [
      makeBuff('Scaling', 1, { stats: { power: { value: 1, stat: 'hp' } } } as Partial<Buff>),
    ]);
    expect(keyFor(dynamic).key.startsWith('d')).toBe(true);
  });

  it('keys a STATIC entity on the structural hash instead (case 2)', () => {
    // No buffs, so nothing can make its computed stats depend on a resource.
    expect(keyFor(makeEntity()).key.startsWith('s')).toBe(true);
  });

  it('keys on the GENERATION inside a snapshot scope, whichever it is (case 3)', () => {
    beginStatSnapshotScope();
    try {
      expect(keyFor(makeEntity()).key.startsWith('g')).toBe(true);
      const dynamic = makeEntity({ hp: 100, maxhp: 100 }, [
        makeBuff('Scaling', 1, { stats: { power: { value: 1, stat: 'hp' } } } as Partial<Buff>),
      ]);
      expect(keyFor(dynamic).key.startsWith('g')).toBe(true);
    } finally {
      endStatSnapshotScope();
    }
  });

  it('gives a STATIC entity the empty opponent slot, even with an opponent (case 4)', () => {
    // Opponent-invariant, so the opponent and no-opponent calls share one slot
    // rather than computing the same numbers twice.
    const entity = makeEntity();
    expect(keyFor(entity, makeEntity()).slots).toEqual(['']);
  });

  it('folds the opponent into the slot for a DYNAMIC entity (case 5)', () => {
    // Target-scaling stats bake in the opponent, so two opponents cannot share.
    const dynamic = makeEntity({ hp: 100, maxhp: 100 }, [
      makeBuff('Scaling', 1, { stats: { power: { value: 1, stat: 'hp' } } } as Partial<Buff>),
    ]);
    const slots = keyFor(dynamic, makeEntity()).slots;
    expect(slots).toHaveLength(1);
    expect(slots[0]).not.toBe('');
  });

  it('keeps the static key across a resource-only change, unlike the dynamic one (case 6)', () => {
    // The whole point of the split. A structural hash ignores resource drain, so
    // per-hit HP loss reuses the block; a full hash does not.
    const stat = makeEntity({ hp: 100, maxhp: 100 });
    const before = keyFor(stat).key;
    stat.stats = { ...stat.stats, hp: 50 };
    invalidateEntityHash(stat);
    expect(keyFor(stat).key).toBe(before);

    const dynamic = makeEntity({ hp: 100, maxhp: 100 }, [
      makeBuff('Scaling', 1, { stats: { power: { value: 1, stat: 'hp' } } } as Partial<Buff>),
    ]);
    const dynamicBefore = keyFor(dynamic).key;
    dynamic.stats = { ...dynamic.stats, hp: 50 };
    invalidateEntityHash(dynamic);
    expect(keyFor(dynamic).key).not.toBe(dynamicBefore);
  });
});

// Round variable: matches the 1-based round number the UI displays (issue #8589).

describe('getVariablesFromEntity - round', () => {
  // Issue #8589: a stance conditional set to "Round is equal to 1" was firing
  // on the round the UI labels "Round 2" instead of the round labelled "Round
  // 1". endRound seeds entity.currentRound from combatState.roundNum, which is
  // 0-based; the UI and the combat log both add 1 when they display it (see
  // CombatHeader.tsx and "Round N Started" in combatActions.ts). The stance-rule
  // evaluator's `round` variable must therefore agree with the displayed value,
  // so the user's "Round = 1" choice fires during the round the UI calls 1.
  it('returns the displayed round number, not the 0-based entity.currentRound', () => {
    // Pre-round-1 baseline: roundNum=0, UI shows "Round 1".
    const beforeRound1 = makeEntity();
    beforeRound1.currentRound = 0;
    expect(getVariablesFromEntity(beforeRound1).asRecord().round).toBe(1);

    // After the first endRound: roundNum=1, UI shows "Round 2".
    const duringRound2 = makeEntity();
    duringRound2.currentRound = 1;
    expect(getVariablesFromEntity(duringRound2).asRecord().round).toBe(2);

    // Round 5 by the UI: roundNum=4.
    const duringRound5 = makeEntity();
    duringRound5.currentRound = 4;
    expect(getVariablesFromEntity(duringRound5).asRecord().round).toBe(5);
  });

  it('a "Round is equal to N" conditional fires on the UI round N, not N+1', () => {
    // Build the expression a "Round is equal to 1" stance rule compiles down to
    // (mirrors storedRuleUtils.ts case 'Round'), then evaluate it against an
    // entity whose roundNum places the player on the UI round the conditional
    // was set for. evalExp returns 1 for truthy, 0 for falsey; the player's
    // expectation is 1 here, with the bug the value was 0.
    const expression = 'round == 1';

    const onRound1 = makeEntity();
    onRound1.currentRound = 0;
    expect(getVariablesFromEntity(onRound1).get('round')).toBe(1);
    expect(evalExp(expression, getVariablesFromEntity(onRound1))).toBe(1);

    const onRound2 = makeEntity();
    onRound2.currentRound = 1;
    expect(getVariablesFromEntity(onRound2).get('round')).toBe(2);
    expect(evalExp(expression, getVariablesFromEntity(onRound2))).toBe(0);
  });
});

// Issue #10820: a "Power > 0" stance conditional reads post-weakness power.
describe('getVariablesFromEntity - power condition', () => {
  it('"Power > 100" fires for a high-power entity, not for a low-power one', () => {
    const expression = 'power > 100';

    const strong = makeEntity({ power: 250 });
    expect(evalExp(expression, getVariablesFromEntity(strong))).toBe(1);

    const weak = makeEntity({ power: 50 });
    expect(evalExp(expression, getVariablesFromEntity(weak))).toBe(0);
  });

  it('"Power > 0" reads post-weakness power', () => {
    const weaknessBuff = makeBuff('Weaken', 1, {
      stats: { weakness: { value: 200, stat: undefined } },
    });

    const floored = makeEntity({ power: 1 }, [weaknessBuff]);
    expect(getVariablesFromEntity(floored).get('power')).toBe(0);
    expect(evalExp('power > 0', getVariablesFromEntity(floored))).toBe(0);
    expect(evalExp('power == 0', getVariablesFromEntity(floored))).toBe(1);

    const unaffected = makeEntity({ power: 250 }, [weaknessBuff]);
    expect(getVariablesFromEntity(unaffected).get('power')).toBeGreaterThan(0);
    expect(evalExp('power < 0', getVariablesFromEntity(unaffected))).toBe(0);
  });
});

describe('getVariablesFromEntity - ally count', () => {
  it('scales Allied Formation with followers and refreshes when the party changes', () => {
    const entity = makeEntity({ power: 100 }, [{ ...alliedFormationBuff, stacks: 3 }]);
    expect(getVariablesFromEntity(entity).get('power')).toBe(100);

    entity.party = [makeEntity(), makeEntity()];
    invalidateEntityHash(entity);
    const variables = getVariablesFromEntity(entity);
    expect(variables.get('power')).toBe(140);
    expect(variables.get('barrierMitigation')).toBe(20);
    expect(variables.asRecord()['ally_count']).toBe(2);
  });

  it('counts party members without counting the acting entity', () => {
    const entity = makeEntity();
    entity.party = [makeEntity(), makeEntity()];

    expect(getVariablesFromEntity(entity).get('ally_count')).toBe(2);
  });

  it('returns zero when the entity has no allies', () => {
    expect(getVariablesFromEntity(makeEntity()).get('ally_count')).toBe(0);
  });
});

describe('getVariablesFromEntity - enemy count', () => {
  it('exposes the seeded horde size on the entity', () => {
    const entity = makeEntity();
    entity.enemyCount = 4;

    expect(getVariablesFromEntity(entity).get('enemyCount')).toBe(4);
  });

  it('defaults to 1 when the field is absent (solo boss baseline)', () => {
    expect(getVariablesFromEntity(makeEntity()).get('enemyCount')).toBe(1);
  });

  it('drives a stance rule expression via evalExp', () => {
    const oneLeft = makeEntity();
    oneLeft.enemyCount = 1;
    const expression = 'enemyCount == 1';

    expect(evalExp(expression, getVariablesFromEntity(oneLeft))).toBe(1);

    const manyLeft = makeEntity();
    manyLeft.enemyCount = 3;
    expect(evalExp(expression, getVariablesFromEntity(manyLeft))).toBe(0);
  });

  it('is included in the cold asRecord() snapshot', () => {
    const entity = makeEntity();
    entity.enemyCount = 2;

    expect(getVariablesFromEntity(entity).asRecord()['enemyCount']).toBe(2);
  });
});

// Issue #10834: target.realm is the opponent's realm as a realms-array index.

describe('getVariablesFromEntity - realm (issue #10834)', () => {
  it('exposes the holder realm as the canonical realms-array index', () => {
    const mundane = makeEntity();
    mundane.realm = 'mundane';
    expect(getVariablesFromEntity(mundane).get('realm')).toBe(0);

    const qiCondensation = makeEntity();
    qiCondensation.realm = 'qiCondensation';
    expect(getVariablesFromEntity(qiCondensation).get('realm')).toBe(3);

    const soulAscension = makeEntity();
    soulAscension.realm = 'soulAscension';
    expect(getVariablesFromEntity(soulAscension).get('realm')).toBe(9);
  });

  it('exposes target.realm as the opponent realm index', () => {
    const wearer = makeEntity();
    const opponent = makeEntity();
    opponent.realm = 'coreFormation';

    const vars = getVariablesFromEntity(wearer, opponent).asRecord();
    expect((vars.target as unknown as Record<string, number>).realm).toBe(4);
  });

  it('drives the Enemy Realm stance condition via evalExp', () => {
    // "Enemy Realm < 4" matches Mundane through Qi Condensation (0..3) and misses Core Formation (4).
    const expression = 'target.realm < 4';

    const mundaneOpponent = makeEntity();
    mundaneOpponent.realm = 'mundane';
    expect(
      evalExp(expression, getVariablesFromEntity(makeEntity(), mundaneOpponent)),
    ).toBe(1);

    const qiCondensationOpponent = makeEntity();
    qiCondensationOpponent.realm = 'qiCondensation';
    expect(
      evalExp(expression, getVariablesFromEntity(makeEntity(), qiCondensationOpponent)),
    ).toBe(1);

    const coreFormationOpponent = makeEntity();
    coreFormationOpponent.realm = 'coreFormation';
    expect(
      evalExp(expression, getVariablesFromEntity(makeEntity(), coreFormationOpponent)),
    ).toBe(0);
  });

  it('compares target.realm with the acting combatant realm', () => {
    const player = makeEntity();
    player.realm = 'qiCondensation';
    const lowerRealmOpponent = makeEntity();
    lowerRealmOpponent.realm = 'meridianOpening';
    const equalRealmOpponent = makeEntity();
    equalRealmOpponent.realm = 'qiCondensation';
    const higherRealmOpponent = makeEntity();
    higherRealmOpponent.realm = 'coreFormation';

    expect(
      evalExp('target.realm < realm', getVariablesFromEntity(player, lowerRealmOpponent)),
    ).toBe(1);
    expect(
      evalExp('target.realm < realm', getVariablesFromEntity(player, equalRealmOpponent)),
    ).toBe(0);
    expect(
      evalExp('target.realm < realm', getVariablesFromEntity(player, higherRealmOpponent)),
    ).toBe(0);
  });

  it('is included in the cold asRecord() snapshot', () => {
    const entity = makeEntity();
    entity.realm = 'pillarCreation';

    expect(getVariablesFromEntity(entity).asRecord()['realm']).toBe(5);
  });

  it('includes realm on the target sub-record so asRecord snapshots match', () => {
    const opponent = makeEntity();
    opponent.realm = 'worldShaping';
    const vars = getVariablesFromEntity(makeEntity(), opponent).asRecord();

    expect((vars.target as unknown as Record<string, number>).realm).toBe(7);
  });
});
