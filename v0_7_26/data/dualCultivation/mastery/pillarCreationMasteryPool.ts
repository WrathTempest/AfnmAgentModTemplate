import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const cadence: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 1, duration: 5, turns: 5 } },
    ],
  },
  qitouched: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 2, duration: 5, turns: 5 } },
    ],
  },
  empowered: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 3, duration: 5, turns: 5 } },
    ],
  },
  resplendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 4, duration: 5, turns: 5 } },
    ],
  },
  incandescent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 5, duration: 5, turns: 5 } },
    ],
  },
  transcendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 6, duration: 5, turns: 5 } },
    ],
  },
};

const passion: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 1, duration: 5, turns: 5 } },
    ],
  },
  qitouched: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 2, duration: 5, turns: 5 } },
    ],
  },
  empowered: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 3, duration: 5, turns: 5 } },
    ],
  },
  resplendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 4, duration: 5, turns: 5 } },
    ],
  },
  incandescent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 5, duration: 5, turns: 5 } },
    ],
  },
  transcendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 6, duration: 5, turns: 5 } },
    ],
  },
};

export const pillarCreationMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { cadence, passion },
  harmony: { cadence, passion },
  excitement: { cadence, passion },
  rhythm: { cadence, passion },
  pain: { cadence, passion },
};
