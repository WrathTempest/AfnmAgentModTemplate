/**
 * Reproduces the party-member-death bugs:
 *
 *  #3 (lag): when a party member dies mid-round, its already-queued turns for
 *     the rest of the round still incur the full 500ms step delay even though
 *     nothing happens (doPlayerPartyTechnique early-returns for a dead member).
 *     Each skipped turn stalls the paced driver for 500ms * speedMult, which the
 *     player experiences as a hang on the dead member's turns.
 *
 *  #1 (results): dead party members are filtered out of playerState.party at
 *     endRound, so the combat results dialog (which reads playerState.party)
 *     can never show them. The fix retains them in playerState.fallenParty.
 *
 * These tests drive the real combat pipeline (beginRound + advanceRound), the
 * same way CombatScreen does. A party member is alive at round start (so its
 * technique is queued) and then killed at round start by an onRoundStart
 * self-damage buff, leaving a queued turn it can no longer take.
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

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/** Buff that self-damages the holder to death at the start of the round. */
const suicideOnRoundStartBuff = (): Buff =>
  ({
    name: 'Test: Suicide On Round Start',
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    onRoundStartEffects: [{ kind: 'damageSelf', amount: { value: 999999, stat: undefined } }],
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

/**
 * A party member: alive at round start with a single (inert) technique so it
 * gets a turn queued, and carrying the suicide buff so it dies before that turn.
 */
const makeDyingPartyMember = (entityType: 'Player' | 'Enemy', index: number): CombatEntity =>
  ({
    ...makeBaseEntity(entityType, [suicideOnRoundStartBuff()]),
    isPartyMember: true,
    partyMemberIndex: index,
    partyId: `party-${entityType}-${index}`,
    stance: { name: 'member', techniques: [{ name: 'Dummy', effects: [] }] },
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

/**
 * Drive one round step by step, recording the step delay set after each
 * playerParty / enemyParty step and whether the acting member was already dead
 * when its step ran.
 */
const runRoundTrackingPartyDelays = (
  state: CurrentCombatState,
  side: 'playerParty' | 'enemyParty',
): { partyStepDelay: number | undefined; memberDeadAtStep: boolean } => {
  const getMember = (s: CurrentCombatState) =>
    side === 'playerParty' ? s.playerState!.party?.[0] : s.enemyState!.party?.[0];

  state = beginRound(state);
  let partyStepDelay: number | undefined;
  let memberDeadAtStep = false;

  while (state.roundState) {
    const step = state.roundState.roundQueue[0];
    const memberBefore = getMember(state);
    const wasDead = (memberBefore?.stats.hp ?? 0) <= 0;
    state = advanceRound(state);
    if (step?.kind === side && state.roundState) {
      partyStepDelay = state.roundState.delay;
      memberDeadAtStep = wasDead;
    }
  }

  return { partyStepDelay, memberDeadAtStep };
};

describe('Party member death handling (real combat pipeline)', () => {
  it('#3: a dead player party member takes zero step delay on its queued turn', () => {
    const player = makeBaseEntity('Player', []);
    player.party = [makeDyingPartyMember('Player', 0)];
    const enemy = makeBaseEntity('Enemy', []);

    const { partyStepDelay, memberDeadAtStep } = runRoundTrackingPartyDelays(
      makeCombatState(player, enemy),
      'playerParty',
    );

    expect(memberDeadAtStep, 'the member should already be dead when its turn runs').toBe(true);
    expect(partyStepDelay, 'a dead member turn must not stall the driver for 500ms').toBe(0);
  });

  it('#3: a dead enemy party member takes zero step delay on its queued turn', () => {
    const player = makeBaseEntity('Player', []);
    const enemy = makeBaseEntity('Enemy', []);
    enemy.party = [makeDyingPartyMember('Enemy', 0)];

    const { partyStepDelay, memberDeadAtStep } = runRoundTrackingPartyDelays(
      makeCombatState(player, enemy),
      'enemyParty',
    );

    expect(memberDeadAtStep, 'the member should already be dead when its turn runs').toBe(true);
    expect(partyStepDelay, 'a dead member turn must not stall the driver for 500ms').toBe(0);
  });

  it('#1: a dead player party member is retained in fallenParty for the results dialog', () => {
    const player = makeBaseEntity('Player', []);
    player.party = [makeDyingPartyMember('Player', 0)];
    const enemy = makeBaseEntity('Enemy', []);

    let state = beginRound(makeCombatState(player, enemy));
    while (state.roundState) {
      state = advanceRound(state);
    }

    // Pruned from the live party...
    expect(state.playerState!.party ?? []).toHaveLength(0);
    // ...but retained so the combat results dialog can still show it.
    expect(state.playerState!.fallenParty ?? []).toHaveLength(1);
    expect(state.playerState!.fallenParty?.[0].partyMemberIndex).toBe(0);
  });
});
