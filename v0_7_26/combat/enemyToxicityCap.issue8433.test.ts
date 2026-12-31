/**
 * Regression tests for issue #8433: enemy cultivators with no toxicity cap
 * could spam pill items indefinitely. The maintainer's request: track
 * toxicity on enemy cultivators and cap their ability to USE items by it.
 *
 * The bug: `getConsumePill` walks the pill list and marks each returned pill
 * as used without checking whether the pill's toxicity cost would push the
 * enemy past `maxtoxicity`. Repeated round-start invocations of
 * `doEnemyConsumePill` (one per `pillsPerRound`) could therefore keep consuming
 * high-toxicity items long after the enemy should have hit their cap.
 *
 * The fix: skip any pill whose toxicity cost would push the enemy past
 * `maxtoxicity`, mirroring the player's per-pill toxicity gate at
 * `src/screens/combat/CombatActionBar.tsx`.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { doEnemyConsumePill } from './enemyBehaviour';
import type { CombatEntity } from '../types/entity';
import type { EnemyEntity } from '../types/entity';
import type { CombatPillItem } from '../types/item';
import type { Buff } from '../types/buff';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CurrentCombatState } from '../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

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

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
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

const makePlayer = (): CombatEntity => makeBaseEntity('Player');

/**
 * Build a minimal CombatPillItem that costs some toxicity. The effects list
 * is empty so the test only cares about the toxicity gate, not the buff
 * application. `realm: 'any'` avoids realm-penalty skew so the math stays
 * predictable: `toxAmount = ceil(getMaxToxicity('coreFormation') * 0.3)`.
 */
const makeHighToxicityPill = (): CombatPillItem =>
  ({
    kind: 'pill',
    pillKind: 'combat',
    name: 'High Tox Pill',
    icon: 'pill.png',
    rarity: 'empowered',
    realm: 'any',
    toxicity: 0.3,
    effects: [],
    tooltip: undefined,
  }) as unknown as CombatPillItem;

const makeEnemyWith = (pills: EnemyEntity['pills']): EnemyEntity =>
  ({
    name: 'TestEnemy',
    image: '',
    imageScale: 1,
    realm: 'coreFormation',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    pills,
    pillsPerRound: 1,
    drops: [],
    shardMult: 0,
  }) as unknown as EnemyEntity;

describe('enemy pill consumption is capped by toxicity (issue #8433)', () => {
  it('enemy at max toxicity does NOT consume a pill whose cost would exceed the cap', () => {
    const enemy = makeBaseEntity('Enemy');
    enemy.stats.toxicity = 100;
    enemy.stats.maxtoxicity = 100;
    enemy.usedPills = [false];

    const enemyDef = makeEnemyWith([{ condition: '', pill: makeHighToxicityPill() }]);

    const state = makeCombatState(makePlayer(), enemy);
    doEnemyConsumePill(enemyDef, enemy, state.playerState!, state);

    expect(
      enemy.usedPills[0],
      'pill must NOT be marked used when enemy is already at max toxicity',
    ).toBe(false);

    expect(
      enemy.messages,
      'no pill-consumption message should be pushed when the cap blocks consumption',
    ).toEqual([]);
  });

  it('enemy below max toxicity DOES consume a pill and gains its toxicity cost', () => {
    const enemy = makeBaseEntity('Enemy');
    enemy.stats.toxicity = 0;
    enemy.stats.maxtoxicity = 1000;
    enemy.usedPills = [false];

    const enemyDef = makeEnemyWith([{ condition: '', pill: makeHighToxicityPill() }]);

    const state = makeCombatState(makePlayer(), enemy);
    const beforeTox = enemy.stats.toxicity;
    doEnemyConsumePill(enemyDef, enemy, state.playerState!, state);

    expect(
      enemy.usedPills[0],
      'pill should be marked used when enemy has toxicity headroom',
    ).toBe(true);

    expect(
      enemy.stats.toxicity,
      'consuming the pill must add its toxicity cost so the cap can bite next round',
    ).toBeGreaterThan(beforeTox);
  });

  it('enemy toxicity is clamped, not exceeded, by the cost of a single consumable', () => {
    // Edge case: toxicity was 0, pill cost is small relative to maxtoxicity;
    // after consumption toxicity must be a finite, non-negative number that
    // does not exceed maxtoxicity.
    const enemy = makeBaseEntity('Enemy');
    enemy.stats.toxicity = 0;
    enemy.stats.maxtoxicity = 1000;
    enemy.usedPills = [false];

    const enemyDef = makeEnemyWith([{ condition: '', pill: makeHighToxicityPill() }]);

    const state = makeCombatState(makePlayer(), enemy);
    doEnemyConsumePill(enemyDef, enemy, state.playerState!, state);

    expect(enemy.stats.toxicity).toBeGreaterThanOrEqual(0);
    expect(enemy.stats.toxicity).toBeLessThanOrEqual(enemy.stats.maxtoxicity);
  });
});