import { Buff, Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/sacrificialWard.png';

export const sacrificialWardBuff: Buff = {
  name: 'Sacrificial Ward',
  icon,
  type: 'blood',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'After each technique, lose <num>5%</num> health as <name>True Damage</name> and gain {barrier.amount} barrier. At the end of each round lose a stack.',
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'barrier',
      amount: { value: 0.3, stat: 'power', upgradeKey: 'barrier' },
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const sacrificialWard: Technique = {
  name: 'Sacrificial Ward',
  icon,
  type: 'blood',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: sacrificialWardBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    stacks: createStacksUpgradeMap(
      'stacks',
      'empowered',
      sacrificialWardBuff.name,
      1,
    ),
  },
};
