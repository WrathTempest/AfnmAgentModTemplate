import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const rebate: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bidPower', amount: 1, percentage: 12 },
  qitouched: { kind: 'bidPower', amount: 1, percentage: 18 },
  empowered: { kind: 'bidPower', amount: 1, percentage: 24 },
  resplendent: { kind: 'bidPower', amount: 1, percentage: 30 },
  incandescent: { kind: 'bidPower', amount: 1, percentage: 36 },
  transcendent: { kind: 'bidPower', amount: 1, percentage: 45 },
};

const credit: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bigSpender', amount: 1, percentage: 5 },
  qitouched: { kind: 'bigSpender', amount: 1, percentage: 9 },
  empowered: { kind: 'bigSpender', amount: 1, percentage: 13 },
  resplendent: { kind: 'bigSpender', amount: 1, percentage: 17 },
  incandescent: { kind: 'bigSpender', amount: 1, percentage: 21 },
  transcendent: { kind: 'bigSpender', amount: 1, percentage: 28 },
};

export const coreFormationMasteryPool: AuctionMasteryKindMap = {
  desire: { rebate, credit },
  resource: { rebate, credit },
  eliminate: { rebate, credit },
};
