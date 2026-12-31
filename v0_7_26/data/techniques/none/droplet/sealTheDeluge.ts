import type { Buff, Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import shellIcon from '../../../../assets/techniques/none/sealTheDeluge.png';
import shellImage from '../../../../assets/techniques/none/shatterShellGuardian.png';

export const shatterShell: Buff = {
  name: 'Shatter Shell',
  combatImage: { image: shellImage, position: 'guardian' },
  icon: shellIcon,
  type: 'none',
  isDroplet: true,
  canStack: false,
  stacks: 1,
  stats: undefined,
  guardianIntercept: {
    percent: { value: 90, stat: undefined },
    maxHp: { value: 9, stat: 'power', upgradeKey: 'power' },
  },
};

export const sealTheDeluge: Technique = {
  name: 'Seal the Deluge',
  realm: 'coreFormation',
  icon: shellIcon,
  type: 'none',
  noneType: 'Dry Well',
  disableCrystalDrop: true,
  maxInstances: 1,
  dropletCost: 3,
  effects: [
    {
      kind: 'buffSelf',
      buff: shatterShell,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: { power: createPowerUpgradeMap('power', 'resplendent') },
};
