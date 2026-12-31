import { createKnowTheMarketUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';
import { marketKnowledge } from '../auctionResources';

import icon from '../../../assets/techniques/auction/marketKnowledge.png';
import { knowTheMarketUnlocked } from '../../flags/auctionFlags';

export const knowTheMarket: AuctionAbility = {
  name: 'Know the Markey',
  icon: icon,
  unlockCondition: knowTheMarketUnlocked,
  cost: 6,
  tooltip: 'The price increase of your next <num>{amount}</num> bids is reduced by <num>50%</num>.',
  upgradeMasteries: { knowTheMarket: createKnowTheMarketUpgradeMap() },
  effects: [
    {
      kind: 'resource',
      upgradeKey: 'knowTheMarket',
      resource: marketKnowledge.name,
      amount: 4,
    },
  ],
};
