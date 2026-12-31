import { doStartOfRoundBuffs } from './roundHandling';
import { barrier } from './effects/barrier';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { getThresholdCombatBuff } from '../util/getThresholdBuffs';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { beginRound, advanceRound } from './combatActions';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatEntity, PlayerEntity } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import type { Technique } from '../types/technique';
import { waitTechnique } from '../data/techniques/none/waitTechnique';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((stat) => [stat, 0])) as CombatStatsMap;

const makeTechnique = (name: string): Technique => ({
  name,
  icon: '',
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
});

const makeEntity = (entityType: 'Player' | 'Enemy', techniques: Technique[]): CombatEntity => ({
  entityType,
  name: entityType,
  image: '',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: {
    ...zeroStats(),
    hp: 100000,
    maxhp: 100000,
    power: entityType === 'Player' ? 100 : 0,
    openerBoost: entityType === 'Player' ? 50 : 0,
    finisherBoost: entityType === 'Player' ? 50 : 0,
  },
  stance: { name: 'Three Techniques', techniques },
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
});

const makeCombatState = (playerState: CombatEntity, enemyState: CombatEntity): CurrentCombatState =>
  ({
    player: {
      stances: [],
      knownTechniques: [],
      forename: 'Test',
      surname: 'Player',
    } as unknown as PlayerEntity,
    playerState,
    enemyState,
    breakthrough: undefined,
    enemies: [{ name: 'Dummy', realm: 'mundane' }],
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

describe('stance position boosts', () => {
  it('boosts the first and last techniques in a real stance', () => {
    const stance = [makeTechnique('First'), makeTechnique('Middle'), makeTechnique('Last')];
    const player = makeEntity('Player', stance);
    const enemy = makeEntity('Enemy', []);
    const state = makeCombatState(player, enemy);

    let runningState = beginRound(state);
    let previousHp = runningState.enemyState!.stats.hp;
    const damageByTechnique: number[] = [];

    while (runningState.roundState?.roundQueue.length) {
      runningState = advanceRound(runningState);
      const currentHp = runningState.enemyState!.stats.hp;
      if (currentHp < previousHp) {
        damageByTechnique.push(previousHp - currentHp);
      }
      previousHp = currentHp;
    }

    // Base damage is 100 per technique. Only the first and last positions get
    // the 50% opener/finisher boosts.
    expect(damageByTechnique).toEqual([150, 100, 150]);
  });

  it('allows a finisher before trailing empty-slot Wait techniques', () => {
    const finisher: Technique = {
      ...makeTechnique('Finisher'),
      stanceRestriction: 'finisher',
    };
    const player = makeEntity('Player', [makeTechnique('First'), finisher, waitTechnique]);
    const enemy = makeEntity('Enemy', []);
    const state = makeCombatState(player, enemy);

    let runningState = beginRound(state);
    const damageByTechnique: number[] = [];
    let previousHp = runningState.enemyState!.stats.hp;

    while (runningState.roundState?.roundQueue.length) {
      runningState = advanceRound(runningState);
      const currentHp = runningState.enemyState!.stats.hp;
      if (currentHp < previousHp) {
        damageByTechnique.push(previousHp - currentHp);
      }
      previousHp = currentHp;
    }

    expect(damageByTechnique).toEqual([150, 150]);
    expect(
      runningState.combatLog.some((entry) => entry.meta?.failedResource === 'stance:finisher'),
    ).toBe(false);
  });
});

describe('Heavenjudging Eyes stance finisher', () => {
  afterEach(() => vi.restoreAllMocks());
  it('guarantees crits only on the actual last technique, ignoring trailing waits', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    const player = makeEntity('Player', [
      makeTechnique('First'),
      makeTechnique('Last'),
      waitTechnique,
    ]);
    player.stats.openerBoost = 0;
    player.stats.finisherBoost = 0;
    player.stats.critmultiplier = 200;
    player.buffs.push(getThresholdCombatBuff('eyes', 'major', 0, 'Heavenjudging Eyes').buff);
    const enemy = makeEntity('Enemy', []);
    let state = beginRound(makeCombatState(player, enemy));
    let previousHp = state.enemyState!.stats.hp;
    const damage: number[] = [];
    while (state.roundState?.roundQueue.length) {
      state = advanceRound(state);
      const hp = state.enemyState!.stats.hp;
      if (hp < previousHp) damage.push(previousHp - hp);
      previousHp = hp;
    }
    expect(damage).toEqual([100, 200]);
  });
});

describe('Dantian awakening combat', () => {
  it.each([0, 1, 2])('restores missing round-peak barrier at threshold %i', (threshold) => {
    const player = makeEntity('Player', [makeTechnique('First')]);
    player.stats.maxbarrier = 100000;
    player.stats.barrier = 100000;
    player.stats.barrierBoost = 200;
    player.buffs.push(
      getThresholdCombatBuff('dantian', 'major', threshold, 'Everflowing Dantian').buff,
    );
    const state = makeCombatState(player, makeEntity('Enemy', []));
    doStartOfRoundBuffs(state);
    expect(player.stats.barrier).toBe(100000);
    mutateCombatEntity(player, (entity) => {
      entity.stats.barrier = 20000;
    });
    doStartOfRoundBuffs(state);
    const recovered = 20000 + 80000 * ((20 + 10 * threshold) / 100);
    expect(player.stats.barrier).toBe(recovered);
    expect(player.buffs[0].internalState?.roundBarrierPeak).toBe(recovered);
    // An unchanged round cannot repeatedly draw from the old opening peak.
    doStartOfRoundBuffs(state);
    expect(player.stats.barrier).toBe(recovered);
    mutateCombatEntity(player, (entity) => {
      entity.stats.barrier = 0;
    });
    doStartOfRoundBuffs(state);
    expect(player.stats.barrier).toBe(Math.floor(recovered * ((20 + 10 * threshold) / 100)));
  });
  it('tracks actual barrier peaks from gains, including gains above maximum barrier', () => {
    const player = makeEntity('Player', []);
    player.stats.maxbarrier = 1000;
    player.stats.barrier = 1000;
    player.buffs.push(getThresholdCombatBuff('dantian', 'major', 0, 'Everflowing Dantian').buff);
    const enemy = makeEntity('Enemy', []);
    const state = makeCombatState(player, enemy);
    doStartOfRoundBuffs(state);
    barrier(
      10000,
      player,
      enemy,
      getVariablesFromEntity(player),
      'Test',
      undefined,
      undefined,
      state,
      [],
      undefined,
      'combat.test',
      false,
    );
    const peak = player.stats.barrier;
    expect(peak).toBeGreaterThan(1000);
    expect(peak).toBeLessThan(11000);
    expect(player.buffs[0].internalState?.roundBarrierPeak).toBe(peak);
    mutateCombatEntity(player, (entity) => {
      entity.stats.barrier = 0;
    });
    barrier(
      100,
      player,
      enemy,
      getVariablesFromEntity(player),
      'Test',
      undefined,
      undefined,
      state,
      [],
      undefined,
      'combat.test',
      false,
    );
    expect(player.buffs[0].internalState?.roundBarrierPeak).toBe(peak);
    doStartOfRoundBuffs(state);
    expect(player.stats.barrier).toBe(100 + Math.floor((peak - 100) * 0.2));
  });
  it('scales Condensed damage at the reduced rate with barrier fullness', () => {
    const player = makeEntity('Player', []);
    player.stats.maxbarrier = 1000;
    player.stats.barrier = 3000;
    player.buffs.push(getThresholdCombatBuff('dantian', 'major', 1, 'Singularity Dantian').buff);
    expect(getVariablesFromEntity(player).get('damageBoost')).toBe(60);
    mutateCombatEntity(player, (entity) => {
      entity.stats.barrier = 15000;
    });
    expect(getVariablesFromEntity(player).get('damageBoost')).toBe(200);
    mutateCombatEntity(player, (entity) => {
      entity.stats.barrier = 250;
    });
    expect(getVariablesFromEntity(player).get('damageBoost')).toBe(5);
    mutateCombatEntity(player, (entity) => {
      entity.stats.maxbarrier = 0;
    });
    expect(getVariablesFromEntity(player).get('damageBoost')).toBe(0);
  });
});
