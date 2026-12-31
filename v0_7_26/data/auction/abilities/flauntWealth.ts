import { createReduceDesireUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';
import { bigSpender } from '../auctionResources';

import icon from '../../../assets/techniques/auction/flauntWealth.png';

export const flauntWealth: AuctionAbility = {
  name: 'Flaunt Wealth',
  icon: icon,
  unlockCondition: '1',
  cost: 4,
  resourceCost: {
    name: bigSpender.name,
    amount: 1,
  },
  tooltip: 'Reduces the desire of all bidders by <num>{desire}</num>.',
  upgradeMasteries: { reduceDesire: createReduceDesireUpgradeMap() },
  effects: [
    {
      kind: 'desire',
      upgradeKey: 'reduceDesire',
      targetting: 'all',
      desireChange: 20,
    },
  ],
};
