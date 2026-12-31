import { Buff, CombatPillItem } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/pill/emberFlamePill.png';

const buff: Buff = {
  name: 'Emberflame',
  icon: icon,
  canStack: false,
  stats: {
    damageBoost: {
      value: 10,
      stat: undefined,
      isItem: true,
    },
    barrierBoost: {
      value: 10,
      stat: undefined,
      isItem: true,
    },
  },
  tooltip:
    'At the end of each round cleanse <num>5%</num> toxicity.<br><num>15%</num> chance to lose <num>10%</num> health as <name>True Damage</name>.',
  onRoundEffects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.05,
        stat: 'maxtoxicity',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      condition: {
        kind: 'chance',
        percentage: 15,
      },
      damageType: 'true',
    },
  ],
  stacks: 1,
};

const buffPlus: Buff = {
  name: 'Emberflame',
  icon: icon,
  canStack: false,
  stats: {
    damageBoost: {
      value: 15,
      stat: undefined,
      isItem: true,
    },
    barrierBoost: {
      value: 15,
      stat: undefined,
      isItem: true,
    },
  },
  tooltip:
    'At the end of each round cleanse <num>7.5%</num> toxicity.<br><num>15%</num> chance to lose <num>10%</num> health as <name>True Damage</name>.',
  onRoundEffects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.075,
        stat: 'maxtoxicity',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      condition: {
        kind: 'chance',
        percentage: 15,
      },
      damageType: 'true',
    },
  ],
  stacks: 1,
};

const buffS: Buff = {
  name: 'Emberflame',
  icon: icon,
  canStack: false,
  stats: {
    damageBoost: {
      value: 20,
      stat: undefined,
      isItem: true,
    },
    barrierBoost: {
      value: 20,
      stat: undefined,
      isItem: true,
    },
  },
  tooltip:
    'At the end of each round cleanse <num>10%</num> toxicity.<br><num>15%</num> chance to lose <num>10%</num> health as <name>True Damage</name>.',
  onRoundEffects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.1,
        stat: 'maxtoxicity',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      condition: {
        kind: 'chance',
        percentage: 15,
      },
      damageType: 'true',
    },
  ],
  stacks: 1,
};

export const emberFlamePill: CombatPillItem = {
  pillKind: 'combat',
  toxicity: getToxicity('pillarCreation', 0.2),
  effects: [
    {
      kind: 'buffSelf',
      buff: buff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: 'Emberflame Pill',
  description:
    "A peculiar pill that ignites a cultivator's qi, flesh, and soul. This greatly increases all aspects of the user while slowly cleansing them of toxins. Previously used during closed door cultivation for more effective connection with the world and for a bodily rebirth. The scarcity of this pill in the current era has shifted it's use to a life saving pill for combat however. As a result it was found that the resulting lowered focus would potentially cause the energies to erupt and internally damage the user.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const emberFlamePillPlus: CombatPillItem = {
  pillKind: 'combat',
  toxicity: getToxicity('pillarCreation', 0.2),
  effects: [
    {
      kind: 'buffSelf',
      buff: buffPlus,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: 'Emberflame Pill +',
  description:
    "A peculiar pill that ignites a cultivator's qi, flesh, and soul. This greatly increases all aspects of the user while slowly cleansing them of toxins. Previously used during closed door cultivation for more effective connection with the world and for a bodily rebirth. The scarcity of this pill in the current era has shifted it's use to a life saving pill for combat however. As a result it was found that the resulting lowered focus would potentially cause the energies to erupt and internally damage the user.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const emberFlamePillS: CombatPillItem = {
  pillKind: 'combat',
  toxicity: getToxicity('pillarCreation', 0.2),
  effects: [
    {
      kind: 'buffSelf',
      buff: buffS,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: 'Emberflame Pill S',
  description:
    "A peculiar pill that ignites a cultivator's qi, flesh, and soul. This greatly increases all aspects of the user while slowly cleansing them of toxins. Previously used during closed door cultivation for more effective connection with the world and for a bodily rebirth. The scarcity of this pill in the current era has shifted it's use to a life saving pill for combat however. As a result it was found that the resulting lowered focus would potentially cause the energies to erupt and internally damage the user.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const emberFlamePills = [emberFlamePill, emberFlamePillPlus, emberFlamePillS];
