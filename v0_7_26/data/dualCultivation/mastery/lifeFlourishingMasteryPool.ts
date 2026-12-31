import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const accord: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'energyCost', percentage: 1 },
  qitouched: { kind: 'energyCost', percentage: 2 },
  empowered: { kind: 'energyCost', percentage: 3 },
  resplendent: { kind: 'energyCost', percentage: 4 },
  incandescent: { kind: 'energyCost', percentage: 5 },
  transcendent: { kind: 'energyCost', percentage: 6 },
};

const pulse: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'reduceLoss', percentage: 1 },
  qitouched: { kind: 'reduceLoss', percentage: 2 },
  empowered: { kind: 'reduceLoss', percentage: 3 },
  resplendent: { kind: 'reduceLoss', percentage: 4 },
  incandescent: { kind: 'reduceLoss', percentage: 5 },
  transcendent: { kind: 'reduceLoss', percentage: 6 },
};

const patience: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'satisfaction', percentage: 1 },
  qitouched: { kind: 'satisfaction', percentage: 2 },
  empowered: { kind: 'satisfaction', percentage: 3 },
  resplendent: { kind: 'satisfaction', percentage: 4 },
  incandescent: { kind: 'satisfaction', percentage: 5 },
  transcendent: { kind: 'satisfaction', percentage: 6 },
};

export const lifeFlourishingMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { accord, patience },
  harmony: { accord, pulse },
  excitement: { accord, pulse },
  rhythm: { accord, pulse },
  pain: { accord, pulse },
};
