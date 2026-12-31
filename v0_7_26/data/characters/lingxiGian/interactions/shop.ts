import { ShopCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { craftingTechniqueItemsMap } from '../../../items/technique/craftingTechniques';
import { lingxiGianCraftingActions } from '../lingxiGianCraftingActions';
import { lingxiGianName } from '../lingxiGianFlags';

const loversPath = `${getRelPathFlag(lingxiGianName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(lingxiGianName, 'sworn')} == 1`;

export const lingxiGianShopIII: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [
      ...lingxiGianCraftingActions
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
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Shopping for techniques again?" Lingxi tilts her head, a glint of amusement warming her gaze. "I have a few things set aside that I think you'll find useful."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'offering',
              text: `"Looking to expand your repertoire, {brother/sister}? I have some techniques that would serve you well. Take a look."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"Oh, finally admitted the superiority of my crafting skills? I may be convinced to teach you more, for the right price."`,
            },
          ],
        },
      ],
    },
  ],
  exitSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smiling',
              text: `"Put them to good use." Lingxi's expression softens for just a moment. "And come back soon."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"May they serve you well, {brother/sister}. You know where to find me if you need more."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"If you want to learn from the best, you know where to find me."`,
            },
          ],
        },
      ],
    },
  ],
};

export const lingxiGianShopIV: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [
      ...lingxiGianCraftingActions
        .filter(
          (e) =>
            e.realm === 'bodyForging' ||
            e.realm === 'meridianOpening' ||
            e.realm === 'qiCondensation' ||
            e.realm === 'coreFormation',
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
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Shopping for techniques again?" Lingxi tilts her head, a glint of amusement warming her gaze. "I have a few things set aside that I think you'll find useful."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'offering',
              text: `"Looking to expand your repertoire, {brother/sister}? I have some techniques that would serve you well. Take a look."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"Oh, finally admitted the superiority of my crafting skills? I may be convinced to teach you more, for the right price."`,
            },
          ],
        },
      ],
    },
  ],
  exitSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smiling',
              text: `"Put them to good use." Lingxi's expression softens for just a moment. "And come back soon."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"May they serve you well, {brother/sister}. You know where to find me if you need more."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"If you want to learn from the best, you know where to find me."`,
            },
          ],
        },
      ],
    },
  ],
};

export const lingxiGianShopV: ShopCharacterInteraction = {
  condition: `1`,
  stock: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [
      ...lingxiGianCraftingActions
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
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Shopping for techniques again?" Lingxi tilts her head, a glint of amusement warming her gaze. "I have a few things set aside that I think you'll find useful."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'offering',
              text: `"Looking to expand your repertoire, {brother/sister}? I have some techniques that would serve you well. Take a look."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"Oh, finally admitted the superiority of my crafting skills? I may be convinced to teach you more, for the right price."`,
            },
          ],
        },
      ],
    },
  ],
  exitSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smiling',
              text: `"Put them to good use." Lingxi's expression softens for just a moment. "And come back soon."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"May they serve you well, {brother/sister}. You know where to find me if you need more."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"If you want to learn from the best, you know where to find me."`,
            },
          ],
        },
      ],
    },
  ],
};
