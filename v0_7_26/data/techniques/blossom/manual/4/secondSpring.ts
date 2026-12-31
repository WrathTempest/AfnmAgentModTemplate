import { Technique } from '../../../../../types';
import { secondSpringTrigger } from '../../blossom';
import { createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/secondSpring.png';

export const secondSpring: Technique = {
  name: 'Second Spring',
  icon,
  type: 'blossom',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  tooltip: 'Extend the lifespan of all fully grown <name>Plants</name> by {trigger.context.extension} rounds. Each plant can only be extended once.',
  effects: [
    {
      kind: 'trigger',
      triggerKey: secondSpringTrigger,
      amount: { value: 1, stat: undefined },
      context: { extension: { value: 3, stat: undefined, upgradeKey: 'extension' } },
    },
  ],
  upgradeMasteries: {
    extension: createUpgradeMapStepped(
      'extension',
      'empowered',
      'Increase the number of rounds added by <num>{change}</num>.',
      1,
    ),
  },
};
