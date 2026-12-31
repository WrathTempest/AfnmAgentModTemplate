/**
 * Reproduces: party member round-start / round-end buffs are never executed.
 *
 * CombatScreen drives combat via beginRound + advanceRound only. This test does
 * the same. A player party member and an enemy party member each carry a buff
 * with onRoundStartEffects and onRoundEffects (a fixed self-damage). After a full
 * round both party members should have lost HP from their own round buffs.
 *
 * BUG: doStartOfRoundBuffs / doEndOfRoundBuffs only run buffs on playerState and
 * enemyState, never on their .party members, so the party members take no damage.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import { beginRound, advanceRound } from './combatActions';
import { clearCombatMessages } from './dropRenderOutput';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/** Buff sitting on the entity that self-damages at round start and round end. */
const roundBuff = (): Buff =>
  ({
    name: 'Test: Round Self Damage',
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    onRoundStartEffects: [{ kind: 'damageSelf', amount: { value: 100, stat: undefined } }],
    onRoundEffects: [{ kind: 'damageSelf', amount: { value: 100, stat: undefined } }],
  }) as unknown as Buff;

const makeBaseEntity = (entityType: 'Player' | 'Enemy', buffs: Buff[]): CombatEntity =>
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

/** A party member: alive, empty stance, carrying the round buff. */
const makePartyMember = (entityType: 'Player' | 'Enemy', index: number): CombatEntity =>
  ({
    ...makeBaseEntity(entityType, [roundBuff()]),
    isPartyMember: true,
    partyMemberIndex: index,
    stances: [],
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

describe('Party member round-start / round-end buffs (real combat pipeline)', () => {
  it('drains party messages after a round even when both lead fighters have none', () => {
    const player = makeBaseEntity('Player', []);
    const enemy = makeBaseEntity('Enemy', []);
    player.party = [makePartyMember('Player', 0)];
    enemy.party = [makePartyMember('Enemy', 0)];
    const state = drainRound(makeCombatState(player, enemy));

    for (const actor of [state.playerState, state.enemyState]) {
      const member = actor?.party?.[0];
      if (!actor || !member) throw new Error('Missing party member');
      actor.messages = [];
      expect(member.messages.length).toBeGreaterThan(0);
      clearCombatMessages(actor);
      expect(member.messages).toHaveLength(0);
    }
  });

  it('executes a player party member round buffs', () => {
    const player = makeBaseEntity('Player', []);
    player.party = [makePartyMember('Player', 0)];
    const enemy = makeBaseEntity('Enemy', []);

    let state = makeCombatState(player, enemy);
    state = drainRound(state);

    const memberHp = state.playerState!.party![0].stats.hp;
    // 999999 - 100 (round start) - 100 (round end) = 999799
    expect(memberHp, 'player party member should lose HP from its round buffs').toBeLessThan(999999);
  });

  it('executes an enemy party member round buffs', () => {
    const player = makeBaseEntity('Player', []);
    const enemy = makeBaseEntity('Enemy', []);
    enemy.party = [makePartyMember('Enemy', 0)];

    let state = makeCombatState(player, enemy);
    state = drainRound(state);

    const memberHp = state.enemyState!.party![0].stats.hp;
    expect(memberHp, 'enemy party member should lose HP from its round buffs').toBeLessThan(999999);
  });
});
