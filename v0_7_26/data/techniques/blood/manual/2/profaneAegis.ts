import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { createBarrierUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/profaneAegis.png';

export const profaneAegisBuff: Buff = {
  name: 'Profane Aegis',
  icon,
  type: 'blood',
  buffType: 'Profane',
  canStack: false,
  stats: undefined,
  stacks: 1,
  priority: 1,
  tooltip:
    'Each time you use a <name>Blood</name> technique, lose <num>3%</num> health as <name>True Damage</name> and gain {barrier.amount} barrier.',
  triggeredBuffEffects: [
    {
      trigger: 'use.blood',
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.03, stat: 'maxhp' },
          damageType: 'true',
        },
        {
          kind: 'barrier',
          amount: { value: 0.5, stat: 'power', upgradeKey: 'barrier' },
        },
      ],
    },
  ],
  combatImage: { position: 'halo', image: icon },
};

export const profaneAegis: Technique = {
  name: 'Profane Aegis',
  icon,
  type: 'blood',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  maxInstances: 1,
  tooltip: `Gain <name>${profaneAegisBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneAegisBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneAegisBuff.name)} == 0`,
      },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'consumeSelf',
      buff: profaneAegisBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneAegisBuff.name)} == 1`,
      },
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
