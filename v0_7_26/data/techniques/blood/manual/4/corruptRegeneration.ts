import { Buff, Technique } from '../../../../../types';
import { bloodCorruption } from '../../blood';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/corruptRegeneration.png';

export const corruptRegenerationBuff: Buff = {
  name: 'Corrupt Regeneration',
  icon,
  type: 'blood',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'After each technique heal <num>5%</num> of your max health. At the end of each round lose a stack.',
  afterTechniqueEffects: [
    { kind: 'heal', amount: { value: 0.05, stat: 'maxhp' } },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const corruptRegeneration: Technique = {
  name: 'Corrupt Regeneration',
  icon,
  type: 'blood',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: { value: 6, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: corruptRegenerationBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap(
      'stacks',
      'empowered',
      corruptRegenerationBuff.name,
      1,
    ),
  },
};
