/**
 * Reproduces: monster horde-ally afterTechnique buffs never fire when the enemy
 * also carries other buffs (raid threat/spawn buffs) that lack a uniqueId.
 *
 * doBuffs() in executeTechnique looks up the live buff with
 *   e.uniqueId === buff.uniqueId || (e.uniqueId === undefined && e.name === buff.name)
 * When the ally buff has no uniqueId, the first clause matches the FIRST
 * uniqueId-less buff in the array instead of the ally, so its (empty)
 * afterTechniqueEffects run and the ally deals nothing.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import type { Technique } from '../types/technique';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import { beginRound, advanceRound } from './combatActions';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

// Lead technique deals NO damage to the player (self-barrier only), so any
// player HP loss must come from the ally's afterTechniqueEffects.
const leadTechnique = (): Technique =>
  ({
    name: 'Lead Guard',
    icon: '',
    type: 'none',
    effects: [{ kind: 'barrier', amount: { value: 1, stat: 'power' } }],
  }) as unknown as Technique;

// A non-ally buff with NO afterTechniqueEffects and NO uniqueId, sitting first
// in the enemy's buff array (mimics a raid threat/spawn buff).
const threatBuff = (): Buff =>
  ({
    name: 'Threat Buff',
    icon: '',
    canStack: false,
    stats: { power: { value: 1, stat: 'power' } },
    stacks: 1,
  }) as unknown as Buff;

// The horde ally buff: afterTechniqueEffects, NO uniqueId (as addHordeBuffs builds it).
const allyBuff = (): Buff =>
  ({
    name: 'Ally 1: Foe',
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    afterTechniqueEffects: [{ kind: 'damage', amount: { value: 50, stat: undefined } }],
  }) as unknown as Buff;

const makeBaseEntity = (entityType: 'Player' | 'Enemy', buffs: Buff[]): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 999999, maxhp: 999999, power: 100 },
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
  }) as unknown as import('../types/entity').PlayerEntity;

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

const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  state = beginRound(state);
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

describe('Horde ally afterTechnique fires when enemy has preceding non-ally buffs', () => {
  it('the ally still deals its afterTechnique damage', () => {
    const player = makeBaseEntity('Player', []);
    const enemy = makeBaseEntity('Enemy', [threatBuff(), allyBuff()]);
    enemy.stance = { name: 'attack', techniques: [leadTechnique()] };

    let state = makeCombatState(player, enemy);
    const before = state.playerState!.stats.hp;
    state = drainRound(state);

    // The lead deals no player damage; only the ally's afterTechniqueEffects can.
    // With the bug, the ally's lookup resolves to 'Threat Buff' (no
    // afterTechniqueEffects) and nothing lands.
    const dropped = before - state.playerState!.stats.hp;
    expect(dropped, 'player should take the ally flat 50 damage').toBeGreaterThan(0);
  });
});
