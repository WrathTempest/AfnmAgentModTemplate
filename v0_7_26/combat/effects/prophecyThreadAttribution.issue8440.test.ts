/**
 * Issue #8440: prophecy / lifeform-thread damageSelf must attribute to the
 * buff applier (LIFEFORM), not the player.
 */
import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { executeTechnique } from '../executeTechnique';
import { doomedFate, markOfRuin } from '../../data/life/forms/tier1/fatewoven';
import { fateThread } from '../../data/life/forms/tier2/fatewoven/fatespinner';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  entityType: 'Player' | 'Enemy' | 'Lifeform',
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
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
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

// Mark / thread's `applicationEntity` is set to whichever entity fires the
// `buffTarget`, so the LIFEFORM (the buff applier) must be the source of the
// applying technique - not the player.
const applyBuffFromLifeform = (
  buff: Buff,
  count: number,
  lifeform: CombatEntity,
  enemy: CombatEntity,
  state: CurrentCombatState,
) => {
  const tech: Technique = {
    name: 'apply ' + buff.name,
    icon: '',
    type: 'none',
    realm: 'qiCondensation',
    effects: Array.from({ length: count }, () => ({
      kind: 'buffTarget' as const,
      buff,
      amount: { value: buff.stacks, stat: undefined },
    })),
  };
  executeTechnique(tech, lifeform, enemy, makeRoundState(), state, 'combat.round.1');
};

const sumTrackedDamage = (entity: CombatEntity): number =>
  Object.values(entity.effectTracking).reduce((sum, t) => sum + (t.damage ?? 0), 0);

describe('Issue #8440: prophecy + thread damage attribution', () => {
  test('PROPHECY MARK damageSelf tracks on the LIFEFORM, not the player', () => {
    // LIFEFORM power seeds the mark's damageThreshold / amount
    // (baseEntity = applicationEntity in executeBuff), keep it low.
    const player = makeEntity('Player');
    const lifeform = makeEntity('Lifeform', [], { power: 1 });
    const enemy = makeEntity('Enemy', [], { power: 1, hp: 100000, maxhp: 100000 });
    const state = makeCombatState(player, enemy);

    applyBuffFromLifeform(doomedFate, 1, lifeform, enemy, state);

    const playerTrackedBefore = sumTrackedDamage(player);
    const lifeformTrackedBefore = sumTrackedDamage(lifeform);

    // 100 damage crosses the 1 * 3.75 * 3 = 11.25 threshold.
    const bigHit: Technique = {
      name: 'Big Hit',
      icon: '',
      type: 'none',
      realm: 'qiCondensation',
      effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
    };
    executeTechnique(bigHit, player, enemy, makeRoundState(), state, 'combat.round.1');

    expect(enemy.stats.hp).toBeLessThan(enemy.stats.maxhp);

    expect(Object.keys(player.effectTracking)).toEqual(['Big Hit']);
    expect(sumTrackedDamage(player) - playerTrackedBefore).toBe(100);

    expect(Object.keys(lifeform.effectTracking)).toContain('Mark of Pain');
    expect(sumTrackedDamage(lifeform) - lifeformTrackedBefore).toBeGreaterThan(0);
  });

  test('PROPHECY MARK damageSelf does NOT fire damageHp on the player', () => {
    // If the prophecy damageSelf attributed damageHp to the player, the
    // counter would increment beyond the single big-hit baseline.
    const player = makeEntity('Player');
    const lifeform = makeEntity('Lifeform', [], { power: 1 });
    const enemy = makeEntity('Enemy', [], { power: 1, hp: 100000, maxhp: 100000 });
    const state = makeCombatState(player, enemy);

    const damageHpCounter: Buff = {
      name: 'Test DamageHp Counter',
      icon: '',
      canStack: false,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'damageHp',
          effects: [
            {
              kind: 'buffSelf',
              buff: {
                name: 'DamageHp Stack',
                icon: '',
                canStack: true,
                stacks: 0,
                stats: undefined,
              },
              amount: { value: 1, stat: undefined },
            },
          ],
        },
      ],
    } as unknown as Buff;
    player.buffs.push(damageHpCounter);
    const damageHpStackBefore =
      player.buffs.find((b) => b.name === 'DamageHp Stack')?.stacks ?? 0;

    applyBuffFromLifeform(doomedFate, 1, lifeform, enemy, state);

    const bigHit: Technique = {
      name: 'Big Hit',
      icon: '',
      type: 'none',
      realm: 'qiCondensation',
      effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
    };
    executeTechnique(bigHit, player, enemy, makeRoundState(), state, 'combat.round.1');

    const newDamageHpStacks =
      (player.buffs.find((b) => b.name === 'DamageHp Stack')?.stacks ?? 0) -
      damageHpStackBefore;

    // Big hit alone should fire exactly one damageHp on the player.
    expect(newDamageHpStacks).toBe(1);
  });

  test('FATE THREAD damageSelf tracks on the LIFEFORM, not the player', () => {
    const player = makeEntity('Player');
    const lifeform = makeEntity('Lifeform', [], { power: 1 });
    const enemy = makeEntity('Enemy', [], { power: 1, hp: 1000000, maxhp: 1000000 });
    const state = makeCombatState(player, enemy);

    applyBuffFromLifeform(markOfRuin, 1, lifeform, enemy, state);
    applyBuffFromLifeform(fateThread, 1, lifeform, enemy, state);

    // 12 hits crosses Mark of Ruin's hit threshold of 9.
    const hit: Technique = {
      name: 'Hit',
      icon: '',
      type: 'none',
      realm: 'qiCondensation',
      effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
    };
    for (let i = 0; i < 12; i++) {
      executeTechnique(hit, player, enemy, makeRoundState(), state, 'combat.round.1');
    }

    expect(enemy.stats.hp).toBeLessThan(enemy.stats.maxhp);

    expect(Object.keys(player.effectTracking)).toEqual(['Hit']);

    const lifeformTrackedKeys = Object.keys(lifeform.effectTracking);
    expect(lifeformTrackedKeys).toContain('Mark of Ruin');
    expect(lifeformTrackedKeys).toContain('Fate Thread');
  });
});
