import { beforeAll, describe, expect, it } from 'vitest';
import { doEndOfRoundBuffs } from '../roundHandling';
import { executeTechnique } from '../executeTechnique';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { forgeShardCannon } from '../../data/techniques/weapon/4/forgeShardCannon';
import { reinforceWeaponry } from '../../data/techniques/weapon/1/reinforceWeaponry';
import { splinterBoreBuff } from '../../data/techniques/weapon/manual/6/splinterBore';
import { metalFragment, metalShard, weaponReuseTrigger } from '../../data/techniques/weapon/weapon';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity } from '../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 10000, maxhp: 10000, power: 1000 },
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

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

const makeFragmentTechnique = (fragments: number): Technique => ({
  name: 'Test: Make Fragments',
  icon: '',
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: { value: fragments, stat: undefined },
    },
  ],
});

describe('Forge Shard Cannon fragment damage batching', () => {
  it.each([0, 1, 3])('fires one cannon hit per batch with %i stacks of Splinter Bore', (stacks) => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);
    const initialEnemyHp = enemy.stats.hp;
    const fragmentDamage = player.stats.power * 0.31;

    player.buffs.push({ ...metalShard, stacks: 4, uniqueId: metalShard.name });

    if (stacks > 0) player.buffs.push({ ...splinterBoreBuff, stacks });

    executeTechnique(
      forgeShardCannon,
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1.player',
    );
    executeTechnique(
      makeFragmentTechnique(5),
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1.player',
    );
    const hpAfterFirstShot = enemy.stats.hp;
    executeTechnique(
      makeFragmentTechnique(2),
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1.player',
    );

    expect(player.buffs.find((buff) => buff.name === metalShard.name)?.stacks ?? 0).toBe(
      stacks ? 0 : 2,
    );
    expect(player.buffs.some((buff) => buff.name === 'Fragment Cannon')).toBe(true);
    const hpMessages = enemy.messages.filter((m) => m.bindPoint === 'hp');
    expect(hpMessages).toHaveLength(2);
    expect(player.buffs.some((buff) => buff.name === metalFragment.name)).toBe(false);
    expect(initialEnemyHp - hpAfterFirstShot).toBe(
      Math.ceil(fragmentDamage * 5 * (stacks ? 125 : 100) / 100),
    );
    expect(hpAfterFirstShot - enemy.stats.hp).toBe(
      Math.ceil(fragmentDamage * 2 * (stacks ? 110 : 100) / 100),
    );
  });

  it('breaks before firing if Splinter Bore upkeep is one shard short', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);
    player.buffs.push({ ...metalShard, stacks: 1 }, { ...splinterBoreBuff });
    for (const technique of [forgeShardCannon, makeFragmentTechnique(1)]) {
      executeTechnique(
        technique,
        player,
        enemy,
        makeRoundState(),
        combatState,
        'combat.round.1.player',
      );
    }
    expect(player.buffs.some((buff) => buff.name === 'Fragment Cannon')).toBe(false);
    expect(player.buffs.find((buff) => buff.name === metalShard.name)?.stacks).toBe(1);
    expect(player.buffs.find((buff) => buff.name === metalFragment.name)?.stacks).toBe(1);
    expect(enemy.stats.hp).toBe(enemy.stats.maxhp);
  });

  it('counts as a Dancing Weapon, keeps Temper on reuse, and doubles shot damage for the round', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);
    player.buffs.push(
      { ...metalShard, stacks: 12 },
      {
        ...splinterBoreBuff,
        triggeredBuffEffects: [
          {
            trigger: weaponReuseTrigger,
            effects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
          },
        ],
      },
    );
    const run = (technique: Technique) =>
      executeTechnique(
        technique,
        player,
        enemy,
        makeRoundState(),
        combatState,
        'combat.round.1.player',
      );
    run(forgeShardCannon);
    run(reinforceWeaponry);
    const hpBeforeReuse = enemy.stats.hp;
    run(forgeShardCannon);
    const cannons = player.buffs.filter((buff) => buff.name === 'Fragment Cannon');
    expect(cannons).toHaveLength(1);
    expect(Number(cannons[0].internalState?.temper)).toBe(2);
    expect(player.buffs.find((buff) => buff.name === splinterBoreBuff.name)?.stacks).toBe(2);
    expect(enemy.stats.hp).toBe(hpBeforeReuse);
    run(makeFragmentTechnique(1));
    expect(hpBeforeReuse - enemy.stats.hp).toBe(Math.ceil(310 * 1.2 * 2 * 1.05));
    doEndOfRoundBuffs(combatState);
    const hpNextRound = enemy.stats.hp;
    run(makeFragmentTechnique(1));
    expect(hpNextRound - enemy.stats.hp).toBe(Math.ceil(310 * 1.2 * 1.05));
  });
});
