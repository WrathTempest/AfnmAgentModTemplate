import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import type { Buff } from '../../../../../types/buff';
import type { CurrentCombatState, EntityRoundState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';
import type { Technique } from '../../../../../types/technique';
import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { moonlight, sunlight } from '../../../celestial/celestial';
import { galeAspect, thunderAspect } from '../../../cloud/cloud';
import { heavensRuleTheSkiesBuff } from './heavensRuleTheSkies';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState => ({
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

const conversionTechnique = (source: Buff, target: Buff): Technique => ({
  name: 'Light Conversion Test Technique',
  icon: '',
  type: 'celestial',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'convertSelf',
      source,
      target,
      amount: { value: 1, stat: undefined },
    },
  ],
});

const runConversion = (
  direction: 'sunToMoon' | 'moonToSun',
  aspectStacks: number,
  hasSource = true,
) => {
  const player = createDefaultEntity();
  const enemy = createDefaultEntity();
  player.realm = 'coreFormation';
  enemy.realm = 'coreFormation';
  player.stats.maxbarrier = 1000;
  enemy.stats.hp = 10000;
  enemy.stats.maxhp = 10000;
  const source = direction === 'sunToMoon' ? sunlight : moonlight;
  const target = direction === 'sunToMoon' ? moonlight : sunlight;
  const aspect = direction === 'sunToMoon' ? thunderAspect : galeAspect;
  player.buffs.push({ ...heavensRuleTheSkiesBuff, uniqueId: 'heavens-rule-test' });
  if (hasSource) {
    player.buffs.push({
      ...source,
      uniqueId: source.name,
      stats: undefined,
      triggeredBuffEffects: [],
    });
  }
  if (aspectStacks > 0) player.buffs.push({ ...aspect, stacks: aspectStacks });
  const roundState: EntityRoundState = { techniques: [], used: [], doneUltimate: false };

  executeTechnique(
    conversionTechnique(source, target),
    player,
    enemy,
    roundState,
    makeCombatState(player, enemy),
    'test.heavensRule',
  );

  return { damage: 10000 - enemy.stats.hp, barrier: player.stats.barrier };
};

describe('Heavens Rule the Skies', () => {
  it('deals damage only on Sunlight to Moonlight conversion with Thunder thresholds', () => {
    expect(runConversion('sunToMoon', 0)).toEqual({ damage: 100, barrier: 0 });
    expect(runConversion('sunToMoon', 3).damage).toBe(200);
    expect(runConversion('sunToMoon', 7).damage).toBe(300);
    expect(runConversion('sunToMoon', 12).damage).toBe(400);
    expect(runConversion('sunToMoon', 3, false).damage).toBe(0);
  });

  it('grants barrier only on Moonlight to Sunlight conversion with Gale thresholds', () => {
    expect(runConversion('moonToSun', 0)).toEqual({ damage: 0, barrier: 100 });
    expect(runConversion('moonToSun', 2).barrier).toBe(200);
    expect(runConversion('moonToSun', 9).barrier).toBe(300);
    expect(runConversion('moonToSun', 21).barrier).toBe(400);
    expect(runConversion('moonToSun', 2, false).barrier).toBe(0);
    expect(heavensRuleTheSkiesBuff.onRoundEffects).toBeUndefined();
  });
});
