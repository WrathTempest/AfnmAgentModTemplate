import { Technique } from '../../../../../types/technique';
import { fatalFloraRazor, fragrantBlossom } from '../../blossom';
import { createCostUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/undyingThorns.png';

export const undyingThorns: Technique = {
  name: 'Undying Thorns',
  icon,
  type: 'blossom',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  costs: [{ buff: fragrantBlossom, amount: 9, upgradeKey: 'cost' }],
  effects: [
    {
      kind: 'buffSelf',
      buff: fatalFloraRazor,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    cost: createCostUpgradeMap('cost', 'empowered', fragrantBlossom.name, -1),
  },
};
