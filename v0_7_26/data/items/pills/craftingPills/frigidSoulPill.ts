import { CraftingBuff, CraftingPillItem } from '../../../../types';
import pillIcon from '../../../../assets/item/item/FrigidSoulPill.png';
import iconAsset from '../../../../assets/item/item/FrozenAura.png';

const pillBuff: CraftingBuff = {
  name: 'Frozen Aura',
  icon: iconAsset,
  canStack: true,
  stats: undefined,
  tooltip: `On any action, for every <num>1%</num> of perfection and completion lose <num>10</num> perfection and completion. Then, restore {pool.amount} qi pool and lose <num>1</num> stack.<br>&nbsp;&nbsp;&#8226;&nbsp;&nbsp;Currently losing {completion.amount} completion and {perfection.amount} perfection.`,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: -10,
        stat: undefined,
        eqn: 'completionPercentage',
        keepEqnForTooltip: true,
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: -10,
        stat: undefined,
        eqn: 'perfectionPercentage',
        keepEqnForTooltip: true,
      },
    },
    {
      kind: 'pool',
      amount: {
        value: 0.2,
        stat: 'maxpool',
      },
    },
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

export const frigidSoulPill: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 20,
  effects: [
    {
      kind: 'createBuff',
      buff: pillBuff,
      stacks: {
        value: 6,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: 'Frigid Soul Pill',
  description:
    "A pill that instills you with the freezing calm following an uncontrolled fury. The rationale bestowed opens the user's qi paths fully, rapidly absorbing the surrounding qi. Unfortunately, it's effects are extremely short term, so it has been used primarily during pinnacle moments while crafting. It does face the downside in this use in that it also absorbs energy from the in progress craft.",
  icon: pillIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const frigidSoulPillPlus: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 15,
  effects: [
    {
      kind: 'createBuff',
      buff: pillBuff,
      stacks: {
        value: 7,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: 'Frigid Soul Pill+',
  description:
    "A pill that instills you with the freezing calm following an uncontrolled fury. The rationale bestowed opens the user's qi paths fully, rapidly absorbing the surrounding qi. Unfortunately, it's effects are extremely short term, so it has been used primarily during pinnacle moments while crafting. It does face the downside in this use in that it also absorbs energy from the in progress craft.",
  icon: pillIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const frigidSoulPillS: CraftingPillItem = {
  pillKind: 'crafting',
  toxicity: 10,
  effects: [
    {
      kind: 'createBuff',
      buff: pillBuff,
      stacks: {
        value: 8,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: 'Frigid Soul Pill S',
  description:
    "A pill that instills you with the freezing calm following an uncontrolled fury. The rationale bestowed opens the user's qi paths fully, rapidly absorbing the surrounding qi. Unfortunately, it's effects are extremely short term, so it has been used primarily during pinnacle moments while crafting. It does face the downside in this use in that it also absorbs energy from the in progress craft.",
  icon: pillIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const frigidSoulPills = [frigidSoulPill, frigidSoulPillPlus, frigidSoulPillS];
