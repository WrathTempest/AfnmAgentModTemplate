import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const refund: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bidPower', amount: 1, percentage: 10 },
  qitouched: { kind: 'bidPower', amount: 1, percentage: 20 },
  empowered: { kind: 'bidPower', amount: 1, percentage: 30 },
  resplendent: { kind: 'bidPower', amount: 1, percentage: 40 },
  incandescent: { kind: 'bidPower', amount: 1, percentage: 50 },
  transcendent: { kind: 'bidPower', amount: 1, percentage: 60 },
};

const spender: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bigSpender', amount: 1, percentage: 5 },
  qitouched: { kind: 'bigSpender', amount: 1, percentage: 10 },
  empowered: { kind: 'bigSpender', amount: 1, percentage: 15 },
  resplendent: { kind: 'bigSpender', amount: 1, percentage: 20 },
  incandescent: { kind: 'bigSpender', amount: 1, percentage: 25 },
  transcendent: { kind: 'bigSpender', amount: 1, percentage: 30 },
};

const desire: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'desire', change: 1 },
  qitouched: { kind: 'desire', change: 2 },
  empowered: { kind: 'desire', change: 3 },
  resplendent: { kind: 'desire', change: 4 },
  incandescent: { kind: 'desire', change: 5 },
  transcendent: { kind: 'desire', change: 6 },
};

export const bodyForgingMasteryPool: AuctionMasteryKindMap = {
  desire: { refund, spender, desire },
  resource: { refund, spender },
  eliminate: { refund, spender },
};
