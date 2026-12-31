import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/cloud/mistWreathedForm.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { clouds, mistAspect } from '../../cloud';

const mistWreathedFormBuff: Buff = {
  name: 'Mist-wreathed Form',
  icon,
  type: 'cloud',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'Each time you are attacked, <num>30%</num> chance to reduce damage taken by <num>50%</num>. At the end of each round lose a stack.',
  damageInterceptorEffects: [
    {
      phase: 'beforeGuardian',
      trigger: { kind: 'chance', percentage: 30 },
      damageModifier: { kind: 'reduce', percent: 50, cantUpgrade: true },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

export const mistWreathedForm: Technique = {
  name: 'Mist-wreathed Form',
  icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  costs: [{ buff: clouds, amount: 4 }],
  effects: [
    {
      kind: 'buffSelf',
      buff: mistWreathedFormBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: { value: 4, stat: undefined },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', mistWreathedFormBuff.name, 1),
  },
};
