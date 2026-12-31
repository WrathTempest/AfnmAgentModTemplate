import { createReduceDesireUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';
import { bigSpender } from '../auctionResources';

import icon from '../../../assets/techniques/auction/overbearingWealth.png';

export const overbearingWealth: AuctionAbility = {
  name: 'Overbearing Wealth',
  icon: icon,
  unlockCondition: '1',
  cost: 6,
  resourceCost: {
    name: bigSpender.name,
    amount: 1,
  },
  tooltip: 'Reduces the desire of the highest desire bidder by <num>{desire}</num>.',
  upgradeMasteries: { reduceDesire: createReduceDesireUpgradeMap() },
  effects: [
    {
      kind: 'desire',
      upgradeKey: 'reduceDesire',
      targetting: 'highestDesire',
      desireChange: 30,
    },
  ],
};
