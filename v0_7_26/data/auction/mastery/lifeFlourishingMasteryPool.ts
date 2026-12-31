import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const recovery: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bidPower', amount: 1, percentage: 15 },
  qitouched: { kind: 'bidPower', amount: 1, percentage: 22 },
  empowered: { kind: 'bidPower', amount: 1, percentage: 29 },
  resplendent: { kind: 'bidPower', amount: 1, percentage: 36 },
  incandescent: { kind: 'bidPower', amount: 1, percentage: 43 },
  transcendent: { kind: 'bidPower', amount: 1, percentage: 50 },
};

const surplus: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bigSpender', amount: 2, percentage: 3 },
  qitouched: { kind: 'bigSpender', amount: 2, percentage: 6 },
  empowered: { kind: 'bigSpender', amount: 2, percentage: 9 },
  resplendent: { kind: 'bigSpender', amount: 2, percentage: 12 },
  incandescent: { kind: 'bigSpender', amount: 2, percentage: 15 },
  transcendent: { kind: 'bigSpender', amount: 2, percentage: 20 },
};

const influence: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'desire', change: 1 },
  qitouched: { kind: 'desire', change: 2 },
  empowered: { kind: 'desire', change: 3 },
  resplendent: { kind: 'desire', change: 4 },
  incandescent: { kind: 'desire', change: 6 },
  transcendent: { kind: 'desire', change: 8 },
};

export const lifeFlourishingMasteryPool: AuctionMasteryKindMap = {
  desire: { recovery, surplus, influence },
  resource: { recovery, surplus },
  eliminate: { recovery, surplus },
};
