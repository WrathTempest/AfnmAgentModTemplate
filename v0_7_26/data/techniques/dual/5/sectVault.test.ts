import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../combat/effects/triggerEffectsImpl';
import { executeBuff } from '../../../../combat/effects/executeBuff';
import type { CurrentCombatState } from '../../../../types/combat';
import type { CombatEntity } from '../../../../types/entity';
import type { Buff } from '../../../../types/buff';
import type { Technique } from '../../../../types/technique';
import { createDefaultEntity } from '../../../../util/buffTooltipHelpers';
import { getVariablesFromEntity } from '../../../../util/getVariablesFromEntity';
import { evaluateScaling } from '../../../../util/evaluateScaling';
import { flag } from '../../../../util/flag';
import { getBuffTooltipString } from '../../../../util/getBuffTooltipString';
import { flow } from '../../fist/flow';
import {
  aspectType,
  blizzardAspect,
  clouds,
  galeAspect,
  mistAspect,
  monsoonAspect,
  thunderAspect,
} from '../../cloud/cloud';
import { dancingWeaponFlag, metalShard } from '../../weapon/weapon';
import { bloodCorruption, ritualEndedTrigger } from '../../blood/blood';
import { ritualOfWounding } from '../../blood/2/ritualOfWounding';
import { forgeDancingSword } from '../../weapon/1/forgeDancingSword';
import { forgeDancingDagger } from '../../weapon/2/forgeDancingDagger';
import { fungalBuffType } from '../../blossom/blossom';
import { sunlight, moonlight } from '../../celestial/celestial';
import { trifoldTransmutation } from './sectVault/trifoldTransmutation';
import { annihilationOfAllThings } from './sectVault/annihilationOfAllThings';
import { stormforgedRequiem } from './sectVault/stormforgedRequiem';
import { dancingArsenalS } from '../../../items/clothing/dancingArsenal';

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

const run = (technique: Technique, stacks: number[], extraBuffs: Buff[] = []) => {
  const player = createDefaultEntity();
  const enemy = createDefaultEntity();
  player.realm = 'pillarCreation';
  player.stats.qiDroplets = 5;
  player.stats.maxbarrier = 100000;
  player.buffs = [flow, clouds, metalShard]
    .map((buff, i) => ({ ...buff, stacks: stacks[i] }))
    .filter((buff) => buff.stacks > 0)
    .concat(extraBuffs);
  executeTechnique(
    technique,
    player,
    enemy,
    { techniques: [], used: [], doneUltimate: false },
    makeCombatState(player, enemy),
    'test.vault',
  );
  return player;
};

const getDancingArsenalBuff = (): Buff => {
  const buff = dancingArsenalS.buffs?.[0]?.buff;
  if (!buff) throw new Error('Dancing Arsenal S has no buff');
  return buff;
};

describe('Pillar Creation vault techniques', () => {
  it('rotates all starting resources without cascading newly gained stacks', () => {
    const player = run(trifoldTransmutation, [5, 9, 3]);
    const variables = getVariablesFromEntity(player);
    expect(variables.get(flag(flow.name))).toBe(3);
    expect(variables.get(flag(clouds.name))).toBe(5);
    expect(variables.get(flag(metalShard.name))).toBe(9);
  });
  it('works when only one resource is present', () => {
    const player = run(trifoldTransmutation, [5, 0, 0]);
    expect(player.buffs.find((buff) => buff.name === clouds.name)?.stacks).toBe(5);
    expect(player.buffs.find((buff) => buff.name === metalShard.name)).toBeUndefined();
  });
  it('converts resources instantly without firing triggers or interception', () => {
    const arsenal = getDancingArsenalBuff();
    const interceptor: Buff = {
      name: 'Transmutation Interceptor',
      icon: 'test',
      canStack: true,
      stats: undefined,
      stacks: 1,
      interceptBuffEffects: [{ buff: clouds, effects: [], blockAmount: { value: 1, stat: undefined } }],
    };
    const actionListener: Buff = {
      name: 'Technique Effect Listener',
      icon: 'test',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        {
          trigger: 'technique.use.consumeSelf',
          effects: [{ kind: 'buffSelf', buff: flow, amount: { value: 100, stat: undefined } }],
        },
        {
          trigger: 'use.buffSelf',
          effects: [{ kind: 'buffSelf', buff: flow, amount: { value: 100, stat: undefined } }],
        },
      ],
    };
    const player = run(trifoldTransmutation, [5, 9, 3], [arsenal, interceptor, actionListener]);
    const variables = getVariablesFromEntity(player);
    expect(variables.get(flag(flow.name))).toBe(3);
    expect(variables.get(flag(clouds.name))).toBe(5);
    expect(variables.get(flag(metalShard.name))).toBe(9);
  });
  it('Dancing Arsenal S gains Metal Shards when Flow is spent', () => {
    const player = run(
      {
        name: 'Spend Flow',
        icon: 'test',
        type: 'fist',
        costs: [{ buff: flow, amount: 1 }],
        effects: [],
      },
      [1, 0, 0],
      [getDancingArsenalBuff()],
    );
    expect(player.buffs.find((buff) => buff.name === metalShard.name)?.stacks).toBe(5);
  });
  it('Stormforged Requiem grows every existing aspect and tempers all weapons for each Ritual ending', () => {
    const player = run(stormforgedRequiem, [0, 0, 0]);
    const enemy = createDefaultEntity();
    enemy.stats.hp = enemy.stats.maxhp = 100000;
    const combatState = makeCombatState(player, enemy);
    const aspects = [thunderAspect, galeAspect, mistAspect, monsoonAspect, blizzardAspect];
    const weapons = [forgeDancingSword, forgeDancingDagger].map((technique, i) => {
      const effect = technique.effects.find(
        (effect) => effect.kind === 'buffSelf' && effect.buff.buffType === dancingWeaponFlag,
      );
      if (!effect || effect.kind !== 'buffSelf') throw new Error('Missing Dancing Weapon');
      return { ...effect.buff, uniqueId: `weapon-${i}`, internalState: { temper: i * 3 } };
    });
    const ritualEffect = ritualOfWounding.effects[0];
    if (ritualEffect.kind !== 'buffSelf') throw new Error('Missing Ritual');
    const rituals = [0, 1].map((i) => ({
      ...ritualEffect.buff,
      uniqueId: `ritual-${i}`,
      internalState: { rounds: 1 },
    }));
    player.buffs = [
      ...player.buffs,
      ...aspects.map((buff, i) => ({ ...buff, stacks: i + 1 })),
      ...weapons,
      ...rituals,
    ];

    rituals.forEach((ritual, ended) => {
      executeBuff(ritual.onRoundEffects ?? [], ritual, player, enemy, combatState, []);
      aspects.forEach((aspect, i) => {
        expect(player.buffs.find((buff) => buff.name === aspect.name)?.stacks).toBe(i + ended + 2);
      });
      weapons.forEach((weapon, i) => {
        expect(
          player.buffs.find((buff) => buff.uniqueId === weapon.uniqueId)?.internalState?.temper,
        ).toBe(i * 3 + ended + 1);
      });
      expect(player.buffs.find((buff) => buff.uniqueId === ritual.uniqueId)).toBeUndefined();
    });
  });
  it('Stormforged Requiem does not create absent aspects or consume resources', () => {
    const player = run(stormforgedRequiem, [5, 9, 3]);
    const enemy = createDefaultEntity();
    triggerEffectsImpl(ritualEndedTrigger, player, enemy, makeCombatState(player, enemy), []);
    expect(player.buffs.filter((buff) => buff.buffType === aspectType)).toHaveLength(0);
    const variables = getVariablesFromEntity(player);
    expect(variables.get(flag(flow.name))).toBe(5);
    expect(variables.get(flag(clouds.name))).toBe(9);
    expect(variables.get(flag(metalShard.name))).toBe(3);
  });
  it('Stormforged Requiem resolves both tooltip amounts from its effects', () => {
    const effect = stormforgedRequiem.effects[0];
    if (effect.kind !== 'buffSelf') throw new Error('Missing Requiem buff');
    const tooltip = getBuffTooltipString(effect.buff).tooltip.replace(/<[^>]*>/g, '');
    expect(tooltip).toContain('add 1 stack to every Storm Aspect buff currently on you');
    expect(tooltip).toContain('Temper all your Dancing Weapons by 1');
    expect(tooltip).not.toContain('{');
  });
  it('multiplies corruption, whole fungal groups and combined light bonuses', () => {
    const damage = annihilationOfAllThings.effects[0];
    if (damage.kind !== 'damage') throw new Error('Missing damage effect');
    const variables = {
      power: 100,
      [flag(bloodCorruption.name)]: 2,
      [flag(fungalBuffType)]: 9,
      [flag(sunlight.name)]: 3,
      [flag(moonlight.name)]: 4,
    };
    expect(evaluateScaling(damage.amount, variables, 1)).toBe(384);
    variables[flag(fungalBuffType)] = 10;
    expect(evaluateScaling(damage.amount, variables, 1)).toBe(396);
  });
  it('keeps base damage when no scaling buffs are present', () => {
    const damage = annihilationOfAllThings.effects[0];
    if (damage.kind !== 'damage') throw new Error('Missing damage effect');
    expect(evaluateScaling(damage.amount, { power: 100 }, 1)).toBe(300);
  });
  it.each([
    { corruption: 15, fungal: 60, light: 5, damage: 667 },
    { corruption: 30, fungal: 90, light: 10, damage: 1158 },
    { corruption: 50, fungal: 180, light: 20, damage: 2541 },
    { corruption: 100, fungal: 300, light: 50, damage: 9120 },
  ])(
    'deals $damage at 100 power with $corruption Corruption, $fungal Fungal and $light of each light',
    ({ corruption, fungal, light, damage: expectedDamage }) => {
      const damage = annihilationOfAllThings.effects[0];
      if (damage.kind !== 'damage') throw new Error('Missing damage effect');
      expect(
        evaluateScaling(
          damage.amount,
          {
            power: 100,
            [flag(bloodCorruption.name)]: corruption,
            [flag(fungalBuffType)]: fungal,
            [flag(sunlight.name)]: light,
            [flag(moonlight.name)]: light,
          },
          1,
        ),
      ).toBe(expectedDamage);
    },
  );
});
