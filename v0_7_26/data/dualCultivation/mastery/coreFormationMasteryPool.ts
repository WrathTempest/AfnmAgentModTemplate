import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const poise: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: { kind: 'energyCost', percentage: 1 },
  qitouched: { kind: 'energyCost', percentage: 2 },
  empowered: { kind: 'energyCost', percentage: 3 },
  resplendent: { kind: 'energyCost', percentage: 4 },
  incandescent: { kind: 'energyCost', percentage: 5 },
  transcendent: { kind: 'energyCost', percentage: 6 },
};

export const coreFormationMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { poise },
  harmony: { poise },
  excitement: { poise },
  rhythm: { poise },
  pain: { poise },
};
