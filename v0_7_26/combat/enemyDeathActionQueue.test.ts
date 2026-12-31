/**
 * Reproduces the bug where, after the opposing lifeform dies mid-round, its
 * queued action on the manual action queue visually "shuffles back" the
 * remaining queue items instead of cleanly skipping it.
 *
 * The action queue derives stable React keys from `used.length + counter`
 * per source. When the opposing lifeform's queued turn is consumed without
 * its technique being shifted into `used`, the counter resets between
 * renders while `used.length` stays put, so the NEXT queued turn from the
 * same source collides with the consumed turn's key. React then remounts
 * the element (Motion plays an exit + enter animation at the same
 * position), which the user perceives as the items "shuffling back".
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

const makeBaseEntity = (entityType: 'Player' | 'Enemy', buffs: Buff[] = []): CombatEntity =>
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

/** Player: alive with two inert techniques so two player turns are queued. */
const makePlayer = (): CombatEntity => {
  const e = makeBaseEntity('Player');
  e.stance = {
    name: 'idle',
    techniques: [
      { name: 'Player A', icon: '', type: 'none', effects: [] },
      { name: 'Player B', icon: '', type: 'none', effects: [] },
    ],
  };
  return e;
};

/** Enemy: alive at round start (so its techniques are queued) with a single
 * party member that carries a suicide buff, dying before its turn runs. */
const makeEnemyWithDyingPartyMember = (): CombatEntity => {
  const enemy = makeBaseEntity('Enemy', []);
  enemy.stance = {
    name: 'enemy-stance',
    techniques: [{ name: 'Enemy Root A', icon: '', type: 'none', effects: [] }],
  };
  const member = makeBaseEntity('Enemy', [suicideOnRoundStartBuff()]);
  member.isPartyMember = true;
  member.partyMemberIndex = 0;
  member.partyId = 'enemy-party-0';
  member.stance = {
    name: 'member-stance',
    techniques: [
      { name: 'Member A', icon: '', type: 'none', effects: [] },
      { name: 'Member B', icon: '', type: 'none', effects: [] },
    ],
  };
  member.stances = [];
  enemy.party = [member];
  return enemy;
};

/**
 * Mirror the CombatRoundOrder UI's key derivation. `slot = used.length + c`
 * where `c` is the per-source counter over the remaining queue. A change
 * in `slot` between renders of the same queued step is what causes Motion
 * to remount the element and produce the visual "shuffle back".
 */
const visibleEnemyPartyKeys = (
  state: CurrentCombatState,
): string[] => {
  const queue = state.roundState;
  if (!queue) return [];
  const out: string[] = [];
  const counter: Record<number, number> = {};
  for (const step of queue.roundQueue) {
    if (step.kind === 'enemyParty') {
      const c = counter[step.index] ?? 0;
      counter[step.index] = c + 1;
      const roundEntry = queue.enemyParty[step.index];
      const member = state.enemyState?.party?.[step.index];
      const tech = roundEntry?.techniques[c];
      if (!tech || !member) continue;
      out.push(`enemyParty-${step.index}-${(roundEntry.used.length ?? 0) + c}`);
    }
  }
  return out;
};

describe('Opposing lifeform death in manual action queue', () => {
  it('dead enemy party member: subsequent queued enemy-party keys stay stable', () => {
    const state0 = makeCombatState(makePlayer(), makeEnemyWithDyingPartyMember());

    let state = beginRound(state0);
    expect(state.roundState, 'round should start with a built queue').toBeTruthy();

    // The party member's suicide buff fires during the buffsStart step at
    // the start of the round, so by the time we walk forward the member
    // is already dead and its queued turns should be skipped.
    state = advanceRound(state);
    expect(
      state.enemyState!.party?.[0].stats.hp,
      'enemy party member should already be dead by the first step',
    ).toBeLessThanOrEqual(0);

    // Drive forward until the dead enemy-party member's step is the head
    // of the queue. Snapshot keys BEFORE the dead step runs.
    let keysBeforeDeadStep: string[] | undefined;
    while (state.roundState && !keysBeforeDeadStep) {
      const head = state.roundState.roundQueue[0];
      if (head?.kind === 'enemyParty') {
        keysBeforeDeadStep = visibleEnemyPartyKeys(state);
        break;
      }
      state = advanceRound(state);
    }

    expect(
      keysBeforeDeadStep,
      'test must observe the enemy-party step before it runs',
    ).toBeTruthy();

    // Now the dead enemy-party step runs. Delay should be 0; the slot
    // counter must still advance so the next queued step keeps its key.
    state = advanceRound(state);
    expect(state.roundState!.delay, 'dead enemy-party step must take zero delay').toBe(0);

    // Snapshot keys AFTER the dead enemy-party step ran. The still-queued
    // enemy-party step must keep the same key it had in the prior render.
    // If the slot counter is not advanced on the skip, the remaining
    // step's key collides with the consumed step's key and Motion remounts
    // the element, producing the visual "shuffle back" the user reports.
    const keysAfterDeadStep = visibleEnemyPartyKeys(state);

    expect(
      keysAfterDeadStep,
      'every still-queued enemy-party step must keep its key across the dead member skip',
    ).toEqual(keysBeforeDeadStep!.slice(1));
  });

  it('dead enemy party member: still-queued techniques get consumed (shift + used.push)', () => {
    // The fix not only preserves the React key, it actually advances the
    // round state the same way an alive turn does. This means a dead
    // member's queued techniques still fall off `techniques` and into
    // `used`, so a subsequent bug fix or UI consumer that reads from
    // `used` will not see ghost techniques hanging around.
    const state0 = makeCombatState(makePlayer(), makeEnemyWithDyingPartyMember());
    let state = beginRound(state0);

    const initialUsedLen = state.roundState!.enemyParty[0].used?.length ?? 0;
    const initialTechLen = state.roundState!.enemyParty[0].techniques.length;

    // Drive forward until the first dead enemy-party step is the head.
    while (state.roundState && state.roundState.roundQueue[0]?.kind !== 'enemyParty') {
      state = advanceRound(state);
    }

    expect(state.roundState).toBeTruthy();
    state = advanceRound(state);

    const afterUsedLen = state.roundState!.enemyParty[0].used?.length ?? 0;
    const afterTechLen = state.roundState!.enemyParty[0].techniques.length;

    expect(
      afterTechLen,
      'dead-member skip must shift the technique off the techniques array',
    ).toBe(initialTechLen - 1);
    expect(
      afterUsedLen,
      'dead-member skip must push the technique into the used array',
    ).toBe(initialUsedLen + 1);
  });
});
