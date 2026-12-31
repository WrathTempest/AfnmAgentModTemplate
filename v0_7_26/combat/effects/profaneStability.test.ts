import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { profaneStabilityBuff } from '../../data/techniques/blood/5/profaneStability';
import { bloodCorruption } from '../../data/techniques/blood/blood';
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
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, ...overrideStats },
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

describe('Profane Stability - heal/barrier on use.blood', () => {
  // The buff remembers a Blood Corruption value in its internalState and branches
  // its triggered effects on a comparison against that remembered value. The
  // remembered value must NOT be stored under the reserved `target` key, because
  // executeBuff's createBuffVariables overwrites `target` with the opponent's
  // entity-variable object. When that happens every comparison (number vs object)
  // resolves false, so only the unconditional damageSelf runs and no heal/barrier
  // is ever produced or tracked (the bug seen in the combat results report).

  // Derive the state key from the buff definition so this test survives a rename.
  const stateKey = Object.keys(profaneStabilityBuff.initialState ?? {})[0];

  test('EQUAL branch heals and grants barrier (both appear in effect tracking)', () => {
    // current Blood Corruption (5) == remembered value (5) -> Equal branch:
    //   heal condition    (corruption >= remembered) true
    //   barrier condition (corruption <= remembered) true
    const bc: Buff = { ...bloodCorruption, stacks: 5, uniqueId: 'Blood Corruption' };
    const ps: Buff = {
      ...profaneStabilityBuff,
      stacks: 1,
      uniqueId: 'Profane Stability',
      internalState: { [stateKey]: 5 },
    };

    const player = makeEntity([bc, ps], { hp: 200, maxhp: 1000, power: 100 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    triggerEffectsImpl(
      'use.blood',
      player,
      enemy,
      combatState,
      [],
      undefined,
      undefined,
      'combat.test',
    );

    const tracking = player.effectTracking?.['Profane Stability'];
    expect(tracking?.healing ?? 0).toBeGreaterThan(0);
    expect(tracking?.barrier ?? 0).toBeGreaterThan(0);
  });
});
