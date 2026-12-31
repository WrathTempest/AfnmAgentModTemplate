import { createReduceDesireUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';

import icon from '../../../assets/techniques/auction/sowDoubt.png';

export const sowDoubt: AuctionAbility = {
  name: 'Sow Doubt',
  icon: icon,
  unlockCondition: '1',
  cost: 9,
  tooltip: 'Reduces all bidders desire by <num>{desire}</num>.',
  upgradeMasteries: { reduceDesire: createReduceDesireUpgradeMap() },
  effects: [
    {
      kind: 'desire',
      upgradeKey: 'reduceDesire',
      targetting: 'all',
      desireChange: 10,
    },
  ],
};
