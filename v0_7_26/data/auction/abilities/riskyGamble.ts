import { createRiskyGambleUpgradeMap } from '../mastery/createUpgradeMap';
import { AuctionAbility } from '../../../types/auction';
import { bigSpender, riskyGambleResource } from '../auctionResources';

import icon from '../../../assets/techniques/auction/riskyGamble.png';
import { riskyGambleUnlocked } from '../../flags/auctionFlags';

export const riskyGamble: AuctionAbility = {
  name: 'Risky Gamble',
  icon: icon,
  unlockCondition: riskyGambleUnlocked,
  cost: 4,
  resourceCost: {
    name: bigSpender.name,
    amount: 2,
  },
  tooltip: 'If you win the current item, gain <name>4</name> <name>Big Spender</name>.',
  upgradeMasteries: { riskyGamble: createRiskyGambleUpgradeMap() },
  effects: [
    {
      kind: 'resource',
      extraStackChance: { upgradeKey: 'riskyGamble', value: 0 },
      resource: riskyGambleResource.name,
      amount: 1,
    },
  ],
};
