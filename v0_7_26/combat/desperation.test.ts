/**
 * Desperation: nothing caps the combat round count, so past round 50 both
 * combatants gain a stack every round. The damage ramp accelerates after round 100.
 *
 * Drives the real pipeline (beginRound) rather than calling createBuff directly,
 * so the round threshold and the per-round stack gain are both covered.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CombatEntity } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import { beginRound } from './combatActions';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import {
  desperationPenaltyLimit,
  desperationPenaltyPerRound,
  desperationPenaltyStartRound,
  desperationStartRound,
} from './desperation';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  entityType: 'Player' | 'Enemy',
  image: string,
  currentRound = 0,
): CombatEntity =>
  ({
    entityType,
    image,
    currentRound,
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 999999, maxhp: 999999, power: 0 },
    stance: { name: 'test', techniques: [] },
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

const makeCombatState = (
  player: CombatEntity,
  enemy: CombatEntity,
  roundNum: number,
): CurrentCombatState =>
  ({
    player: {
      stances: [],
      knownTechniques: [],
      forename: 'Test',
      surname: 'Player',
    } as unknown as import('../types/entity').PlayerEntity,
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
    roundNum,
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

const desperationOn = (entity: CombatEntity) => entity.buffs.find((b) => b.name === 'Desperation');

describe('Desperation', () => {
  it('is absent on the last round before the threshold', () => {
    const state = beginRound(
      makeCombatState(
        makeEntity('Player', 'player.png'),
        makeEntity('Enemy', 'enemy.png'),
        desperationStartRound - 1,
      ),
    );

    expect(desperationOn(state.playerState!)).toBeUndefined();
    expect(desperationOn(state.enemyState!)).toBeUndefined();
  });

  it('gives both sides one stack on the first round past the threshold', () => {
    const state = beginRound(
      makeCombatState(
        makeEntity('Player', 'player.png'),
        makeEntity('Enemy', 'enemy.png'),
        desperationStartRound,
      ),
    );

    expect(desperationOn(state.playerState!)?.stacks).toBe(1);
    expect(desperationOn(state.enemyState!)?.stacks).toBe(1);
  });

  it('uses each holder own entity image as the icon', () => {
    const state = beginRound(
      makeCombatState(
        makeEntity('Player', 'player.png'),
        makeEntity('Enemy', 'enemy.png'),
        desperationStartRound,
      ),
    );

    expect(desperationOn(state.playerState!)?.icon).toBe('player.png');
    expect(desperationOn(state.enemyState!)?.icon).toBe('enemy.png');
  });

  it('gains one stack per round and grants 1% damageBoost per stack before round 100', () => {
    let state = makeCombatState(
      makeEntity('Player', 'player.png'),
      makeEntity('Enemy', 'enemy.png'),
      desperationStartRound,
    );

    for (let i = 0; i < 5; i++) {
      state = beginRound(state);
      state.roundNum++;
    }

    expect(desperationOn(state.playerState!)?.stacks).toBe(5);
    expect(desperationOn(state.enemyState!)?.stacks).toBe(5);

    expect(getVariablesFromEntity(state.playerState!, state.enemyState!).get('damageBoost')).toBe(
      5,
    );
    expect(getVariablesFromEntity(state.enemyState!, state.playerState!).get('damageBoost')).toBe(
      5,
    );
  });

  it('ramps newly gained Desperation stacks 3x after round 100', () => {
    let state = makeCombatState(
      makeEntity('Player', 'player.png', desperationStartRound),
      makeEntity('Enemy', 'enemy.png', desperationStartRound),
      desperationStartRound,
    );

    for (let round = desperationStartRound; round < desperationPenaltyStartRound; round++) {
      state = beginRound(state);
      state.roundNum++;
      mutateCombatEntity(state.playerState!, (entity) => {
        entity.currentRound = state.roundNum;
      });
      mutateCombatEntity(state.enemyState!, (entity) => {
        entity.currentRound = state.roundNum;
      });
    }

    expect(getVariablesFromEntity(state.playerState!, state.enemyState!).get('damageBoost')).toBe(
      desperationPenaltyStartRound - desperationStartRound,
    );

    state = beginRound(state);

    expect(desperationOn(state.playerState!)?.stacks).toBe(
      desperationPenaltyStartRound - desperationStartRound + 1,
    );
    expect(getVariablesFromEntity(state.playerState!, state.enemyState!).get('damageBoost')).toBe(
      desperationPenaltyStartRound - desperationStartRound + 3,
    );
    expect(getVariablesFromEntity(state.enemyState!, state.playerState!).get('damageBoost')).toBe(
      desperationPenaltyStartRound - desperationStartRound + 3,
    );
  });

  it('reduces healing, barrier, and temporary health gains after round 100', () => {
    const state = beginRound(
      makeCombatState(
        makeEntity('Player', 'player.png', desperationPenaltyStartRound),
        makeEntity('Enemy', 'enemy.png', desperationPenaltyStartRound),
        desperationPenaltyStartRound,
      ),
    );

    for (const [holder, opponent] of [
      [state.playerState!, state.enemyState!],
      [state.enemyState!, state.playerState!],
    ]) {
      const variables = getVariablesFromEntity(holder, opponent);
      expect(variables.get('healingBoost')).toBe(-desperationPenaltyPerRound);
      expect(variables.get('barrierBoost')).toBe(-desperationPenaltyPerRound);
      expect(variables.get('temphpBoost')).toBe(-desperationPenaltyPerRound);
    }
  });

  it('does not penalize sustain at round 100 and caps penalties at 100%', () => {
    const atRound100 = beginRound(
      makeCombatState(
        makeEntity('Player', 'player.png', desperationPenaltyStartRound - 1),
        makeEntity('Enemy', 'enemy.png', desperationPenaltyStartRound - 1),
        desperationPenaltyStartRound - 1,
      ),
    );
    const beforePenalty = getVariablesFromEntity(atRound100.playerState!, atRound100.enemyState!);
    expect(beforePenalty.get('healingBoost')).toBe(0);
    expect(beforePenalty.get('barrierBoost')).toBe(0);
    expect(beforePenalty.get('temphpBoost')).toBe(0);

    const atRound133 = beginRound(
      makeCombatState(
        makeEntity('Player', 'player.png', 132),
        makeEntity('Enemy', 'enemy.png', 132),
        132,
      ),
    );
    const rampingPenalty = getVariablesFromEntity(atRound133.playerState!, atRound133.enemyState!);
    expect(rampingPenalty.get('healingBoost')).toBe(-99);
    expect(rampingPenalty.get('barrierBoost')).toBe(-99);
    expect(rampingPenalty.get('temphpBoost')).toBe(-99);

    const atRound200 = beginRound(
      makeCombatState(
        makeEntity(
          'Player',
          'player.png',
          desperationPenaltyStartRound + desperationPenaltyLimit - 1,
        ),
        makeEntity(
          'Enemy',
          'enemy.png',
          desperationPenaltyStartRound + desperationPenaltyLimit - 1,
        ),
        desperationPenaltyStartRound + desperationPenaltyLimit - 1,
      ),
    );
    const cappedPenalty = getVariablesFromEntity(atRound200.playerState!, atRound200.enemyState!);
    expect(cappedPenalty.get('healingBoost')).toBe(-desperationPenaltyLimit);
    expect(cappedPenalty.get('barrierBoost')).toBe(-desperationPenaltyLimit);
    expect(cappedPenalty.get('temphpBoost')).toBe(-desperationPenaltyLimit);
  });
});
