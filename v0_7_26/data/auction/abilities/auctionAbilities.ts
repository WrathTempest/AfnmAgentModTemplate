import { AuctionAbility } from '../../../types/auction';
import { applyPressure } from './applyPressure';
import { carefulInvestment } from './carefulInvestment';
import { flauntWealth } from './flauntWealth';
import { knowTheMarket } from './knowTheMarket';
import { overbearingWealth } from './overbearingWealth';
import { riskyGamble } from './riskyGamble';
import { sowDoubt } from './sowDoubt';
import { stokeInterest } from './stokeInterest';

export const auctionAbilities: AuctionAbility[] = [
  sowDoubt,
  flauntWealth,

  applyPressure,
  overbearingWealth,

  carefulInvestment,
  knowTheMarket,
  riskyGamble,
  stokeInterest,
];

export const auctionAbilityMap: Record<string, AuctionAbility> = auctionAbilities.reduce(
  (acc, ability) => {
    acc[ability.name] = ability;
    acc[ability.unlockCondition] = ability;
    return acc;
  },
  {} as Record<string, AuctionAbility>,
);
