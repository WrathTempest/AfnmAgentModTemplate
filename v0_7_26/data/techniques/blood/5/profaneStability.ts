import { Buff, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createBarrierUpgradeMap, createHealingUpgradeMap } from '../../mastery/createUpgradeMap';
import { bloodCorruption } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/ProfaneStability.png';

export const profaneStabilityBuff: Buff = {
  name: 'Profane Stability',
  icon: iconAsset,
  canStack: false,
  buffType: 'Profane',
  type: 'blood',
  stats: undefined,
  initialState: {
    remembered: flag(bloodCorruption.name),
  },
  tooltip: `Remembers the {buffSelf.buff} when it was created. Each time you use a <name>Blood</name> technique, lose <num>3%</num> health as <name>True Damage</name> and gain an effect based on the comparison between your current {buffSelf.buff} and the remembered amount:
    <ul>
    <li><name>More</name>: Lose <num>1</num> {buffSelf.buff} and heal {heal.amount} health.</li>
    <li><name>Less</name>: Gain <num>1</num> {buffSelf.buff} and gain {barrier.amount} barrier.</li>
    <li><name>Equal</name>: Gain {barrier.amount} barrier and heal {heal.amount} health.</li>
    </ul>`,
  stateTooltip: `Remembered Blood Corruption: <num>{remembered}</num>`,
  triggeredBuffEffects: [
    {
      trigger: 'use.blood',
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.03,
            stat: 'maxhp',
          },
          damageType: 'true',
        },
        {
          kind: 'buffSelf',
          buff: bloodCorruption,
          condition: {
            kind: 'condition',
            condition: `${flag(bloodCorruption.name)} < remembered`,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'heal',
          condition: {
            kind: 'condition',
            condition: `${flag(bloodCorruption.name)} >= remembered`,
          },
          amount: {
            value: 0.5,
            stat: 'power',
            upgradeKey: 'heal',
          },
        },
        {
          kind: 'barrier',
          condition: {
            kind: 'condition',
            condition: `${flag(bloodCorruption.name)} <= remembered`,
          },
          amount: {
            value: 0.5,
            stat: 'power',
            upgradeKey: 'barrier',
          },
        },
        {
          kind: 'consumeSelf',
          buff: bloodCorruption,
          condition: {
            kind: 'condition',
            condition: `${flag(bloodCorruption.name)} > remembered`,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
  priority: 1,
  combatImage: {
    position: 'halo',
    image: iconAsset,
  },
};

export const profaneStability: Technique = {
  name: 'Profane Stability',
  icon: iconAsset,
  type: 'blood',
  realm: 'pillarCreation',
  maxInstances: 1,
  requirements: [
    {
      buff: bloodCorruption,
      amount: 5,
    },
  ],
  tooltip: `Gain <name>${profaneStabilityBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneStabilityBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneStabilityBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: profaneStabilityBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneStabilityBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createHealingUpgradeMap('heal', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
