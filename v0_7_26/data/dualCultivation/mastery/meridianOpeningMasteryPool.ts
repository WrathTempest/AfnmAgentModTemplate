import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const tempo: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 1, duration: 2, turns: 2 } },
    ],
  },
  qitouched: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 2, duration: 2, turns: 2 } },
    ],
  },
  empowered: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 3, duration: 2, turns: 2 } },
    ],
  },
  resplendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 4, duration: 2, turns: 2 } },
    ],
  },
  incandescent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 5, duration: 2, turns: 2 } },
    ],
  },
  transcendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'energyCost', percentage: 6, duration: 2, turns: 2 } },
    ],
  },
};

const warmth: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 2, duration: 2, turns: 2 } },
    ],
  },
  qitouched: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 4, duration: 2, turns: 2 } },
    ],
  },
  empowered: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 6, duration: 2, turns: 2 } },
    ],
  },
  resplendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 8, duration: 2, turns: 2 } },
    ],
  },
  incandescent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 10, duration: 2, turns: 2 } },
    ],
  },
  transcendent: {
    kind: 'effect',
    effects: [
      { kind: 'createBuff', buff: { stat: 'satisfaction', percentage: 12, duration: 2, turns: 2 } },
    ],
  },
};

export const meridianOpeningMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { tempo, warmth },
  harmony: { tempo, warmth },
  excitement: { tempo, warmth },
  rhythm: { tempo, warmth },
  pain: { tempo, warmth },
};
