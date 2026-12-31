import { createReduceDesireUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';

import icon from '../../../assets/techniques/auction/applyPressure.png';

export const applyPressure: AuctionAbility = {
  name: 'Apply Pressure',
  icon: icon,
  unlockCondition: '1',
  cost: 9,
  tooltip: 'Reduces the desire of the highest desire bidder by <num>{desire}</num>.',
  upgradeMasteries: { reduceDesire: createReduceDesireUpgradeMap() },
  effects: [
    {
      kind: 'desire',
      upgradeKey: 'reduceDesire',
      targetting: 'highestDesire',
      desireChange: 20,
    },
  ],
};
