import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { thunderAspect } from '../../../cloud/cloud';

import icon from '../../../../../assets/techniques/blood/ProfaneSoulspark.png';

const schoolUseTrigger = (
  school: 'blood' | 'cloud',
): NonNullable<Buff['triggeredBuffEffects']>[number] => ({
  trigger: `use.${school}`,
  effects: [
    {
      kind: 'damageSelf',
      condition: {
        kind: 'condition',
        condition: 'usedThisTechnique == 0',
      },
      amount: {
        value: 0.03,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'setState',
      key: 'usedThisTechnique',
      value: { value: 1, stat: undefined },
      mode: 'set',
    },
  ],
});

export const profaneSoulsparkBuff: Buff = {
  name: 'Profane Soulspark',
  icon,
  type: ['blood', 'cloud'],
  canStack: false,
  buffType: 'Profane',
  stats: undefined,
  initialState: { usedThisTechnique: '0', healthLost: '0' },
  stateTooltip: '<num>{healthLost}</num> / <num>9%</num> max health lost',
  tooltip:
    'Each time you use a <name>Blood</name> or <name>Cloud</name> technique, lose <num>3%</num> health as <name>True Damage</name>. For every <num>9%</num> max health you deal to yourself as <name>True Damage</name>, gain <num>1</num> <name>Thunder</name>.',
  triggeredBuffEffects: [
    schoolUseTrigger('blood'),
    schoolUseTrigger('cloud'),
    {
      trigger: 'takeDamage-true',
      triggerOnSelfTick: true,
      effects: [
        {
          kind: 'buffSelf',
          buff: thunderAspect,
          condition: {
            kind: 'condition',
            condition: '(healthLost + damagePercent) >= 9',
          },
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'floor((healthLost + damagePercent) / 9)',
          },
        },
        {
          kind: 'setState',
          key: 'healthLost',
          value: {
            value: 1,
            stat: undefined,
            eqn: '(healthLost + damagePercent) % 9',
          },
          mode: 'set',
        },
      ],
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'setState',
      key: 'usedThisTechnique',
      value: { value: 0, stat: undefined },
      mode: 'set',
    },
  ],
  stacks: 1,
  priority: 1,
  combatImage: {
    position: 'halo',
    image: icon,
  },
};

export const profaneSoulspark: Technique = {
  name: 'Profane Soulspark',
  icon,
  type: ['blood', 'cloud'],
  realm: 'coreFormation',
  dropletCost: 3,
  maxInstances: 1,
  disableCrystalDrop: true,
  tooltip: `Gain <name>${profaneSoulsparkBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneSoulsparkBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneSoulsparkBuff.name)} == 0`,
      },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'consumeSelf',
      buff: profaneSoulsparkBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneSoulsparkBuff.name)} == 1`,
      },
      amount: { value: 1, stat: undefined },
    },
  ],
};
