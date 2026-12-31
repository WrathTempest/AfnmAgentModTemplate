import type { AuctionMasteryKindMap, AuctionMasteryRarityMap } from '../../../types/auction';

const treasury: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bidPower', amount: 3, percentage: 5 },
  qitouched: { kind: 'bidPower', amount: 3, percentage: 10 },
  empowered: { kind: 'bidPower', amount: 3, percentage: 15 },
  resplendent: { kind: 'bidPower', amount: 3, percentage: 20 },
  incandescent: { kind: 'bidPower', amount: 3, percentage: 25 },
  transcendent: { kind: 'bidPower', amount: 3, percentage: 30 },
};

const patronage: AuctionMasteryRarityMap = {
  rarity: 'qitouched',
  mundane: { kind: 'bigSpender', amount: 3, percentage: 3 },
  qitouched: { kind: 'bigSpender', amount: 3, percentage: 6 },
  empowered: { kind: 'bigSpender', amount: 3, percentage: 9 },
  resplendent: { kind: 'bigSpender', amount: 3, percentage: 12 },
  incandescent: { kind: 'bigSpender', amount: 3, percentage: 15 },
  transcendent: { kind: 'bigSpender', amount: 3, percentage: 18 },
};

const authority: AuctionMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'desire', change: 2 },
  qitouched: { kind: 'desire', change: 3 },
  empowered: { kind: 'desire', change: 4 },
  resplendent: { kind: 'desire', change: 5 },
  incandescent: { kind: 'desire', change: 7 },
  transcendent: { kind: 'desire', change: 9 },
};

export const soulAscensionMasteryPool: AuctionMasteryKindMap = {
  desire: { treasury, patronage, authority },
  resource: { treasury, patronage },
  eliminate: { treasury, patronage },
};
