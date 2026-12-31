import { rarities, Rarity } from '../../../types/rarity';
import {
  TechniqueMastery,
  TechniqueMasteryKindMap,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';

const power: TechniqueMasteryRarityMap = {
  rarity: 'mundane',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'power',
        percentage: 2 * (i + 1),
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const critPower: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'power',
        condition: {
          kind: 'chance',
          percentage: 10,
        },
        percentage: 30 * (i + 1),
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const crit: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'critchance',
        percentage: 1 * (i + 1),
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const critDam: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'critmultiplier',
        percentage: 10 * (i + 1),
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const heal: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'heal',
            amount: {
              value: 0.015 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const critHeal: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        condition: {
          kind: 'chance',
          percentage: 10,
        },
        effects: [
          {
            kind: 'heal',
            amount: {
              value: 0.225 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const barrier: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'barrier',
            amount: {
              value: 0.025 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const critBarrier: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        condition: {
          kind: 'chance',
          percentage: 10,
        },
        effects: [
          {
            kind: 'barrier',
            amount: {
              value: 0.375 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const tempHealth: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.01 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const critTempHealth: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        condition: {
          kind: 'chance',
          percentage: 10,
        },
        effects: [
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.15 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const damage: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'damage',
            amount: {
              value: 0.02 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const masteryPool: {
  [key: string]: TechniqueMasteryRarityMap;
} = {
  damage,
  barrier,
  critBarrier,
  heal,
  critHeal,
  tempHealth,
  critTempHealth,
};

const masteryPoolWithPower: {
  [key: string]: TechniqueMasteryRarityMap;
} = {
  ...masteryPool,
  power,
  critPower,
  crit,
  critDam,
};

export const bodyForgingMasteryPool: TechniqueMasteryKindMap = {
  damage: masteryPoolWithPower,
  heal: masteryPoolWithPower,
  barrier: masteryPoolWithPower,
  cleanseToxicity: masteryPoolWithPower,
  restoreDroplets: masteryPool,
  repair: masteryPoolWithPower,
  temporaryHealth: masteryPoolWithPower,

  buffSelf: masteryPool,
  buffTarget: masteryPool,
  consumeSelf: masteryPool,
  convertSelf: masteryPool,
  mergeSelf: masteryPool,
  trigger: masteryPool,
  modifyBuffGroup: masteryPool,
};
