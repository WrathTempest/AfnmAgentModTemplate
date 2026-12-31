import {
  CraftingTechniqueMastery,
  CraftingTechniqueMasteryKindMap,
  CraftingTechniqueMasteryRarityMap,
  rarities,
  Rarity,
} from '../../../types';

const control: CraftingTechniqueMasteryRarityMap = {
  rarity: 'mundane',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'control',
        percentage: 2 * (i + 1),
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const critControl: CraftingTechniqueMasteryRarityMap = {
  rarity: 'mundane',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'control',
        condition: {
          kind: 'chance',
          percentage: 10,
        },
        percentage: 30 * (i + 1),
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const intensity: CraftingTechniqueMasteryRarityMap = {
  rarity: 'mundane',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'intensity',
        percentage: 2 * (i + 1),
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const critIntensity: CraftingTechniqueMasteryRarityMap = {
  rarity: 'mundane',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'intensity',
        condition: {
          kind: 'chance',
          percentage: 10,
        },
        percentage: 30 * (i + 1),
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const crit: CraftingTechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'critchance',
        percentage: 1 * (i + 1),
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const critDam: CraftingTechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'critmultiplier',
        percentage: 10 * (i + 1),
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const completion: CraftingTechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'completion',
            amount: {
              value: 0.02 * (i + 1),
              stat: 'intensity',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const critCompletion: CraftingTechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'completion',
            condition: {
              kind: 'chance',
              percentage: 10,
            },
            amount: {
              value: 0.3 * (i + 1),
              stat: 'intensity',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const perfection: CraftingTechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'perfection',
            amount: {
              value: 0.02 * (i + 1),
              stat: 'control',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const critPerfection: CraftingTechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'perfection',
            condition: {
              kind: 'chance',
              percentage: 10,
            },
            amount: {
              value: 0.3 * (i + 1),
              stat: 'control',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const stability: CraftingTechniqueMasteryRarityMap = {
  rarity: 'empowered',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'stability',
            condition: {
              kind: 'chance',
              percentage: (i + 1) * 3,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

const pool: CraftingTechniqueMasteryRarityMap = {
  rarity: 'empowered',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'pool',
            condition: {
              kind: 'chance',
              percentage: (i + 1) * 3,
            },
            amount: {
              value: 5,
              stat: undefined,
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

export const bodyForgingMasteryPool: CraftingTechniqueMasteryKindMap = {
  completion: {
    intensity,
    critIntensity,
    crit,
    critDam,
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  perfection: {
    control,
    critControl,
    crit,
    critDam,
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  stability: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  pool: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  createBuff: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  consumeBuff: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  modifyBuffGroup: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  cleanseToxicity: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
  maxStability: {
    completion,
    critCompletion,
    perfection,
    critPerfection,
    stability,
    pool,
  },
};
