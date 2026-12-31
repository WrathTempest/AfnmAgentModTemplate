import { CraftingBuff, CraftingPillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/explosivePill.png';

const explosive: CraftingBuff = {
  name: 'Explosive Qi',
  icon: icon,
  canStack: true,
  stats: {
    successChanceBonus: {
      value: -0.2,
      stat: undefined,
    },
    intensity: {
      value: 0.35,
      stat: 'intensity',
      isItem: true,
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

const explosivePlus: CraftingBuff = {
  name: 'Explosive Qi+',
  icon: icon,
  canStack: true,
  stats: {
    successChanceBonus: {
      value: -0.2,
      stat: undefined,
    },
    intensity: {
      value: 0.4,
      stat: 'intensity',
      isItem: true,
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

const explosiveS: CraftingBuff = {
  name: 'Explosive Qi S',
  icon: icon,
  canStack: true,
  stats: {
    successChanceBonus: {
      value: -0.2,
      stat: undefined,
    },
    intensity: {
      value: 0.45,
      stat: 'intensity',
      isItem: true,
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

export const explosivePill: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 30,
  effects: [
    {
      kind: 'createBuff',
      buff: explosive,
      stacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Explosive Pill`,
  description:
    "A pill designed to excite the user's qi to extreme levels. Control sharply drops, but the intensity of actions taken are difficult to match amongst similar alchemists after it's use. An ancient race with fire as their focus learned that controlling flames is to limit the flame. If one can endure the true power of their flame, then the path they walk will be further than any of their peers.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const explosivePillPlus: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 30,
  effects: [
    {
      kind: 'createBuff',
      buff: explosivePlus,
      stacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Explosive Pill+`,
  description:
    "A pill designed to excite the user's qi to extreme levels. Control sharply drops, but the intensity of actions taken are difficult to match amongst similar alchemists after it's use. An ancient race with fire as their focus learned that controlling flames is to limit the flame. If one can endure the true power of their flame, then the path they walk will be further than any of their peers.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const explosivePillS: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 30,
  effects: [
    {
      kind: 'createBuff',
      buff: explosiveS,
      stacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Explosive Pill S`,
  description:
    "A pill designed to excite the user's qi to extreme levels. Control sharply drops, but the intensity of actions taken are difficult to match amongst similar alchemists after it's use. An ancient race with fire as their focus learned that controlling flames is to limit the flame. If one can endure the true power of their flame, then the path they walk will be further than any of their peers.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const explosivePills = [explosivePill, explosivePillPlus, explosivePillS];
