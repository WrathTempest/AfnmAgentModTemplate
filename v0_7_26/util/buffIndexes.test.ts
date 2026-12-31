import { describe, it, expect } from 'vitest';
import { combatStatIndex, combatStatistics } from '../types/stat';
import { getBuffIndexes, isStatsStatic } from './buffIndexes';
import { activeVfxModifiers } from '../combat/presentationVfx';
import { pearlState } from '../data/vfx/states/combatStates';
import { invalidateEntityHash } from './combatEntityHash';
import { mutateCombatEntity } from './mutateCombatEntity';
import { cloneCombatState } from '../combat/cloneCombatState';
import type { CombatEntity } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import type { Buff } from '../types/buff';
import type { CombatStatsMap } from '../types/stat';

/**
 * Tests for the per-entity buff index (A1 + A2).
 *
 * Covers:
 *   - Index correctness: each category contains exactly the buffs whose
 *     corresponding effect field is non-empty.
 *   - byStat correctness: maps each stat to the buffs that declare scaling
 *     for it.
 *   - Lazy build and reuse: repeat calls return the same object until invalidated.
 *   - Invalidation: mutateCombatEntity (via invalidateEntityHash) clears the
 *     cache so the next read rebuilds.
 *   - cloneCombatState does not carry the index forward.
 */

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const buff = (name: string, overrides: Partial<Buff> = {}): Buff =>
  ({
    name,
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    ...overrides,
  }) as unknown as Buff;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100, maxhp: 100, power: 10 },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
  }) as unknown as CombatEntity;

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    playerState: player,
    enemyState: enemy,
    enemies: [],
    foughtEnemies: [],
    loot: [],
    kills: [],
    combatLog: [],
    lootBurstQueue: [],
    precalculatedLoot: [],
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    gameFlags: {},
    roundNum: 0,
    consumedPills: 0,
    qi: 0,
    inventoryItems: [],
    lootBurstTriggered: false,
    currentPhase: 0,
    phaseTransitioning: false,
    allPhases: [],
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

describe('getBuffIndexes category buckets', () => {
  it('keeps modifier candidates indexed while testing activation on each release', () => {
    const source = buff('Pearl', {
      stacks: 0,
      vfxState: { ...pearlState, active: { key: 'ready', minimum: 2 } },
    });
    const actor = makeEntity([buff('Unrelated'), source]);
    expect(getBuffIndexes(actor).vfxModifiers).toEqual([source]);
    expect(activeVfxModifiers(actor)).toEqual([]);
    source.stacks = 1;
    expect(activeVfxModifiers(actor)).toEqual([]);
    source.internalState = { ready: 2 };
    expect(activeVfxModifiers(actor)).toEqual([pearlState.modifier]);
  });

  it('places buffs in beforeTechnique only when they have non-empty beforeTechniqueEffects', () => {
    const a = buff('A', {
      beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const b = buff('B', { beforeTechniqueEffects: [] });
    const c = buff('C');
    const idx = getBuffIndexes(makeEntity([a, b, c]));
    expect(idx.beforeTechnique).toEqual([a]);
  });

  it('places buffs in afterTechnique only when they have non-empty afterTechniqueEffects', () => {
    const a = buff('A', {
      afterTechniqueEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const b = buff('B');
    const idx = getBuffIndexes(makeEntity([a, b]));
    expect(idx.afterTechnique).toEqual([a]);
  });

  it('places buffs in onRound only when they have non-empty onRoundEffects', () => {
    const a = buff('A', {
      onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const b = buff('B', { onRoundEffects: [] });
    const idx = getBuffIndexes(makeEntity([a, b]));
    expect(idx.onRound).toEqual([a]);
  });

  it('places buffs in onRoundStart only when they have non-empty onRoundStartEffects', () => {
    const a = buff('A', {
      onRoundStartEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const b = buff('B');
    const idx = getBuffIndexes(makeEntity([a, b]));
    expect(idx.onRoundStart).toEqual([a]);
  });

  it('places buffs in damageIntercept only when they have non-empty damageInterceptorEffects', () => {
    const a = buff('A', {
      damageInterceptorEffects: [{ damageModifier: { kind: 'multiply', value: 0.5 } }],
    });
    const b = buff('B');
    const idx = getBuffIndexes(makeEntity([a, b]));
    expect(idx.damageIntercept).toEqual([a]);
  });

  it('places buffs in guardian only when guardianIntercept is present', () => {
    const a = buff('A', {
      guardianIntercept: {
        percent: { value: 50, stat: undefined },
        maxHp: { value: 100, stat: undefined },
      },
    });
    const b = buff('B');
    const idx = getBuffIndexes(makeEntity([a, b]));
    expect(idx.guardian).toEqual([a]);
  });

  it('places buffs in techniqueAmplifier only when techniqueAmplifierEffects is non-empty', () => {
    const a = buff('A', {
      techniqueAmplifierEffects: [
        {
          amplifier: { stat: undefined, value: 1.5 },
          appliesTo: ['damage'],
        },
      ],
    });
    const idx = getBuffIndexes(makeEntity([a]));
    expect(idx.techniqueAmplifier).toEqual([a]);
  });

  it('places buffs in buffAmplifier only when buffAmplifierEffects is non-empty', () => {
    const a = buff('A', {
      buffAmplifierEffects: [
        {
          target: 'Foo',
          modifier: { kind: 'add', value: 1 },
        },
      ],
    });
    const idx = getBuffIndexes(makeEntity([a]));
    expect(idx.buffAmplifier).toEqual([a]);
  });

  it('a single buff can appear in multiple category buckets', () => {
    const a = buff('A', {
      beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
      onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const idx = getBuffIndexes(makeEntity([a]));
    expect(idx.beforeTechnique).toEqual([a]);
    expect(idx.onRound).toEqual([a]);
    expect(idx.afterTechnique).toEqual([]);
  });

  it('preserves entity.buffs insertion order within each category', () => {
    const a = buff('Z', {
      onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const b = buff('M', {
      onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const c = buff('A', {
      onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    });
    const idx = getBuffIndexes(makeEntity([a, b, c]));
    expect(idx.onRound.map((x) => x.name)).toEqual(['Z', 'M', 'A']);
  });

  it('returns empty arrays when entity has no buffs', () => {
    const idx = getBuffIndexes(makeEntity([]));
    expect(idx.beforeTechnique).toEqual([]);
    expect(idx.afterTechnique).toEqual([]);
    expect(idx.onRound).toEqual([]);
    expect(idx.onRoundStart).toEqual([]);
    expect(idx.damageIntercept).toEqual([]);
    expect(idx.guardian).toEqual([]);
    expect(idx.buffAmplifier).toEqual([]);
    expect(idx.techniqueAmplifier).toEqual([]);
    expect(idx.byStat.filter((entry) => entry !== undefined).length).toBe(0);
  });
});

describe('getBuffIndexes byStat map', () => {
  it('maps each stat to buffs whose stats declare scaling for it', () => {
    const a = buff('A', { stats: { power: { value: 10, stat: undefined } } });
    const b = buff('B', {
      stats: { power: { value: 5, stat: undefined }, hp: { value: 20, stat: undefined } },
    });
    const c = buff('C', { stats: { defense: { value: 7, stat: undefined } } });
    const idx = getBuffIndexes(makeEntity([a, b, c]));
    expect(idx.byStat[combatStatIndex['power']]).toEqual([a, b]);
    expect(idx.byStat[combatStatIndex['hp']]).toEqual([b]);
    expect(idx.byStat[combatStatIndex['defense']]).toEqual([c]);
    expect(idx.byStat[combatStatIndex['barrier']]).toBeUndefined();
  });

  it('excludes buffs with no stats', () => {
    const a = buff('A', { stats: undefined });
    const b = buff('B');
    const idx = getBuffIndexes(makeEntity([a, b]));
    expect(idx.byStat.filter((entry) => entry !== undefined).length).toBe(0);
  });

  it('includes buffs regardless of stacks value (filtering happens at consume time)', () => {
    // A buff with stacks=0 is still indexed; getActualStat applies the stacks>0 filter.
    const a = buff('A', { stats: { power: { value: 10, stat: undefined } }, stacks: 0 });
    const idx = getBuffIndexes(makeEntity([a]));
    expect(idx.byStat[combatStatIndex['power']]).toEqual([a]);
  });
});

describe('getBuffIndexes caching', () => {
  it('returns the same index object on repeat calls without mutation', () => {
    const entity = makeEntity([
      buff('A', { onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }] }),
    ]);
    const first = getBuffIndexes(entity);
    const second = getBuffIndexes(entity);
    expect(first).toBe(second);
  });

  it('invalidateEntityHash clears the cache so the next call rebuilds', () => {
    const entity = makeEntity([buff('A')]);
    const first = getBuffIndexes(entity);
    invalidateEntityHash(entity);
    const second = getBuffIndexes(entity);
    expect(first).not.toBe(second);
  });

  it('mutateCombatEntity invalidates the cache (recipe modifies buffs)', () => {
    const state = cloneCombatState(makeState(makeEntity([buff('A')]), makeEntity([])));
    const first = getBuffIndexes(state.playerState!);
    mutateCombatEntity(state.playerState!, (e) => {
      e.buffs.push(
        buff('B', { onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }] }),
      );
    });
    const second = getBuffIndexes(state.playerState!);
    expect(first).not.toBe(second);
    expect(second.onRound.map((b) => b.name)).toEqual(['B']);
  });

  it('cloneCombatState does not carry the index forward', () => {
    const original = makeState(
      makeEntity([
        buff('A', { onRoundEffects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }] }),
      ]),
      makeEntity([]),
    );
    // Populate the cache on the original
    getBuffIndexes(original.playerState!);

    const cloned = cloneCombatState(original);
    expect(cloned.playerState!._buffIndexes).toBeUndefined();

    // Rebuilds for the clone, distinct from the original's cached index
    const clonedIdx = getBuffIndexes(cloned.playerState!);
    expect(clonedIdx).not.toBe(original.playerState!._buffIndexes);
    expect(clonedIdx.onRound.length).toBe(1);
  });

  it('byStat reflects post-mutation buff list after invalidation', () => {
    const state = cloneCombatState(
      makeState(
        makeEntity([buff('A', { stats: { power: { value: 10, stat: undefined } } })]),
        makeEntity([]),
      ),
    );
    expect(getBuffIndexes(state.playerState!).byStat[combatStatIndex['power']]?.length).toBe(1);

    mutateCombatEntity(state.playerState!, (e) => {
      e.buffs.push(buff('B', { stats: { power: { value: 5, stat: undefined } } }));
    });
    expect(getBuffIndexes(state.playerState!).byStat[combatStatIndex['power']]?.length).toBe(2);
  });
});

/**
 * `isStatsStatic`: whether an entity's computed stats are invariant under per-hit
 * resource drain AND under the opponent. It decides whether a stat slot may be
 * reused across a snapshot boundary, so a wrong `true` here silently freezes a
 * stat that should have moved.
 *
 * Case numbers match `self_test` in
 * `rust/combat-sim/src/util/buff_indexes.rs`.
 */

const portZeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const portMakeEntity = (buffs: Buff[]): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: portZeroStats(),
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

const portBuff = (overrides: Partial<Buff>): Buff => ({
  name: 'B',
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks: 1,
  ...overrides,
});

const check = (buffs: Buff[]): boolean => {
  const e = portMakeEntity(buffs);
  invalidateEntityHash(e);
  return isStatsStatic(e);
};

describe('isStatsStatic', () => {
  it('is true with no buffs, and with a portBuff carrying no stats (cases 1, 2)', () => {
    expect(check([])).toBe(true);
    expect(check([portBuff({})])).toBe(true);
  });

  it('is true for a constant stat scaling (case 3)', () => {
    expect(check([portBuff({ stats: { power: { value: 10, stat: undefined } } })])).toBe(true);
  });

  it('is FALSE when a portBuff contributes to a RESOURCE stat (case 4)', () => {
    expect(check([portBuff({ stats: { barrier: { value: 10, stat: undefined } } })])).toBe(false);
  });

  it('is FALSE for a debuff, which resolves off the live applier (case 5)', () => {
    const debuff = portBuff({
      stats: { power: { value: 10, stat: undefined } },
      applicationEntity: portMakeEntity([]),
    });
    expect(check([debuff])).toBe(false);
  });

  it('is FALSE when a scaling reads a resource or the opponent (cases 6, 7)', () => {
    expect(check([portBuff({ stats: { power: { value: 1, stat: 'hp' } } })])).toBe(false);
    expect(
      check([
        portBuff({ stats: { power: { value: 1, stat: undefined, scaling: 'target.Scars' } } }),
      ]),
    ).toBe(false);
  });

  it('is FALSE for an hp condition, true for a portBuff-count one (cases 8, 9)', () => {
    expect(
      check([
        portBuff({
          stats: { power: { value: 10, stat: undefined } },
          condition: { kind: 'hp', percentage: 50, mode: 'less' },
        }),
      ]),
    ).toBe(false);
    expect(
      check([
        portBuff({
          stats: { power: { value: 10, stat: undefined } },
          condition: { kind: 'buff', buff: 'self', count: 1, mode: 'more' },
        }),
      ]),
    ).toBe(true);
  });

  it('is FALSE when an eqn reads a resource (case 10)', () => {
    expect(
      check([portBuff({ stats: { power: { value: 1, stat: undefined, eqn: 'hp / 10' } } })]),
    ).toBe(false);
  });
});

/**
 * onRoundLast and the trigger-listener buckets.
 *
 * Neither had a test. Both are load-bearing: the onRound / onRoundLast split is
 * what keeps a self-negating buff's protection in force while the opponent's
 * end-of-round damage lands, and the listener buckets are what triggerEffectsImpl
 * reads instead of re-filtering entity.buffs per cascade level.
 *
 * Case numbers match `self_test` in `rust/combat-sim/src/util/buff_indexes.rs`.
 */
describe('getBuffIndexes: onRoundLast and trigger listeners', () => {
  const entityWith = (buffs: Buff[]): CombatEntity =>
    ({ stats: zeroStats(), buffs }) as unknown as CombatEntity;

  it('routes a self-negating round buff to onRoundLast ONLY (case 119)', () => {
    // Isolated Space's shape: the terminal onRound action is an unconditional
    // negate, so the buff's only lasting effect is to disappear. It must run
    // after every other end-of-round effect, including the opponent's, so
    // appearing in onRound as well would let phase 1 consume it early.
    const selfNegating = buff('Isolated Space', {
      onRoundEffects: [
        { kind: 'damage', amount: { value: 1, stat: undefined } },
        { kind: 'negate' },
      ],
    });
    const ordinary = buff('Regeneration', {
      onRoundEffects: [{ kind: 'heal', amount: { value: 10, stat: undefined } }],
    });
    const idx = getBuffIndexes(entityWith([selfNegating, ordinary]));
    expect(idx.onRound).toEqual([ordinary]);
    expect(idx.onRoundLast).toEqual([selfNegating]);
  });

  it('keeps a CONDITIONAL terminal negate in onRound (case 119)', () => {
    // A negate behind a condition suggests the buff does meaningful work past it,
    // which would itself need to land before the consume step.
    const conditional = buff('Guarded', {
      onRoundEffects: [{ kind: 'negate', condition: { kind: 'chance', percentage: 50 } }],
    });
    const idx = getBuffIndexes(entityWith([conditional]));
    expect(idx.onRound).toEqual([conditional]);
    expect(idx.onRoundLast).toEqual([]);
  });

  it('groups listeners by trigger in buff insertion order (case 120)', () => {
    const a = buff('A', { triggeredBuffEffects: [{ trigger: 'onHit', effects: [] }] });
    const b = buff('B', {
      triggeredBuffEffects: [{ trigger: 'onCrit', effects: [], listenToOpponent: true }],
    });
    const c = buff('C', {
      triggeredBuffEffects: [
        { trigger: 'onHit', effects: [], listenToOpponent: true },
        { trigger: 'onCrit', effects: [] },
      ],
    });
    const d = buff('D', {
      triggeredBuffEffects: [
        { trigger: 'onHit', effects: [], listenToSelf: false, listenToOpponent: true },
      ],
    });
    const idx = getBuffIndexes(entityWith([a, b, c, d]));
    expect(idx.triggerListeners.onHit).toEqual([a, c]);
    expect(idx.triggerListeners.onCrit).toEqual([b, c]);
    // The opponent audience is the SUBSET that opted in, not the whole bucket.
    expect(idx.opponentTriggerListeners.onHit).toEqual([c, d]);
    expect(idx.opponentTriggerListeners.onCrit).toEqual([b]);
  });

  it('folds blockTriggerEffects into the same buckets, never the opponent one (case 120)', () => {
    const blocker = buff('Blocker', {
      blockTriggerEffects: [{ trigger: 'onHit', effects: [] }],
    });
    const idx = getBuffIndexes(entityWith([blocker]));
    expect(idx.triggerListeners.onHit).toEqual([blocker]);
    expect(idx.opponentTriggerListeners.onHit).toBeUndefined();
  });

  it('reads an unlistened trigger as falsy rather than throwing (case 121)', () => {
    const idx = getBuffIndexes(entityWith([buff('Plain')]));
    expect(idx.triggerListeners.nobodyListens).toBeUndefined();
    expect(idx.opponentTriggerListeners.nobodyListens).toBeUndefined();
  });
});
