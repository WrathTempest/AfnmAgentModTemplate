import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const reserve: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bidPower', amount: 1, percentage: 8 },
  qitouched: { kind: 'bidPower', amount: 1, percentage: 14 },
  empowered: { kind: 'bidPower', amount: 1, percentage: 20 },
  resplendent: { kind: 'bidPower', amount: 1, percentage: 26 },
  incandescent: { kind: 'bidPower', amount: 1, percentage: 32 },
  transcendent: { kind: 'bidPower', amount: 1, percentage: 40 },
};

const commission: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bigSpender', amount: 1, percentage: 4 },
  qitouched: { kind: 'bigSpender', amount: 1, percentage: 8 },
  empowered: { kind: 'bigSpender', amount: 1, percentage: 12 },
  resplendent: { kind: 'bigSpender', amount: 1, percentage: 16 },
  incandescent: { kind: 'bigSpender', amount: 1, percentage: 20 },
  transcendent: { kind: 'bigSpender', amount: 1, percentage: 25 },
};

export const meridianOpeningMasteryPool: AuctionMasteryKindMap = {
  desire: { reserve, commission },
  resource: { reserve, commission },
  eliminate: { reserve, commission },
};
