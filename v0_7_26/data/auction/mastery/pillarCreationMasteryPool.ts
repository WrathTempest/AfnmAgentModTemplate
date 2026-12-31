import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const reserveBid: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bidPower', amount: 3, percentage: 3 },
  qitouched: { kind: 'bidPower', amount: 3, percentage: 6 },
  empowered: { kind: 'bidPower', amount: 3, percentage: 9 },
  resplendent: { kind: 'bidPower', amount: 3, percentage: 12 },
  incandescent: { kind: 'bidPower', amount: 3, percentage: 15 },
  transcendent: { kind: 'bidPower', amount: 3, percentage: 20 },
};

const dividend: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'bigSpender', amount: 1, percentage: 6 },
  qitouched: { kind: 'bigSpender', amount: 1, percentage: 12 },
  empowered: { kind: 'bigSpender', amount: 1, percentage: 18 },
  resplendent: { kind: 'bigSpender', amount: 1, percentage: 24 },
  incandescent: { kind: 'bigSpender', amount: 1, percentage: 30 },
  transcendent: { kind: 'bigSpender', amount: 1, percentage: 36 },
};

export const pillarCreationMasteryPool: AuctionMasteryKindMap = {
  desire: { reserveBid, dividend },
  resource: { reserveBid, dividend },
  eliminate: { reserveBid, dividend },
};
