import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { executeTechnique } from '../executeTechnique';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { transcendentJoy } from '../../data/life/essence/elationEssence';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';
import { resolveEnglish } from '../../util/translation';

beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((stat) => [stat, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[], stats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100_000, maxhp: 100_000, power: 100, ...stats },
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
  });

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    player: undefined,
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 1,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    gameFlags: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
  });

const testTechnique: Technique = {
  name: 'Test Attack',
  icon: '',
  type: 'weapon',
  realm: 'coreFormation',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

const makeAnticipation = (): Buff => ({
  ...transcendentJoy,
  internalState: { counter: 0, criticalThisTechnique: 0 },
});

const getCounter = (player: CombatEntity): number =>
  player.buffs.find((buff) => buff.name === transcendentJoy.name)?.internalState?.counter ?? -1;

describe('Overwhelming Anticipation reset (issue #16297)', () => {
  it('leaves the counter at zero after a critical hit', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const player = makeEntity([makeAnticipation()], { critchance: 100, critmultiplier: 200 });
    const enemy = makeEntity([]);
    const combatState = makeCombatState(player, enemy);

    executeTechnique(
      testTechnique,
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.test',
    );

    expect(
      combatState.combatLog.some((entry) =>
        resolveEnglish(entry.message).includes('Critical Hit'),
      ),
    ).toBe(true);
    expect(getCounter(player)).toBe(0);
    expect(
      player.buffs.find((buff) => buff.name === transcendentJoy.name)?.internalState
        ?.criticalThisTechnique,
    ).toBe(0);
  });

  it('increments the counter after a noncritical hit', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const player = makeEntity([makeAnticipation()]);
    const enemy = makeEntity([]);

    executeTechnique(
      testTechnique,
      player,
      enemy,
      makeRoundState(),
      makeCombatState(player, enemy),
      'combat.test',
    );

    expect(getCounter(player)).toBe(1);
  });
});
