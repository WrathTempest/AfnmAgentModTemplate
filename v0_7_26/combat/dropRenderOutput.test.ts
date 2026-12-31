import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { yaoyu } from '../data/monsters/meridianOpening/yaoyu';
import { degui } from '../data/monsters/qiCondensation/degui';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { initCombat, beginRound, advanceRoundBurst } from './combatActions';
import { updateEnemyStance } from './enemyBehaviour';
import { dropRenderOutput } from './dropRenderOutput';
import type { CombatState } from '../types/reduxState';
import type { CurrentCombatState } from '../types/combat';
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';

/**
 * A headless fight (the tournament's side matches) has no screen to drain the
 * combat log, the floating messages or the animation cues, so they piled up for the
 * whole match and were copied again by every round's clone. `dropRenderOutput`
 * empties them at each round boundary; it is only worth having if it changes
 * nothing about how the fight resolves, which is what this pins.
 */

const realRandom = Math.random;

/** The same LCG the other combat suites seed with, so a fight is reproducible. */
let randomState = 1;
const seedRandom = (seed: number): void => {
  randomState = seed >>> 0 || 1;
  Math.random = (): number => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  };
};

beforeEach(() => seedRandom(4242));
afterEach(() => {
  Math.random = realRandom;
});

const stubPlayer = (fighter: EnemyEntity): PlayerEntity =>
  ({
    forename: fighter.name,
    surname: '',
    realm: fighter.realm,
    realmProgress: fighter.realmProgress,
    sex: 'male',
    imageIndex: 0,
    knownTechniques: [],
    stances: [],
    physicalStats: {},
    socialStats: {},
    affinities: {},
    artefacts: [],
    talismans: [],
    clothing: {},
  }) as unknown as PlayerEntity;

const startFight = (a: EnemyEntity, b: EnemyEntity): CurrentCombatState => {
  const payload: CombatState = {
    player: stubPlayer(a),
    playerState: createEnemyCombatEntity(a, {}),
    breakthrough: undefined,
    enemies: [b],
    enemyState: createEnemyCombatEntity(b, {}),
    background: '',
    screenEffect: 'rain',
  } as unknown as CombatState;

  return initCombat(payload, {}, []);
};

const ROUNDS = 4;

/** Runs the fight the way simulateEnemyMatch does, optionally dropping each round. */
const runFight = (drop: boolean): { state: CurrentCombatState; logHigh: number } => {
  let state = startFight(yaoyu, degui);
  if (drop) dropRenderOutput(state);
  let logHigh = 0;

  for (let round = 0; round < ROUNDS; round++) {
    updateEnemyStance(yaoyu, state.playerState!, state.enemyState!, state);
    updateEnemyStance(degui, state.enemyState!, state.playerState!, state);
    state = beginRound(state);
    state = advanceRoundBurst(state);
    logHigh = Math.max(logHigh, state.combatLog.length);
    if (drop) dropRenderOutput(state);
  }

  return { state, logHigh };
};

/** Everything a round can have changed, so "the fight resolved the same" is checkable. */
const outcome = (entity: CombatEntity | undefined): unknown => ({
  hp: Math.round(entity?.stats.hp ?? 0),
  barrier: Math.round(entity?.stats.barrier ?? 0),
  temphp: Math.round(entity?.stats.temphp ?? 0),
  toxicity: Math.round(entity?.stats.toxicity ?? 0),
  buffs: (entity?.buffs ?? []).map((buff) => `${buff.name}:${Math.round(buff.stacks)}`),
});

describe('dropRenderOutput', () => {
  it('leaves a fight resolving exactly as it does without it', () => {
    const kept = runFight(false);
    seedRandom(4242);
    const dropped = runFight(true);

    expect(outcome(dropped.state.playerState)).toEqual(outcome(kept.state.playerState));
    expect(outcome(dropped.state.enemyState)).toEqual(outcome(kept.state.enemyState));
  });

  it('holds one round of log at most, where an undrained fight accumulates', () => {
    const kept = runFight(false);
    seedRandom(4242);
    const dropped = runFight(true);

    // The fight really does produce log entries, so the emptiness below means
    // something.
    expect(kept.logHigh).toBeGreaterThan(0);
    // Undrained, the log carries every earlier round's entries into the next
    // round's clone; drained, a round only ever sees its own.
    expect(kept.state.combatLog.length).toBeGreaterThan(dropped.logHigh);
    expect(dropped.state.combatLog).toEqual([]);
  });

  it('empties the messages and animation cues queued on both fighters', () => {
    let state = startFight(yaoyu, degui);
    updateEnemyStance(yaoyu, state.playerState!, state.enemyState!, state);
    updateEnemyStance(degui, state.enemyState!, state.playerState!, state);
    state = beginRound(state);
    state = advanceRoundBurst(state);

    const queued =
      state.playerState!.messages.length +
      state.playerState!.animations.length +
      state.enemyState!.messages.length +
      state.enemyState!.animations.length;
    expect(queued).toBeGreaterThan(0);

    dropRenderOutput(state);

    for (const entity of [state.playerState!, state.enemyState!]) {
      expect(entity.messages).toEqual([]);
      expect(entity.animations).toEqual([]);
      for (const artefact of entity.artefacts) {
        expect(artefact.animations ?? []).toEqual([]);
      }
      for (const buff of entity.buffs) {
        expect(buff.combatImage?.animations ?? []).toEqual([]);
      }
      for (const member of entity.party ?? []) {
        expect(member.messages).toEqual([]);
        expect(member.animations).toEqual([]);
      }
    }
  });
});
