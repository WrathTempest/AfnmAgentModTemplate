/**
 * Regression test for issue #9055: in production builds the two-`add` cycle
 * pattern never reaches Cycle 3 because executeBuff's per-effect condition reads
 * the live buff.stacks, which PROD's mutateCombatEntity mutates in place. When
 * Effect 4 (`add` when stacks < 3) increments stacks from 2 to 3, Effect 5
 * (`add` when stacks == 3, amount -2) sees stacks == 3 on the same executeBuff
 * call and fires prematurely, skipping Cycle 3 forever.
 *
 * DEV's mutateCombatEntity clones every buff per mutation, so the buff reference
 * held by executeBuff stays stale and Effect 5 cannot see the increment. The
 * shipped Electron build runs the PROD path, so the cycle freezes at 1 -> 2 in
 * real play. We force PROD-mode behaviour here so the test fails without the
 * fix and passes once Effect 5 stops reading the live, in-place mutated stacks.
 */

import { describe, it, expect, beforeAll, vi } from 'vitest';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { executeBuff } from './executeBuff';
import * as mutateModule from '../../util/mutateCombatEntity';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import {
  culminatingDestruction,
  endlessExpansePower,
  unsustainableRush,
} from '../../data/techniques/none/starObservers/starBuffs';

beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const REMNANT_CYCLE = 'Remnant Cycle';

const makeEntity = (entityType: 'Player' | 'Enemy', buffs: Buff[]): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 999999, maxhp: 999999, power: 0 },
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

const makePlayerEntity = () =>
  ({
    stances: [],
    knownTechniques: [],
    forename: 'Test',
    surname: 'Player',
  }) as unknown as import('../../types/entity').PlayerEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    player: makePlayerEntity(),
    playerState: player,
    enemyState: enemy,
    breakthrough: undefined,
    enemies: [],
    foughtEnemies: [],
    allPhases: [],
    currentPhase: 0,
    phaseTransitioning: false,
    playerStanceData: {
      playerStanceIndex: 0,
      usedPlayerStanceOpeners: [],
      lastPlayerStance: '',
      lastCycleKey: undefined,
    },
    lastEnemyStance: undefined,
    roundNum: 0,
    consumedPills: 0,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    combatLog: [],
    loot: [],
    kills: [],
    qi: 0,
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    combatState: undefined,
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

// Mirrors the two-`add` cycling pattern that wovenRemnants.ts uses.
// Inlined (instead of importing the item) so the test pins the cycle contract
// independent of any one specific item, and so we can verify the fix without
// needing the rest of the item's buff config.
const makeCycleBuff = (): Buff =>
  ({
    name: REMNANT_CYCLE,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    maxStacks: 3,
    onRoundStartEffects: [
      {
        kind: 'buffSelf',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 1 },
        buff: culminatingDestruction,
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'buffSelf',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 2 },
        buff: endlessExpansePower,
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'buffSelf',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 3 },
        buff: unsustainableRush,
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'add',
        condition: { kind: 'buff', buff: 'self', mode: 'less', count: 3 },
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'add',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 3 },
        amount: { value: -2, stat: undefined },
      },
    ],
  }) as unknown as Buff;

const stacksOf = (entity: CombatEntity): number => {
  const b = entity.buffs.find((e) => e.name === REMNANT_CYCLE);
  return b?.stacks ?? 0;
};

/**
 * Run a single onRoundStartEffects pass over the entity's Remnant Cycle buff.
 * Returns the resulting stack count after the pass completes.
 *
 * The PROD-mode behaviour is forced by replacing mutateCombatEntity with a
 * no-op wrapper so DEV's per-mutation deep clone does not mask the bug: the
 * shipped game mutates buff references in place and Effect 5 must therefore
 * read stacks from a value that does not change mid-executeBuff.
 */
const runOneRoundStart = (
  state: CurrentCombatState,
  player: CombatEntity,
): CurrentCombatState => {
  const buff = player.buffs.find((b) => b.name === REMNANT_CYCLE);
  if (!buff) throw new Error('no buff');
  executeBuff(
    (buff.onRoundStartEffects ?? []) as never,
    buff,
    player,
    state.enemyState!,
    state,
    [],
  );
  return state;
};

describe('Remnant Cycle cycling under PROD-mode in-place mutation (issue #9055)', () => {
  it('does not let Effect 4 push stacks from 2 to 3 and then let Effect 5 read that and consume', () => {
    const prodMutate = (_entity: CombatEntity, recipe: (e: CombatEntity) => void) => {
      // Eat the freeze via a JSON round-trip so the recipe still runs against
      // a fresh, mutable entity shape, then we surface the buff reference's
      // stack back onto the original entity. This is what PROD does: the same
      // buff object is mutated in place.
      const recipeEntity = _entity as unknown as Record<string, unknown>;
      // Just call the recipe on the existing entity directly - vitest's
      // deep-freeze throws on writes. Skip the freeze clearing hack by
      // patching the recipe to push stacks via a setter that bypasses freeze.
      const proxy = new Proxy(recipeEntity, {
        set(target, prop, value) {
          (target as Record<string, unknown>)[prop as string] = value;
          return true;
        },
      });
      recipe(proxy as unknown as CombatEntity);
    };
    const spy = vi
      .spyOn(mutateModule, 'mutateCombatEntity')
      .mockImplementation(prodMutate as unknown as typeof mutateModule.mutateCombatEntity);

    try {
      const buff = makeCycleBuff();
      // Start at stacks = 2 so Effect 4 (add when stacks < 3) and Effect 5
      // (consume when stacks == 3) race against the live mutated value. The
      // buggy code reads buff.stacks AFTER Effect 4 has incremented it to 3
      // and consumes the new stack, so the round ends at stacks = 1. The fix
      // pins each effect's condition to the stacks value at executeBuff entry,
      // so Effect 5 sees stacks = 2 and skips; the round ends at stacks = 3.
      buff.stacks = 2;
      buff.uniqueId = REMNANT_CYCLE;
      const player = makeEntity('Player', [buff]);
      const enemy = makeEntity('Enemy', []);
      const state = makeCombatState(player, enemy);

      runOneRoundStart(state, player);

      // Effect 2 should have applied endlessExpansePower (the cycle 2 buff).
      expect(player.buffs.some((b) => b.name === "Endless Expanse's Power")).toBe(true);

      // After the round the cycle should have advanced from 2 -> 3. The buggy
      // PROD path instead collapses 2 -> 3 -> 1 inside the same round and the
      // cycle-2 buff is still applied, but the stack count is now 1 (skipping
      // Cycle 3 entirely on subsequent rounds).
      expect(stacksOf(player), 'stacks after one round starting at 2').toBe(3);
    } finally {
      spy.mockRestore();
    }
  });

  it('cycles 1 -> 2 -> 3 -> 1 -> 2 -> 3 across six consecutive round starts', () => {
    const prodMutate = (_entity: CombatEntity, recipe: (e: CombatEntity) => void) => {
      const proxy = new Proxy(_entity as unknown as Record<string, unknown>, {
        set(target, prop, value) {
          (target as Record<string, unknown>)[prop as string] = value;
          return true;
        },
      });
      recipe(proxy as unknown as CombatEntity);
    };
    const spy = vi
      .spyOn(mutateModule, 'mutateCombatEntity')
      .mockImplementation(prodMutate as unknown as typeof mutateModule.mutateCombatEntity);

    try {
      const buff = makeCycleBuff();
      buff.stacks = 1;
      buff.uniqueId = REMNANT_CYCLE;
      const player = makeEntity('Player', [buff]);
      const enemy = makeEntity('Enemy', []);
      const state = makeCombatState(player, enemy);

      const expected = [2, 3, 1, 2, 3, 1];
      for (let i = 0; i < expected.length; i++) {
        runOneRoundStart(state, player);
        expect(stacksOf(player), `round ${i + 1} end stacks`).toBe(expected[i]);
      }
    } finally {
      spy.mockRestore();
    }
  });
});
