import { beforeAll, describe, expect, it } from 'vitest';
import type { CurrentCombatState } from '../types/combat';
import type { CombatEntity } from '../types/entity';
import type { CombatStatsMap } from '../types/stat';
import type { Technique } from '../types/technique';
import { returningTideBuff } from '../data/items/condensationArt/returningTideArt';
import { createDefaultEntity } from '../util/buffTooltipHelpers';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { barrierDebtBuff } from './barrierDebt';
import { barrier } from './effects/barrier';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { executeTechnique } from './executeTechnique';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const makeEntity = (stats: Partial<CombatStatsMap> = {}): CombatEntity => {
  const entity = createDefaultEntity();
  entity.stats = { ...entity.stats, excessDropletsBarrierCost: 100, ...stats };
  return entity;
};

const makeState = (player: CombatEntity, enemy = makeEntity()): CurrentCombatState => ({
  player: undefined,
  playerState: player,
  breakthrough: undefined,
  playerStanceData: undefined,
  enemies: [],
  foughtEnemies: [],
  enemyState: enemy,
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
  combatLog: [],
  gameFlags: {},
  precalculatedLoot: [],
  lootBurstTriggered: false,
  lootBurstQueue: [],
});

const debt = (entity: CombatEntity) =>
  entity.buffs.find((buff) => buff.name === barrierDebtBuff.name);

const use = (
  entity: CombatEntity,
  state: CurrentCombatState,
  cost = 1,
  effects: Technique['effects'] = [],
) => {
  entity.animations = [];
  executeTechnique(
    { name: 'Droplet test', icon: '', type: 'none', dropletCost: cost, effects },
    entity,
    entity,
    { techniques: [], used: [], doneUltimate: false },
    state,
    'test',
  );
};

const gainBarrier = (entity: CombatEntity, state: CurrentCombatState, amount: number) =>
  barrier(
    amount,
    entity,
    entity,
    {},
    undefined,
    undefined,
    undefined,
    state,
    [],
    undefined,
    'test',
    false,
  );

describe('barrier debt for missing Qi Droplets', () => {
  it('creates a separate buff using max barrier without spending current barrier', () => {
    const entity = makeEntity({ barrier: 50, qiDroplets: 1, excessDropletsBarrierCost: 0 });
    entity.buffs = [{ ...returningTideBuff }];
    const state = makeState(entity);

    use(entity, state, 3);

    expect(entity.stats.qiDroplets).toBe(0);
    expect(entity.qiDropletsUsed).toBe(3);
    expect(entity.stats.barrier).toBe(50);
    expect(debt(entity)?.internalState?.barrierDebt).toBe(600);
    expect(
      entity.buffs.find((buff) => buff.name === returningTideBuff.name)?.internalState,
    ).toBeUndefined();
    expect(entity.excessDropletsSpentRound).toBeUndefined();
  });

  it('blocks another barrier replacement while debt exists, even in later rounds', () => {
    const entity = makeEntity();
    const state = makeState(entity);
    use(entity, state);
    gainBarrier(entity, state, 40);

    expect(debt(entity)?.internalState?.barrierDebt).toBe(60);
    expect(entity.stats.barrier).toBe(0);
    use(entity, state);
    expect(entity.animations).toContain('failedTechnique');
    state.roundNum++;
    use(entity, state);
    expect(entity.animations).toContain('failedTechnique');
    expect(debt(entity)?.internalState?.barrierDebt).toBe(60);
  });

  it('removes the buff on exact repayment and allows repeated uses in the same round', () => {
    const entity = makeEntity({ excessDropletsBarrierCost: 0 });
    entity.buffs = [{ ...returningTideBuff }];
    const state = makeState(entity);

    for (let i = 0; i < 4; i++) {
      use(entity, state, 1, [{ kind: 'barrier', amount: { value: 100, stat: undefined } }]);
      expect(entity.animations).not.toContain('failedTechnique');
      expect(debt(entity)?.internalState?.barrierDebt).toBe(200);
      gainBarrier(entity, state, 100);
      gainBarrier(entity, state, 100);
      expect(debt(entity)).toBeUndefined();
      expect(entity.stats.barrier).toBe(0);
    }

    expect(state.roundNum).toBe(1);
    expect(entity.buffs.find((buff) => buff.name === 'Returning Tide Reserve')?.stacks).toBe(4);
    expect(entity.excessDropletsSpentRound).toBeUndefined();
  });

  it('gives leftover barrier after repaying the debt', () => {
    const entity = makeEntity({ excessDropletsBarrierCost: 50 });
    const state = makeState(entity);
    use(entity, state);
    gainBarrier(entity, state, 70);

    expect(debt(entity)).toBeUndefined();
    expect(entity.stats.barrier).toBe(20);
  });

  it('allows real droplets to be spent while debt exists', () => {
    const entity = makeEntity();
    const state = makeState(entity);
    use(entity, state);
    mutateCombatEntity(entity, (e) => {
      e.stats.qiDroplets = 1;
    });
    use(entity, state);

    expect(entity.animations).not.toContain('failedTechnique');
    expect(entity.stats.qiDroplets).toBe(0);
    expect(debt(entity)?.internalState?.barrierDebt).toBe(100);
  });

  it('preserves the three missing droplets per technique limit', () => {
    const entity = makeEntity({ qiDroplets: 1 });
    const state = makeState(entity);
    use(entity, state, 5);

    expect(entity.animations).toContain('failedTechnique');
    expect(entity.stats.qiDroplets).toBe(1);
    expect(debt(entity)).toBeUndefined();
    use(entity, state, 4);
    expect(entity.animations).not.toContain('failedTechnique');
    expect(debt(entity)?.internalState?.barrierDebt).toBe(300);
  });

  it.each([{ dropletsDisabled: 1 }, { maxbarrier: 0 }, { excessDropletsBarrierCost: 0 }])(
    'rejects barrier replacement when unavailable: %o',
    (stats) => {
      const entity = makeEntity(stats);
      use(entity, makeState(entity));
      expect(entity.animations).toContain('failedTechnique');
      expect(debt(entity)).toBeUndefined();
    },
  );

  it('keeps health replacement limited to once per round while barrier debt exists', () => {
    const entity = makeEntity({ excessDropletsCost: 1 });
    const state = makeState(entity);
    use(entity, state);
    expect(entity.stats.hp).toBe(1000);
    use(entity, state);
    expect(entity.animations).not.toContain('failedTechnique');
    expect(entity.stats.hp).toBe(990);
    expect(entity.excessHpDropletsSpent).toBe(1);
    use(entity, state);
    expect(entity.animations).toContain('failedTechnique');

    gainBarrier(entity, state, 100);
    use(entity, state);
    expect(entity.animations).not.toContain('failedTechnique');
    expect(debt(entity)?.internalState?.barrierDebt).toBe(100);
    expect(entity.excessHpDropletsSpent).toBe(1);
  });
});
