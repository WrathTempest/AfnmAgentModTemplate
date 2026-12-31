import type {
  IntimateMasteryKindMap,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';

const unison: IntimateMasteryRarityMap = {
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

const rapture: IntimateMasteryRarityMap = {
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

const fulfilment: IntimateMasteryRarityMap = {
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

export const soulAscensionMasteryPool: IntimateMasteryKindMap = {
  satisfaction: { unison, fulfilment },
  harmony: { unison, rapture },
  excitement: { unison, rapture },
  rhythm: { unison, rapture },
  pain: { unison, rapture },
};
