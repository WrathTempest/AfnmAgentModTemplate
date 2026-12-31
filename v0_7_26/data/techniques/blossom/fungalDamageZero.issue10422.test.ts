// Behavioural regression test for issue #10422: fungal self-buffs deal 0 damage
// when stacks < 3 because eqn floor(stacks / 3) * (...) returns 0.

import { beforeAll, it, describe, expect } from 'vitest';
import { executeTechnique } from '../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { fungalDeathbloom } from './4/fungalDeathbloom';
import { fungalParasite } from './3/fungalParasite';
import { fungalVinelash } from './6/fungalVinelash';
import { fungalBlight } from './2/fungalBlight';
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

const innerBuff = (tech: typeof fungalDeathbloom) => {
  const effect = tech.effects[0];
  if (effect.kind !== 'buffSelf') {
    throw new Error(`Expected buffSelf, got ${effect.kind}`);
  }
  return effect.buff;
};

const runOneTechnique = (
  tech: typeof fungalDeathbloom,
  initialStacks: number,
): { enemyHpBefore: number; enemyHpAfter: number } => {
  const player = makeEntity(1_000_000, 1000, false);
  player.buffs.push({ ...rot, stacks: 100, uniqueId: rot.name });
  const inner = { ...innerBuff(tech) };
  player.buffs.push({ ...inner, stacks: initialStacks, uniqueId: inner.name });

  const enemy = makeEntity(1_000_000, 1000, true);
  const enemyHpBefore = enemy.stats.hp;
  const combatState = makeCombatState(player, enemy);
  executeTechnique(tech, player, enemy, makeRoundState(), combatState, 'combat.test');
  return { enemyHpBefore, enemyHpAfter: enemy.stats.hp };
};

describe('Fungal damage is non-zero for any positive stacks (issue #10422)', () => {
  for (const [label, tech] of [
    ['Fungal Deathbloom', fungalDeathbloom],
    ['Fungal Parasite', fungalParasite],
    ['Fungal Vinelash', fungalVinelash],
    ['Fungal Blight', fungalBlight],
  ] as const) {
    it(`${label} at 1 stack deals damage > 0`, () => {
      const { enemyHpBefore, enemyHpAfter } = runOneTechnique(tech, 1);
      expect(enemyHpAfter).toBeLessThan(enemyHpBefore);
    });

    it(`${label} at 2 stacks deals damage > 0`, () => {
      const { enemyHpBefore, enemyHpAfter } = runOneTechnique(tech, 2);
      expect(enemyHpAfter).toBeLessThan(enemyHpBefore);
    });
  }
});
