/**
 * Regression test for issue #7133: "Invincible Ancient JiaoBu during map
 * invasion due to a 'Second Wind' that does not expire".
 *
 * The `endureDefeat` pipeline (in `endureDefeat.ts`) restores a monster's
 * HP when it would otherwise drop to 0, then attaches a `Second Wind` buff
 * that grants 100% damage resistance until the end of the round. The buff
 * shape is:
 *   { name: 'Second Wind', canStack: false, stats: { dr: 100 },
 *     onRoundEffects: [{ kind: 'negate' }] }
 *
 * Because the terminal `onRoundEffects` entry is an unconditional `negate`,
 * `isSelfNegatingRoundBuff` (in `util/buffIndexes.ts`) routes the buff into
 * the `onRoundLast` (Phase 2) bucket. Phase 2 is run inside
 * `doEndOfRoundBuffs` (`combat/roundHandling.ts`), which is gated from the
 * round pipeline by `case 'buffs'` in `combat/combatActions.ts`.
 *
 * The gate uses `hasRoundBuffs(entity, 'onRound')`. That helper only inspects
 * the `onRound` (Phase 1) bucket, NOT the `onRoundLast` bucket. When Second
 * Wind is the only buff on the entity with end-of-round effects (the typical
 * case after `endureDefeat` revives an Ancient Map monster with
 * `endurePercent`), the gate returns false, the `buffs` round step is
 * skipped, `doEndOfRoundBuffs` is never called, and Second Wind stays
 * attached forever.
 *
 * The fix extends `hasRoundBuffs` to also accept `'onRoundLast'` and updates
 * the `case 'buffs'` gate to check that bucket in addition to `'onRound'`.
 * These tests pin the new contract.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { doEndOfRoundBuffs, hasRoundBuffs } from '../roundHandling';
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

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/**
 * Mirror of the buff shape produced by `endureDefeat.ts` for the revive
 * pipeline. Hardcoded `dr: 100` and unconditional terminal `negate`.
 */
const makeSecondWindInstance = (stacks = 1): Buff =>
  ({
    name: 'Second Wind',
    icon: '',
    canStack: false,
    stats: {
      dr: { value: 100, stat: undefined },
    },
    stacks,
    onRoundEffects: [{ kind: 'negate' }],
  }) as unknown as Buff;

const makeEntity = (buffs: Buff[], entityType: 'Player' | 'Enemy' = 'Player'): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 0 },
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

const makeEnemy = (buffs: Buff[] = []): CombatEntity => makeEntity(buffs, 'Enemy');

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

const hasSecondWind = (entity: CombatEntity): boolean =>
  entity.buffs.some((b) => b.name === 'Second Wind');

describe('Second Wind self-removal at end of round (issue #7133)', () => {
  it('Second Wind is captured by isSelfNegatingRoundBuff (Phase 2 / onRoundLast)', () => {
    const sw = makeSecondWindInstance();
    expect(sw.onRoundEffects?.at(-1)?.kind).toBe('negate');
    expect(isSelfNegatingRoundBuff(sw)).toBe(true);
  });

  it('Second Wind on enemy alone: hasRoundBuffs must report onRoundLast = true', () => {
    // Reproduces the gate condition: Second Wind is the only buff on the
    // entity, so the `onRound` (Phase 1) bucket is empty. The bug was that
    // the `case 'buffs'` gate only checked `onRound`, so it returned false
    // and skipped the entire end-of-round step.
    const enemy = makeEnemy([makeSecondWindInstance()]);
    expect(hasRoundBuffs(enemy, 'onRound')).toBe(false);
    expect(hasRoundBuffs(enemy, 'onRoundLast')).toBe(true);
  });

  it('REGRESSION: doEndOfRoundBuffs removes a lone Second Wind on the enemy', () => {
    // Phase 2 of `doEndOfRoundBuffs` runs the `onRoundLast` bucket. The
    // terminal unconditional `negate` consumes the Second Wind buff via
    // `consumeBuff`. After this call the buff must be gone.
    const player = makeEntity([]);
    const enemy = makeEnemy([makeSecondWindInstance()]);
    const state = makeCombatState(player, enemy);

    expect(hasSecondWind(state.enemyState!)).toBe(true);

    doEndOfRoundBuffs(state);

    expect(hasSecondWind(state.enemyState!)).toBe(false);
  });

  it('REGRESSION: doEndOfRoundBuffs removes Second Wind on the player side too', () => {
    // Symmetric case for the player (e.g. a player triggering a revive
    // pill like Bloom Phoenix Pill would also gain Second Wind on the
    // player entity). The fix must apply to either side.
    const player = makeEntity([makeSecondWindInstance()]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(hasSecondWind(state.playerState!)).toBe(true);

    doEndOfRoundBuffs(state);

    expect(hasSecondWind(state.playerState!)).toBe(false);
  });
});