// Behavioural regression test for issue #10437: Fungal Parasite must heal
// for half of its damaging hit.

import { beforeAll, it, describe, expect } from 'vitest';
import { executeTechnique } from '../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { fungalParasite } from './3/fungalParasite';
import { rot } from './blossom';
import type { CurrentCombatState } from '../../../types/combat';
import type { CombatEntity } from '../../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (hp: number, power: number, isEnemy: boolean): CombatEntity =>
  ({
    entityType: isEnemy ? 'Enemy' : 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp, maxhp: hp, power, defense: 0, protection: 0, dr: 0 },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

const innerBuff = (tech: typeof fungalParasite) => {
  const effect = tech.effects[0];
  if (effect.kind !== 'buffSelf') {
    throw new Error(`Expected buffSelf, got ${effect.kind}`);
  }
  return effect.buff;
};

const runFungalParasite = (stacks: number): { damage: number; heal: number } => {
  const player = makeEntity(1_000_000, 1000, false);
  player.buffs.push({ ...rot, stacks: 100, uniqueId: rot.name });
  const inner = { ...innerBuff(fungalParasite) };
  player.buffs.push({ ...inner, stacks, uniqueId: inner.name });
  // Wounded so the heal isn't fully capped at max HP.
  player.stats.hp = 500_000;

  const enemy = makeEntity(1_000_000, 1000, true);
  const enemyHpBefore = enemy.stats.hp;

  const combatState = makeCombatState(player, enemy);
  executeTechnique(fungalParasite, player, enemy, makeRoundState(), combatState, 'combat.test');

  return {
    damage: enemyHpBefore - enemy.stats.hp,
    heal: player.stats.hp - 500_000,
  };
};

describe('Fungal Parasite heal-to-damage ratio (issue #10437)', () => {
  it('heals for half of the damaging hit at 30 stacks', () => {
    const { damage, heal } = runFungalParasite(30);
    expect(damage).toBeGreaterThan(0);
    expect(heal).toBeGreaterThan(0);
    expect(damage).toBe(1050);
    expect(heal).toBe(Math.floor(damage / 2));
  });

  it('heals for half of the damaging hit at 3 stacks (no growth bonus)', () => {
    const { damage, heal } = runFungalParasite(3);
    expect(damage).toBeGreaterThan(0);
    expect(heal).toBeGreaterThan(0);
    expect(heal).toBe(Math.floor(damage / 2));
  });
});