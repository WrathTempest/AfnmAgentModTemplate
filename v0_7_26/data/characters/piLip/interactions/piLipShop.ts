import { ShopCharacterInteraction } from '../../../../types/character';
import { craftingTechniqueItemsMap } from '../../../items/technique/craftingTechniques';
import { piLipCraftingActions } from '../piLipCraftingActions';
import { piLip1Late, piLipName, piLipShopUnlocked } from '../piLipFlags';

export const piLipShopI: ShopCharacterInteraction = {
  condition: `${piLipShopUnlocked} == 1 || ${piLip1Late}`,
  stock: {
    mundane: [],
    bodyForging: [
      ...piLipCraftingActions
        .filter((e) => e.realm === 'bodyForging')
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
    ],
    meridianOpening: [],
    qiCondensation: [],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 0.75,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      text: `"Hey there, looking to learn some of my crafting actions?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"If you want to buy anything else, you know where to find me."`,
    },
  ],
};

export const piLipShopII: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [
      ...piLipCraftingActions
        .filter((e) => e.realm === 'bodyForging' || e.realm === 'meridianOpening')
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
    ],
    qiCondensation: [],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 0.75,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      text: `"Hey there, looking to learn some of my crafting actions?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"If you want to buy anything else, you know where to find me."`,
    },
  ],
};

export const piLipShopIII: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [
      ...piLipCraftingActions
        .filter(
          (e) =>
            e.realm === 'bodyForging' ||
            e.realm === 'meridianOpening' ||
            e.realm === 'qiCondensation',
        )
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
    ],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 0.75,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      text: `"Hey there, looking to learn some of my crafting actions?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"If you want to buy anything else, you know where to find me."`,
    },
  ],
};

export const piLipShopIV: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [],
    coreFormation: [
      ...piLipCraftingActions
        .filter(
          (e) =>
            e.realm === 'bodyForging' ||
            e.realm === 'meridianOpening' ||
            e.realm === 'qiCondensation' ||
            e.realm === 'coreFormation',
        )
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
    ],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 0.75,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      text: `"Hey there, looking to learn some of my crafting actions?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"If you want to buy anything else, you know where to find me."`,
    },
  ],
};

export const piLipShopV: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [],
    coreFormation: [
      ...piLipCraftingActions
        .filter(
          (e) =>
            e.realm === 'bodyForging' ||
            e.realm === 'meridianOpening' ||
            e.realm === 'qiCondensation' ||
            e.realm === 'coreFormation' ||
            e.realm === 'pillarCreation',
        )
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
    ],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 0.75,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      text: `"Hey there, looking to learn some of my crafting actions?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"If you want to buy anything else, you know where to find me."`,
    },
  ],
};
