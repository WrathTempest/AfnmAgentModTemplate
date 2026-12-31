import { createIncreaseDesireUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';

import icon from '../../../assets/techniques/auction/stokeInterest.png';
import { stokeInterestUnlocked } from '../../flags/auctionFlags';

export const stokeInterest: AuctionAbility = {
  name: 'Stoke Interest',
  icon: icon,
  unlockCondition: stokeInterestUnlocked,
  cost: 9,
  tooltip: 'Increases all bidders desire by <num>{desire}</num>.',
  upgradeMasteries: { increaseDesire: createIncreaseDesireUpgradeMap() },
  effects: [
    {
      kind: 'desire',
      upgradeKey: 'increaseDesire',
      targetting: 'all',
      desireChange: -20,
    },
  ],
};
