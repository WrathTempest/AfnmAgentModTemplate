import { CraftingBuff, CraftingPillItem } from '../../../../types';
import iconAsset from '../../../../assets/item/pill/ragingPill.png';

const ragingEnergies: CraftingBuff = {
  name: 'Raging Maelstrom',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip:
    'On any action:<br><num>20%</num> chance each to:<br>Increase completion by {completion.amount}.<br>Increase perfection by {perfection.amount}.<br>Lose <num>5</num> stability',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.3,
        stat: 'intensity',
        isItem: true,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.3,
        stat: 'control',
        isItem: true,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
    {
      kind: 'stability',
      amount: {
        value: -5,
        stat: undefined,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const ragingEnergiesPlus: CraftingBuff = {
  name: 'Raging Maelstrom +',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip:
    'On any action:<br><num>20%</num> chance each to:<br>Increase completion by {completion.amount}.<br>Increase perfection by {perfection.amount}.<br>Lose <num>5</num> stability',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.35,
        stat: 'intensity',
        isItem: true,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.35,
        stat: 'control',
        isItem: true,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
    {
      kind: 'stability',
      amount: {
        value: -5,
        stat: undefined,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const ragingEnergiesS: CraftingBuff = {
  name: 'Raging Maelstrom S',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip:
    'On any action:<br><num>20%</num> chance each to:<br>Increase completion by {completion.amount}.<br>Increase perfection by {perfection.amount}.<br>Lose <num>5</num> stability',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.4,
        stat: 'intensity',
        isItem: true,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.4,
        stat: 'control',
        isItem: true,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
    {
      kind: 'stability',
      amount: {
        value: -5,
        stat: undefined,
      },
      condition: {
        kind: 'chance',
        percentage: 20,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const ragingPill: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 65,
  effects: [
    {
      kind: 'createBuff',
      buff: ragingEnergies,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Raging Pill`,
  description:
    "A delicately designed pill that when exposed to an alchemist's flame causes the surrounding qi to fluctuate into an uncontrollable maelstrom. Paired with it's recipe being lost to history, this pill's effects cause more failure than success and has lost much of it's prestige despite it's unique nature. However, some alchemists argue that with ample preparation, this pill can elevate a craft to a higher level.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const ragingPillPlus: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 65,
  effects: [
    {
      kind: 'createBuff',
      buff: ragingEnergiesPlus,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Raging Pill+`,
  description:
    "A delicately designed pill that when exposed to an alchemist's flame causes the surrounding qi to fluctuate into an uncontrollable maelstrom. Paired with it's recipe being lost to history, this pill's effects cause more failure than success and has lost much of it's prestige despite it's unique nature. However, some alchemists argue that with ample preparation, this pill can elevate a craft to a higher level.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const ragingPillS: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 65,
  effects: [
    {
      kind: 'createBuff',
      buff: ragingEnergiesS,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Raging Pill S`,
  description:
    "A delicately designed pill that when exposed to an alchemist's flame causes the surrounding qi to fluctuate into an uncontrollable maelstrom. Paired with it's recipe being lost to history, this pill's effects cause more failure than success and has lost much of it's prestige despite it's unique nature. However, some alchemists argue that with ample preparation, this pill can elevate a craft to a higher level.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const ragingPills = [ragingPill, ragingPillPlus, ragingPillS];
