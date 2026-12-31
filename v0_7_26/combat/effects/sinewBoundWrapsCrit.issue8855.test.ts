/**
 * Regression test for issue #8855: the player has over 100% crit chance, but
 * Sinew-Bound Wraps' end-of-round stored-damage release does not roll crit.
 *
 * Root cause: `executeBuff` passes `scalesOffPower = effect.amount.stat ===
 * 'power' || 'artefactpower'`. The Wraps' stored damage uses `amount.stat:
 * undefined` (the eqn produces the full value), so scalesOffPower is false and
 * `dealDamage` skips the entire `calculateOvercrit(...)` block. The buff's
 * own `statChanges.overcrit = +10%` is therefore dead code.
 *
 * Reproduce: player with critchance=130, critmultiplier=200, no other offensive
 * stats, buff with storedDamage=1000 and statChanges.overcrit=+10, Math.random
 * always returning 0 so every crit roll succeeds. Expected damage after one
 * crit + two +10% overcrit re-rolls = 1000 * (2.45 * 3) = 7350. Buggy build
 * returns 1000 (no crit applied at all).
 */
import { beforeAll, afterEach, describe, expect, it, vi } from 'vitest';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import {
  sinewBoundWraps,
  sinewBoundWrapsPlus,
  sinewBoundWrapsS,
} from '../../data/items/clothing/sinewBoundWraps';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[],
  stats: Partial<CombatStatsMap>,
  entityType: 'Player' | 'Enemy' = 'Player',
): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1e9, maxhp: 1e9, ...stats },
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

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    gameFlags: {},
  }) as unknown as CurrentCombatState;

/**
 * Mirrors the production Sinew-Bound Wraps S onRoundEffects: a `damage` keyed
 * off `storedDamage` with the +10% overcrit statChange the buff grants, plus
 * the matching setState that clears the stored damage after the hit.
 */
const makeWrapsBuff = (storedDamage: number): Buff =>
  ({
    name: 'Sinew-Bound Wraps S',
    icon: '',
    canStack: false,
    stats: undefined,
    type: 'fist',
    stacks: 1,
    internalState: { storedDamage },
    onRoundEffects: [
      {
        kind: 'damage',
        condition: { kind: 'condition', condition: 'storedDamage > 0' },
        amount: { value: 1, stat: undefined, eqn: 'storedDamage' },
        scalesCrit: true,
        statChanges: {
          overcrit: { value: 10, stat: undefined, cantUpgrade: true },
        },
      },
      {
        kind: 'setState',
        key: 'storedDamage',
        mode: 'set',
        value: { value: 0, stat: undefined },
      },
    ],
  }) as unknown as Buff;

describe('Sinew-Bound Wraps crit (issue #8855)', () => {
  it('applies crit (and overcrit re-rolls) to the end-of-round damage release', () => {
    // Math.random()=0 always satisfies the crit roll. With critchance=130,
    // critmultiplier=200, base crit = 2.45x (200% + 30 excess * 1.5 ratio).
    // Buff's +10 overcrit produces two successful re-rolls (100*10/100=10
    // succeeds, 10*10/100=1 succeeds, 1*10/100=0 breaks), so critCount=3.
    // Expected multiplier = 2.45 * 3 = 7.35x on the 1000 storedDamage.
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const buff = makeWrapsBuff(1000);
    const source = makeEntity(
      [buff],
      { critchance: 130, critmultiplier: 200, overcrit: 0 },
      'Player',
    );
    const target = makeEntity([], {}, 'Enemy');
    const combatState = makeState(source, target);

    const before = target.stats.hp;
    executeBuff(buff.onRoundEffects!, buff, source, target, combatState, [], undefined, 'p');
    const dealt = before - target.stats.hp;

    // Buggy build: deals 1000 (no crit applied).
    // Fixed build: deals 7350 (7.35x crit multiplier).
    expect(dealt).toBe(7350);
  });

  it('does not apply damage boost again to stored damage (issue #9185)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);

    const buff = makeWrapsBuff(1000);
    const source = makeEntity(
      [buff],
      { critchance: 100, critmultiplier: 200, damageBoost: 100, overcrit: 0 },
      'Player',
    );
    const target = makeEntity([], {}, 'Enemy');
    const combatState = makeState(source, target);

    const before = target.stats.hp;
    executeBuff(buff.onRoundEffects!, buff, source, target, combatState, [], undefined, 'p');
    const dealt = before - target.stats.hp;

    // Stored damage has already passed through damageBoost when the fist hit
    // landed. The release should roll its crit, but must not apply damageBoost
    // to the finalized damage a second time.
    expect(dealt).toBe(2000);
  });

  it.each([
    ['Normal', sinewBoundWraps, 50],
    ['+', sinewBoundWrapsPlus, 75],
    ['S', sinewBoundWrapsS, 100],
  ])('stores the halved %s-tier share of fist damage', (_tier, item, expectedStored) => {
    const buff = structuredClone(item.buffs![0].buff);
    buff.internalState = { storedDamage: 0 };
    const source = makeEntity([buff], {}, 'Player');
    const target = makeEntity([], {}, 'Enemy');
    const combatState = makeState(source, target);

    triggerEffectsImpl(
      'damageHp-fist',
      source,
      target,
      combatState,
      [],
      undefined,
      { damage: 1000 },
      'p',
    );

    expect(source.buffs[0].internalState?.storedDamage).toBe(expectedStored);
  });
});
