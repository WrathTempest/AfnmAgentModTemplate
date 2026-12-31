import { createCarefulInvestmentUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';
import { carefulInvestmentResource } from '../auctionResources';

import icon from '../../../assets/techniques/auction/carefulInvestment.png';
import { carefulInvestmentUnlocked } from '../../flags/auctionFlags';

export const carefulInvestment: AuctionAbility = {
  name: 'Careful Investment',
  icon: icon,
  unlockCondition: carefulInvestmentUnlocked,
  cost: 5,
  tooltip: 'Your next bid does not increase the item price.',
  upgradeMasteries: { carefulInvestment: createCarefulInvestmentUpgradeMap() },
  effects: [
    {
      kind: 'resource',
      extraStackChance: { upgradeKey: 'carefulInvestment', value: 0 },
      resource: carefulInvestmentResource.name,
      amount: 1,
    },
  ],
};
