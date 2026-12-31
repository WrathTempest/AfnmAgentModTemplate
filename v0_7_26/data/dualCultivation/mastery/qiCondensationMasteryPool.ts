import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const rhythm: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 3 }, amount: 1 }],
  },
  qitouched: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 6 }, amount: 1 }],
  },
  empowered: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 9 }, amount: 1 }],
  },
  resplendent: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 12 }, amount: 1 }],
  },
  incandescent: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 15 }, amount: 1 }],
  },
  transcendent: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 18 }, amount: 1 }],
  },
};

const resonance: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 5 }, amount: 1 }],
  },
  qitouched: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 10 }, amount: 1 }],
  },
  empowered: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 15 }, amount: 1 }],
  },
  resplendent: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 20 }, amount: 1 }],
  },
  incandescent: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 25 }, amount: 1 }],
  },
  transcendent: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 30 }, amount: 1 }],
  },
};

const focus: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 5 }, amount: 1 }],
  },
  qitouched: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 10 }, amount: 1 }],
  },
  empowered: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 15 }, amount: 1 }],
  },
  resplendent: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 20 }, amount: 1 }],
  },
  incandescent: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 25 }, amount: 1 }],
  },
  transcendent: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 30 }, amount: 1 }],
  },
};

export const qiCondensationMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { rhythm, focus },
  harmony: { rhythm, resonance },
  excitement: { rhythm, resonance },
  rhythm: { rhythm, resonance },
  pain: { rhythm, resonance },
};
