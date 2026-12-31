import { CraftingCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import {
  piLipCraftingActionsLearnt,
  piLipCraftingBonus1,
  piLipCraftingBonus2,
  piLipCraftingBonus3,
  piLipCraftingBonus4,
  piLipCraftingBonus5,
  piLipName,
} from '../piLipFlags';

const loversPath = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(piLipName, 'sworn')} == 1`;

export const piLipCraftingInteraction1: CraftingCharacterInteraction = {
  condition: '1',
  itemKinds: ['clothing', 'artefact', 'talisman', 'cauldron', 'breakthrough', 'material', 'mount'],
  craftingPower: `${piLipCraftingActionsLearnt} + ${piLipCraftingBonus1}`,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'examining',
      text: `"You want a hand crafting a recipe? Show me one you know, I'll see what I can do. Just note, it will take me a little more ingredients than crafting it yourself, but I will do my best."`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'thoughtful',
      text: `"I can improve my chance of success if you help show me any crafting actions you know, or can get me some crafting supplies. But no pressure, of course. I'll always be willing to help you any time."`,
    },
  ],
};

export const piLipCraftingInteraction2: CraftingCharacterInteraction = {
  condition: '1',
  itemKinds: ['clothing', 'artefact', 'talisman', 'cauldron', 'breakthrough', 'material', 'mount'],
  craftingPower: `${piLipCraftingActionsLearnt} + ${piLipCraftingBonus2}`,
  introSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'examining',
      text: `"You want a hand crafting a recipe? Show me one you know, I'll see what I can do. Just note, it will take me a little more ingredients than crafting it yourself, but I will do my best."`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'thoughtful',
      text: `"I can improve my chance of success if you help show me any crafting actions you know, or can get me some crafting supplies. But no pressure, of course. I'll always be willing to help you any time."`,
    },
  ],
};

export const piLipCraftingInteraction3: CraftingCharacterInteraction = {
  condition: '1',
  itemKinds: ['clothing', 'artefact', 'talisman', 'cauldron', 'breakthrough', 'material', 'mount'],
  craftingPower: `${piLipCraftingActionsLearnt} + ${piLipCraftingBonus3}`,
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Of course, anything for you. Show me what you need and I'll take care of it. Just note, it will take me a little more ingredients than crafting it yourself."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"{brother/sister}, show me the recipe. I'll handle it. Just note, it will take me a little more ingredients than crafting it yourself."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'examining',
              text: `"You want a hand crafting a recipe? Show me one you know, I'll see what I can do. Just note, it will take me a little more ingredients than crafting it yourself, but I will do my best."`,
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
              character: piLipName,
              pose: 'thoughtful',
              text: `"If you can show me any crafting actions you know, or get me some supplies, I can do even better next time. But you know I'm always here for you regardless."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"Show me any crafting actions you pick up, {brother/sister}, or get me some supplies. It'll sharpen what I can do for us."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I can improve my chance of success if you help show me any crafting actions you know, or can get me some crafting supplies. But no pressure, of course. I'll always be willing to help you any time."`,
            },
          ],
        },
      ],
    },
  ],
};

export const piLipCraftingInteraction4: CraftingCharacterInteraction = {
  condition: '1',
  itemKinds: ['clothing', 'artefact', 'talisman', 'cauldron', 'breakthrough', 'material', 'mount'],
  craftingPower: `${piLipCraftingActionsLearnt} + ${piLipCraftingBonus4}`,
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Of course, anything for you. Show me what you need and I'll take care of it. Just note, it will take me a little more ingredients than crafting it yourself."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"{brother/sister}, show me the recipe. I'll handle it. Just note, it will take me a little more ingredients than crafting it yourself."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'examining',
              text: `"You want a hand crafting a recipe? Show me one you know, I'll see what I can do. Just note, it will take me a little more ingredients than crafting it yourself, but I will do my best."`,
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
              character: piLipName,
              pose: 'thoughtful',
              text: `"If you can show me any crafting actions you know, or get me some supplies, I can do even better next time. But you know I'm always here for you regardless."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"Show me any crafting actions you pick up, {brother/sister}, or get me some supplies. It'll sharpen what I can do for us."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I can improve my chance of success if you help show me any crafting actions you know, or can get me some crafting supplies. But no pressure, of course. I'll always be willing to help you any time."`,
            },
          ],
        },
      ],
    },
  ],
};

export const piLipCraftingInteraction5: CraftingCharacterInteraction = {
  condition: '1',
  itemKinds: ['clothing', 'artefact', 'talisman', 'cauldron', 'breakthrough', 'material', 'mount'],
  craftingPower: `${piLipCraftingActionsLearnt} + ${piLipCraftingBonus5}`,
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Of course, anything for you. Show me what you need and I'll take care of it. Just note, it will take me a little more ingredients than crafting it yourself."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"{brother/sister}, show me the recipe. I'll handle it. Just note, it will take me a little more ingredients than crafting it yourself."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'examining',
              text: `"You want a hand crafting a recipe? Show me one you know, I'll see what I can do. Just note, it will take me a little more ingredients than crafting it yourself, but I will do my best."`,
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
              character: piLipName,
              pose: 'thoughtful',
              text: `"If you can show me any crafting actions you know, or get me some supplies, I can do even better next time. But you know I'm always here for you regardless."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"Show me any crafting actions you pick up, {brother/sister}, or get me some supplies. It'll sharpen what I can do for us."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I can improve my chance of success if you help show me any crafting actions you know, or can get me some crafting supplies. But no pressure, of course. I'll always be willing to help you any time."`,
            },
          ],
        },
      ],
    },
  ],
};
