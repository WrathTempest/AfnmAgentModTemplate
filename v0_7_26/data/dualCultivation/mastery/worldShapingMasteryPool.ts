import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const balance: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 2 }, amount: 1 }],
  },
  qitouched: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 4 }, amount: 1 }],
  },
  empowered: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 6 }, amount: 1 }],
  },
  resplendent: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 8 }, amount: 1 }],
  },
  incandescent: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 10 }, amount: 1 }],
  },
  transcendent: {
    kind: 'effect',
    effects: [{ kind: 'energyRefund', condition: { kind: 'chance', percentage: 12 }, amount: 1 }],
  },
};

const fervour: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 4 }, amount: 1 }],
  },
  qitouched: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 8 }, amount: 1 }],
  },
  empowered: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 12 }, amount: 1 }],
  },
  resplendent: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 16 }, amount: 1 }],
  },
  incandescent: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 20 }, amount: 1 }],
  },
  transcendent: {
    kind: 'effect',
    effects: [{ kind: 'reduceLoss', condition: { kind: 'chance', percentage: 24 }, amount: 1 }],
  },
};

const timing: IntimateMasteryRarityMap = {
  rarity: 'mundane',
  mundane: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 4 }, amount: 1 }],
  },
  qitouched: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 8 }, amount: 1 }],
  },
  empowered: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 12 }, amount: 1 }],
  },
  resplendent: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 16 }, amount: 1 }],
  },
  incandescent: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 20 }, amount: 1 }],
  },
  transcendent: {
    kind: 'effect',
    effects: [{ kind: 'satisfaction', condition: { kind: 'chance', percentage: 24 }, amount: 1 }],
  },
};

export const worldShapingMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { balance, timing },
  harmony: { balance, fervour },
  excitement: { balance, fervour },
  rhythm: { balance, fervour },
  pain: { balance, fervour },
};
