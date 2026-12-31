/**
 * Regression: a real save hard-locked the game on round 4 of combat, the first
 * round the auto-battler reached a stance holding Corroding Shroud.
 *
 * Corroding Shroud absorbs 30% of incoming NORMAL damage and defers it as
 * `Corroding` corrupt ticks. Each Corroding tick is "damage to health", which
 * triggers a takeDamage-reactive debuff (Frostbite) whose retaliation deals a
 * fresh chunk of normal damage. That retaliation was re-absorbed by Corroding
 * Shroud, spawning ANOTHER `Corroding` instance, whose tick triggered Frostbite
 * again, without end. Because `Corroding` is allowMultipleInstances, every spawn
 * was a brand-new instance the after-technique buff loop kept picking up, so a
 * single combat step never returned and the UI froze.
 *
 * The fix (executeTechnique's doBuffs) gates the mid-phase refresh so it only
 * re-runs single-instance buffs. allowMultipleInstances buffs are snapshotted at
 * phase start, so a fresh Corroding spawned mid-phase ticks on the next technique
 * instead of being re-run this phase and spawning yet another instance.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { beginRound, advanceRound } from './combatActions';
import { applyDamageInterceptors } from './effects/applyDamageInterceptors';
import { executeBuff } from './effects/executeBuff';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { cloneCombatState } from './cloneCombatState';
import { corrodingShroud } from '../data/techniques/none/shadow/6/corrodingShroud';
import { frostbiteDebuff } from '../data/techniques/cloud/cloud';
import type { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import type { Technique } from '../types/technique';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

// Pull the live "Corroding Shroud" buff (with its damage interceptor) and the
// inner "Corroding" deferred-damage buff straight out of the shipped technique
// so the test exercises the real definitions, not a copy that could drift.
const shroudEffect = corrodingShroud.effects[0];
if (shroudEffect.kind !== 'buffSelf') throw new Error('expected buffSelf');
if (!('name' in shroudEffect.buff)) throw new Error('expected concrete buff');
const shroudBuffDef: Buff = shroudEffect.buff;
const interceptEffect = shroudBuffDef.damageInterceptorEffects![0].effects![0];
if (interceptEffect.kind !== 'buffSelf') throw new Error('expected buffSelf');
if (!('name' in interceptEffect.buff)) throw new Error('expected concrete buff');
const corrodingBuffDef: Buff = interceptEffect.buff;

const clone = <T>(v: T): T => structuredClone(v);

const makePlayer = (buffs: Buff[]): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 100_000_000, maxhp: 100_000_000, power: 100_000 },
    // A single no-op wait technique is enough: the loop lives in the
    // after-technique buff phase, and the seeded Corroding tick starts the cycle.
    stance: { name: 'test', techniques: [{ name: 'Wait', icon: '', type: 'none', effects: [] }] },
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

const makeEnemy = (): CombatEntity =>
  ({
    entityType: 'Enemy',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    // Frostbite is a debuff, so its retaliation damage scales off the APPLIER's
    // (enemy's) power; it must be non-zero for the cascade to have any damage.
    stats: { ...zeroStats(), hp: 1_000_000_000, maxhp: 1_000_000_000, power: 100_000 },
    stance: { name: 'enemy', techniques: [] },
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
    player: { stances: [], knownTechniques: [], forename: 'T', surname: 'P' },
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

describe('Corroding Shroud does not deadlock combat', () => {
  it('stops absorbing at nine instances and resumes after one expires', () => {
    const enemy = makeEnemy();
    const player = makePlayer([{ ...clone(shroudBuffDef), stacks: 5 }]);
    const state = makeCombatState(player, enemy);
    const hit = () =>
      applyDamageInterceptors(
        9000,
        player,
        enemy,
        state,
        [],
        getVariablesFromEntity(player),
        'combat',
        'preBarrier',
        undefined,
      ).modifiedDamage;
    const instances = () => player.buffs.filter((buff) => buff.name === 'Corroding');

    for (let count = 1; count <= 9; count++) {
      expect(hit()).toBe(6300);
      expect(instances()).toHaveLength(count);
    }
    for (let i = 0; i < 20; i++) {
      expect(hit()).toBe(9000);
      expect(instances()).toHaveLength(9);
    }

    // Count instances, not their remaining stacks. One instance must finish its
    // entire nine-tick lifetime before another incoming hit can be deferred.
    const id = instances()[0].uniqueId;
    for (let tick = 0; tick < 9; tick++) {
      const buff = player.buffs.find((entry) => entry.uniqueId === id);
      if (!buff) throw new Error('deferred damage expired early');
      executeBuff(buff.afterTechniqueEffects ?? [], buff, player, enemy, state, []);
      expect(instances()).toHaveLength(tick === 8 ? 8 : 9);
      if (tick < 8) expect(hit()).toBe(9000);
    }
    expect(hit()).toBe(6300);
    expect(instances()).toHaveLength(9);
  });

  it.each([false, true])(
    'preserves delayed damage ancestry, renamed: %s (issue #13859)',
    (renamed) => {
      const enemy = makeEnemy();
      const shroud = { ...clone(shroudBuffDef), stacks: 5 };
      const delayedEffect = shroud.damageInterceptorEffects?.[0].effects?.[0];
      if (delayedEffect?.kind !== 'buffSelf' || !('name' in delayedEffect.buff)) {
        throw new Error('expected a deferred damage buff');
      }
      if (renamed) {
        shroud.name = 'Deferred Damage Shield';
        delayedEffect.buff.name = 'Delayed Hit';
      }
      const delayedName = delayedEffect.buff.name;
      const player = makePlayer([
        shroud,
        { ...clone(frostbiteDebuff), stacks: 10, applicationEntity: enemy },
      ]);
      let state = makeCombatState(player, enemy);

      // An unrelated normal hit must still be absorbed into nine delayed ticks.
      const result = applyDamageInterceptors(
        9000,
        player,
        enemy,
        state,
        [],
        getVariablesFromEntity(player),
        'combat',
        'preBarrier',
        undefined,
      );
      expect(result.modifiedDamage).toBe(6300);

      for (let tick = 0; tick < 9; tick++) {
        // Paced combat clones between actions. The runtime guard must survive it.
        state = cloneCombatState(state);
        const currentPlayer = state.playerState!;
        const instances = currentPlayer.buffs.filter((buff) => buff.name === delayedName);
        expect(instances).toHaveLength(1);
        const corroding = instances[0];
        expect(corroding._effectParents).toContain(shroud.name);
        expect(corroding.stacks).toBe(9 - tick);
        expect(corroding.internalState?.damage).toBe(300);
        const hpBefore = currentPlayer.stats.hp;
        executeBuff(
          corroding.afterTechniqueEffects ?? [],
          corroding,
          currentPlayer,
          state.enemyState!,
          state,
          [],
        );
        // Frostbite still reacts to the tick, but its retaliation cannot start a
        // fresh nine-tick Corroding instance and multiply the workload each action.
        expect(hpBefore - currentPlayer.stats.hp).toBeGreaterThan(300);
        expect(currentPlayer.buffs.filter((buff) => buff.name === delayedName)).toHaveLength(
          tick === 8 ? 0 : 1,
        );
      }
    },
  );

  it('resolves the round with bounded Corroding instances', () => {
    const enemy = makeEnemy();

    const shroud: Buff = { ...clone(shroudBuffDef), stacks: 5 };
    // Frostbite is an enemy-applied debuff: applicationEntity set so its
    // takeDamage retaliation runs the damage interceptors (the loop entry).
    const frostbite: Buff = { ...clone(frostbiteDebuff), stacks: 10, applicationEntity: enemy };
    // One live Corroding instance whose corrupt tick kicks off the cascade.
    const corroding: Buff = {
      ...clone(corrodingBuffDef),
      stacks: 9,
      uniqueId: 'corroding-seed',
      internalState: { damage: 500 },
    };

    const player = makePlayer([shroud, frostbite, corroding]);
    let state = makeCombatState(player, enemy);

    state = beginRound(state);
    let steps = 0;
    while (state.roundState) {
      state = advanceRound(state);
      // Before the fix this loop never terminated inside a single step; the
      // guard turns a hang into a clear failure if the fix regresses.
      expect(steps++, 'round exceeded step budget (deadlock)').toBeLessThan(3000);
    }

    const corrodingCount = state.playerState!.buffs.filter((b) => b.name === 'Corroding').length;
    expect(corrodingCount, 'Corroding instances must stay bounded').toBeLessThan(50);
  }, 30000);
});
