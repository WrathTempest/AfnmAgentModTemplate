/**
 * Pin the scaling behavior of `modifyBuffGroup` with `scaling: 'stacks'`.
 *
 * The "1 per stack" pattern (Aspect of Blossom and the other Myriad Genesis
 * Aspects) is authored as `modifyBuffGroup` with `scaling: 'stacks'`. The
 * multiplier is the SOURCE buff's stack count (the buff whose effects are
 * executing), not the matched TARGET's stack count. Otherwise the value
 * would snowball with the very buff being topped up, instead of scaling
 * linearly with the source's stacks.
 *
 * The Aspect of Blossom specific cases below exercise the REAL buff
 * definition exported from `myriadGenesis.ts` (an unmodified `modifyBuffGroup`
 * with `group: 'Blossom'`, `mode: 'lowest'`, `amount.scaling: 'stacks'`).
 * They prove the contract: at N stacks of Aspect of Blossom, the lowest
 * Blossom on the player gains exactly N stacks per trigger, regardless of
 * how many stacks the target Blossom already has.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { TechniqueEffect } from '../../types/technique';
import type { CurrentCombatState } from '../../types/combat';
import { aspectOfBlossom } from '../../data/techniques/origin/myriadGenesis';
import { craneStance } from '../../data/techniques/fist/1/craneStance';
import { stabiliseStances } from '../../data/techniques/fist/manual/6/stabiliseStances';
import { taowuStance } from '../../data/techniques/fist/spirit/6/taowuStance';
import { trueRippleStance } from '../../data/techniques/fist/spirit/trueRippleStance';
import { razorBlossom, ironBlossom, fragrantBlossom } from '../../data/techniques/blossom/blossom';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100 },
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
  }) as unknown as CombatEntity;

const combatStateOf = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

const findBuff = (entity: CombatEntity, name: string): Buff | undefined =>
  entity.buffs.find((b) => b.name === name);

/** Build a fresh Aspect of Blossom instance at the given stack count. */
const makeAspect = (stacks: number): Buff => ({ ...aspectOfBlossom, stacks });

/** Build a fresh Blossom instance with a chosen stack count. */
const makeBlossom = (template: Buff, stacks: number): Buff => ({ ...template, stacks });

describe('Aspect of Blossom (real buff) end-to-end through executeBuff', () => {
  it('at 1 stack, adds 1 to the lowest Blossom on the player', () => {
    const player = makeEntity([
      makeAspect(1),
      makeBlossom(razorBlossom, 5),
      makeBlossom(ironBlossom, 3),
    ]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      aspectOfBlossom.beforeTechniqueEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    // Lowest is Iron Blossom at 3, gains 1 per Aspect stack = 4.
    expect(findBuff(player, 'Iron Blossom')?.stacks).toBe(4);
    // Razor Blossom is higher and must not be touched.
    expect(findBuff(player, 'Razor Blossom')?.stacks).toBe(5);
    expect(findBuff(player, 'Aspect of Blossom')?.stacks).toBe(1);
  });

  it('at 2 stacks, adds 2 to the lowest Blossom (matches issue #8222 expected 9)', () => {
    // Helena's report: 2 stacks of Aspect of Blossom + Razor Thorns (+2)
    // starting from 5 Razor Blossom yielded 8. Expected 9, matching the
    // "1 per Aspect stack" pattern used by the other five Aspects.
    const player = makeEntity([
      makeAspect(2),
      makeBlossom(razorBlossom, 5),
    ]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      aspectOfBlossom.beforeTechniqueEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    expect(findBuff(player, 'Razor Blossom')?.stacks).toBe(7);
  });

  it('at 5 stacks, adds 5 regardless of how many stacks the target Blossom has', () => {
    // The pre-fix bug would have added 1 * 12 = 12 (target's stacks) instead
    // of 1 * 5 = 5 (Aspect's own stacks), over-growing the Blossom past
    // what the Aspect authorised.
    const player = makeEntity([
      makeAspect(5),
      makeBlossom(razorBlossom, 12),
    ]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      aspectOfBlossom.beforeTechniqueEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    expect(findBuff(player, 'Razor Blossom')?.stacks).toBe(17);
  });

  it('targets the lowest Blossom even when another Blossom is higher', () => {
    // Three Blossoms on the player; Aspect of Blossom must touch only the
    // lowest (Fragrant Blossom) and leave the other two untouched.
    const player = makeEntity([
      makeAspect(3),
      makeBlossom(fragrantBlossom, 8),
      makeBlossom(ironBlossom, 4),
      makeBlossom(razorBlossom, 10),
    ]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      aspectOfBlossom.beforeTechniqueEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    expect(findBuff(player, 'Iron Blossom')?.stacks).toBe(7); // 4 + 3
    expect(findBuff(player, 'Razor Blossom')?.stacks).toBe(10); // untouched
    expect(findBuff(player, 'Fragrant Blossom')?.stacks).toBe(8); // untouched
  });

  it('caps the target Blossom at its maxStacks when the Aspect would overflow', () => {
    // razorBlossom has maxStacks: 90 in the real definition. 86 + 5 = 91 must
    // cap at 90, proving the createBuff stack-cap still applies to the
    // Aspect's grant.
    const player = makeEntity([
      makeAspect(5),
      makeBlossom(razorBlossom, 86),
    ]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      aspectOfBlossom.beforeTechniqueEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    expect(findBuff(player, 'Razor Blossom')?.stacks).toBe(90);
  });

  it('does nothing when the player has no Blossom buffs (lowest set is empty)', () => {
    const player = makeEntity([makeAspect(2)]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    // Should not throw and should not mutate any buff.
    expect(() =>
      executeBuff(
        aspectOfBlossom.beforeTechniqueEffects!,
        player.buffs[0],
        player,
        enemy,
        combatState,
        [],
        undefined,
        'p',
      ),
    ).not.toThrow();

    expect(findBuff(player, 'Aspect of Blossom')?.stacks).toBe(2);
  });

  it('only triggers once per Aspect instance, not once per matched Blossom', () => {
    // Aspect of Blossom is a single buff on the player. The mode: 'lowest'
    // collapses the match to one buff, so the Aspect grants exactly its
    // stack count in total, never a multiplied total.
    const player = makeEntity([
      makeAspect(4),
      makeBlossom(razorBlossom, 5),
      makeBlossom(ironBlossom, 3),
      makeBlossom(fragrantBlossom, 7),
    ]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      aspectOfBlossom.beforeTechniqueEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    // Iron Blossom is lowest (3), gains +4, ends at 7.
    expect(findBuff(player, 'Iron Blossom')?.stacks).toBe(7);
    expect(findBuff(player, 'Razor Blossom')?.stacks).toBe(5);
    expect(findBuff(player, 'Fragrant Blossom')?.stacks).toBe(7);
  });
});

it('Stabilise Stances extends every timed Stance while True Ripple Stance stays at one', () => {
  const stanceBuff = (technique: typeof craneStance, stacks: number): Buff => {
    for (const effect of technique.effects) {
      if (effect.kind === 'buffSelf' && effect.buff.name === technique.name) {
        return { ...effect.buff, stacks, uniqueId: technique.name };
      }
    }
    throw new Error(`Missing buff for ${technique.name}`);
  };
  const source = makeEntity([
    stanceBuff(trueRippleStance, 1),
    stanceBuff(taowuStance, 7),
    stanceBuff(craneStance, 2),
  ]);
  source.realm = 'lifeFlourishing';
  const target = makeEntity();
  executeTechniqueEffect(
    stabiliseStances.effects[0],
    0,
    getVariablesFromEntity(source, target),
    source,
    target,
    source.animations,
    combatStateOf(source, target),
    [],
    undefined,
    [],
    'Technique',
    undefined,
    undefined,
    'p',
  );

  expect(findBuff(source, taowuStance.name)?.stacks).toBe(15);
  expect(findBuff(source, craneStance.name)?.stacks).toBe(10);
  expect(findBuff(source, trueRippleStance.name)?.stacks).toBe(1);
});

describe('modifyBuffGroup with scaling: "stacks" (mechanism coverage)', () => {
  it('executeBuff: source buff stacks drive the multiplier, not the matched target', () => {
    // Mechanism-level pin: a synthetic modifyBuffGroup effect (no real buff
    // wiring) confirms the source-stacks path is what makes Aspect of
    // Blossom's contract hold. Aspect of Blossom's test cases above prove
    // the same thing against the real definition; this case is here as a
    // tightly-isolated regression guard for the underlying mechanism.
    const syntheticSource: Buff = {
      name: 'Synthetic Source',
      icon: '',
      canStack: true,
      stats: undefined,
      buffType: 'Synthetic',
      stacks: 2,
    };

    const targetBuff: Buff = {
      name: 'Synthetic Target',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Synthetic Group',
      stats: undefined,
      stacks: 5,
    };

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Synthetic Group',
      mode: 'lowest',
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    } as BuffEffect;

    const player = makeEntity([syntheticSource, targetBuff]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      [effect],
      syntheticSource,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    expect(findBuff(player, 'Synthetic Target')?.stacks).toBe(7); // 5 + 2
  });

  it('executeTechniqueEffect: does not override stacks to the matched target stacks', () => {
    // Mirror case for the technique-effect path. The technique effect has no
    // buff-specific `stacks` seed (the technique's variables are not a buff's
    // scope), so the bug would have added 1 * 5 = 5; the fix leaves the
    // matched target's stacks out of the picture entirely and yields 0.
    const targetBuff: Buff = {
      name: 'Synthetic Target',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Synthetic Group',
      stats: undefined,
      stacks: 5,
    };

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Synthetic Group',
      mode: 'lowest',
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    } as unknown as TechniqueEffect;

    const source = makeEntity([targetBuff]);
    const target = makeEntity();
    const combatState = combatStateOf(source, target);

    executeTechniqueEffect(
      effect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'p',
    );

    expect(findBuff(source, 'Synthetic Target')?.stacks).toBe(5);
  });
});

describe('modifyBuffGroup with mode: "random"', () => {
  // Random mode selects one matching buff uniformly. Math.random() in
  // [0,1) is multiplied by the matching set length and floored, so
  // mockReturnValue(0) always picks index 0 (first matching buff), and
  // mockReturnValue(0.999) always picks the last index.
  let randomSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    randomSpy = vi.spyOn(Math, 'random');
  });

  afterEach(() => {
    randomSpy.mockRestore();
  });

  it('executeBuff: targets the first matching buff when Math.random() returns 0', () => {
    randomSpy.mockReturnValue(0);

    const source: Buff = {
      name: 'Random Source',
      icon: '',
      canStack: true,
      stats: undefined,
      buffType: 'Random Source Type',
      stacks: 1,
    };

    const target1: Buff = {
      name: 'Random Target 1',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Random Group',
      stats: undefined,
      stacks: 5,
    };

    const target2: Buff = {
      name: 'Random Target 2',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Random Group',
      stats: undefined,
      stacks: 10,
    };

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Random Group',
      mode: 'random',
      amount: { value: 3, stat: undefined },
    } as BuffEffect;

    const player = makeEntity([source, target1, target2]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      [effect],
      source,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    // First matching buff (Random Target 1) gains +3, others untouched.
    expect(findBuff(player, 'Random Target 1')?.stacks).toBe(8);
    expect(findBuff(player, 'Random Target 2')?.stacks).toBe(10);
  });

  it('executeBuff: targets the last matching buff when Math.random() returns near 1', () => {
    randomSpy.mockReturnValue(0.999);

    const source: Buff = {
      name: 'Random Source',
      icon: '',
      canStack: true,
      stats: undefined,
      buffType: 'Random Source Type',
      stacks: 1,
    };

    const target1: Buff = {
      name: 'Random Target 1',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Random Group',
      stats: undefined,
      stacks: 5,
    };

    const target2: Buff = {
      name: 'Random Target 2',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Random Group',
      stats: undefined,
      stacks: 10,
    };

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Random Group',
      mode: 'random',
      amount: { value: 3, stat: undefined },
    } as BuffEffect;

    const player = makeEntity([source, target1, target2]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      [effect],
      source,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    // Last matching buff (Random Target 2) gains +3, others untouched.
    expect(findBuff(player, 'Random Target 1')?.stacks).toBe(5);
    expect(findBuff(player, 'Random Target 2')?.stacks).toBe(13);
  });

  it('executeBuff: does nothing when no buff matches the group', () => {
    randomSpy.mockReturnValue(0);

    const source: Buff = {
      name: 'Random Source',
      icon: '',
      canStack: true,
      stats: undefined,
      buffType: 'Random Source Type',
      stacks: 1,
    };

    const unrelated: Buff = {
      name: 'Unrelated',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Other Group',
      stats: undefined,
      stacks: 5,
    };

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Random Group',
      mode: 'random',
      amount: { value: 3, stat: undefined },
    } as BuffEffect;

    const player = makeEntity([source, unrelated]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    expect(() =>
      executeBuff(
        [effect],
        source,
        player,
        enemy,
        combatState,
        [],
        undefined,
        'p',
      ),
    ).not.toThrow();

    expect(findBuff(player, 'Unrelated')?.stacks).toBe(5);
  });

  it('executeBuff: only modifies exactly one buff, not all matching ones', () => {
    // The pre-fix 'random' mode would have applied to every match (same as
    // 'all'). Pin that random mode picks exactly one buff and the others
    // are untouched.
    randomSpy.mockReturnValue(0);

    const source: Buff = {
      name: 'Random Source',
      icon: '',
      canStack: true,
      stats: undefined,
      buffType: 'Random Source Type',
      stacks: 1,
    };

    const targets = ['A', 'B', 'C', 'D'].map(
      (name): Buff => ({
        name: `Target ${name}`,
        icon: '',
        canStack: true,
        maxStacks: 90,
        buffType: 'Random Group',
        stats: undefined,
        stacks: 5,
      }),
    );

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Random Group',
      mode: 'random',
      amount: { value: 2, stat: undefined },
    } as BuffEffect;

    const player = makeEntity([source, ...targets]);
    const enemy = makeEntity();
    const combatState = combatStateOf(player, enemy);

    executeBuff(
      [effect],
      source,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'p',
    );

    // First match (Target A) gains +2; the other three are untouched.
    expect(findBuff(player, 'Target A')?.stacks).toBe(7);
    expect(findBuff(player, 'Target B')?.stacks).toBe(5);
    expect(findBuff(player, 'Target C')?.stacks).toBe(5);
    expect(findBuff(player, 'Target D')?.stacks).toBe(5);
  });

  it('executeTechniqueEffect: targets the first matching buff when Math.random() returns 0', () => {
    randomSpy.mockReturnValue(0);

    const target1: Buff = {
      name: 'Tech Target 1',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Tech Random Group',
      stats: undefined,
      stacks: 5,
    };

    const target2: Buff = {
      name: 'Tech Target 2',
      icon: '',
      canStack: true,
      maxStacks: 90,
      buffType: 'Tech Random Group',
      stats: undefined,
      stacks: 10,
    };

    const effect = {
      kind: 'modifyBuffGroup',
      group: 'Tech Random Group',
      mode: 'random',
      amount: { value: 2, stat: undefined },
    } as unknown as TechniqueEffect;

    const source = makeEntity([target1, target2]);
    const target = makeEntity();
    const combatState = combatStateOf(source, target);

    executeTechniqueEffect(
      effect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'p',
    );

    expect(findBuff(source, 'Tech Target 1')?.stacks).toBe(7);
    expect(findBuff(source, 'Tech Target 2')?.stacks).toBe(10);
  });
});
