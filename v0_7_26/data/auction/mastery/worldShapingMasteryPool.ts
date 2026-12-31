import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const bargain: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bidPower', amount: 2, percentage: 6 },
  qitouched: { kind: 'bidPower', amount: 2, percentage: 12 },
  empowered: { kind: 'bidPower', amount: 2, percentage: 18 },
  resplendent: { kind: 'bidPower', amount: 2, percentage: 24 },
  incandescent: { kind: 'bidPower', amount: 2, percentage: 30 },
  transcendent: { kind: 'bidPower', amount: 2, percentage: 36 },
};

const premium: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bigSpender', amount: 1, percentage: 8 },
  qitouched: { kind: 'bigSpender', amount: 1, percentage: 14 },
  empowered: { kind: 'bigSpender', amount: 1, percentage: 20 },
  resplendent: { kind: 'bigSpender', amount: 1, percentage: 26 },
  incandescent: { kind: 'bigSpender', amount: 1, percentage: 32 },
  transcendent: { kind: 'bigSpender', amount: 1, percentage: 40 },
};

export const worldShapingMasteryPool: AuctionMasteryKindMap = {
  desire: { bargain, premium },
  resource: { bargain, premium },
  eliminate: { bargain, premium },
};
