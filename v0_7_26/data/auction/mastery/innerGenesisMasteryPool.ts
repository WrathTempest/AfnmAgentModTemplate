import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const bidReturn: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bidPower', amount: 1, percentage: 20 },
  qitouched: { kind: 'bidPower', amount: 1, percentage: 30 },
  empowered: { kind: 'bidPower', amount: 1, percentage: 40 },
  resplendent: { kind: 'bidPower', amount: 1, percentage: 50 },
  incandescent: { kind: 'bidPower', amount: 1, percentage: 60 },
  transcendent: { kind: 'bidPower', amount: 1, percentage: 75 },
};

const fortune: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bigSpender', amount: 2, percentage: 4 },
  qitouched: { kind: 'bigSpender', amount: 2, percentage: 8 },
  empowered: { kind: 'bigSpender', amount: 2, percentage: 12 },
  resplendent: { kind: 'bigSpender', amount: 2, percentage: 16 },
  incandescent: { kind: 'bigSpender', amount: 2, percentage: 20 },
  transcendent: { kind: 'bigSpender', amount: 2, percentage: 24 },
};

export const innerGenesisMasteryPool: AuctionMasteryKindMap = {
  desire: { bidReturn, fortune },
  resource: { bidReturn, fortune },
  eliminate: { bidReturn, fortune },
};
