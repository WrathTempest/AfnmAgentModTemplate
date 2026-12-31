import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const harmony: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'energyCost', percentage: 2 },
  qitouched: { kind: 'energyCost', percentage: 4 },
  empowered: { kind: 'energyCost', percentage: 6 },
  resplendent: { kind: 'energyCost', percentage: 8 },
  incandescent: { kind: 'energyCost', percentage: 10 },
  transcendent: { kind: 'energyCost', percentage: 12 },
};

const excitement: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'reduceLoss', percentage: 2 },
  qitouched: { kind: 'reduceLoss', percentage: 4 },
  empowered: { kind: 'reduceLoss', percentage: 6 },
  resplendent: { kind: 'reduceLoss', percentage: 8 },
  incandescent: { kind: 'reduceLoss', percentage: 10 },
  transcendent: { kind: 'reduceLoss', percentage: 12 },
};

const satisfaction: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'satisfaction', percentage: 2 },
  qitouched: { kind: 'satisfaction', percentage: 4 },
  empowered: { kind: 'satisfaction', percentage: 6 },
  resplendent: { kind: 'satisfaction', percentage: 8 },
  incandescent: { kind: 'satisfaction', percentage: 10 },
  transcendent: { kind: 'satisfaction', percentage: 12 },
};

export const bodyForgingMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { harmony, satisfaction },
  harmony: { harmony, excitement },
  excitement: { harmony, excitement },
  rhythm: { harmony, excitement },
  pain: { harmony, excitement },
};
