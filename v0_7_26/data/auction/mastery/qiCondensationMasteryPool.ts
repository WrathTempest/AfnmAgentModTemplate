import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const doubleRefund: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bidPower', amount: 2, percentage: 5 },
  qitouched: { kind: 'bidPower', amount: 2, percentage: 10 },
  empowered: { kind: 'bidPower', amount: 2, percentage: 15 },
  resplendent: { kind: 'bidPower', amount: 2, percentage: 20 },
  incandescent: { kind: 'bidPower', amount: 2, percentage: 25 },
  transcendent: { kind: 'bidPower', amount: 2, percentage: 30 },
};

const windfall: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bigSpender', amount: 2, percentage: 2 },
  qitouched: { kind: 'bigSpender', amount: 2, percentage: 4 },
  empowered: { kind: 'bigSpender', amount: 2, percentage: 6 },
  resplendent: { kind: 'bigSpender', amount: 2, percentage: 8 },
  incandescent: { kind: 'bigSpender', amount: 2, percentage: 10 },
  transcendent: { kind: 'bigSpender', amount: 2, percentage: 15 },
};

export const qiCondensationMasteryPool: AuctionMasteryKindMap = {
  desire: { doubleRefund, windfall },
  resource: { doubleRefund, windfall },
  eliminate: { doubleRefund, windfall },
};
