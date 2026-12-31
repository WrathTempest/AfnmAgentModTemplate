import { Buff, TalismanItem } from '../../../types';
import { formationCoreFlag } from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import icon from '../../../assets/item/talisman/runicBurstTalisman.png';
import buffIcon from '../../../assets/item/talisman/runicBurstTalismanBuff.png';

const counterBuff: Buff = {
  name: 'Runic Charge',
  icon,
  tooltip: `Each time you activate your <name>Formation</name> increase <name>Runic Charge</name> by {triggered.add.amount}.`,
  canStack: true,
  stats: undefined,
  flag: `runicFlag`,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const talismanBuff: Buff = {
  name: 'Runic Activation',
  icon: buffIcon,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 2,
      stat: undefined,
    },
  },
  tooltip: `If <name>${counterBuff.name}</name> is greater than <num>10</num>, activate your <name>Formation</name> {trigger.amount} time. Then, reset your <name>${counterBuff.name}</name> to <num>1</num>.`,
  beforeTechniqueEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 10,
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 10,
      },
      buff: counterBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: `runicFlag`,
      },
    },
  ],
  onRoundStartEffects: [],
  stacks: 1,
};

const talismanBuffPlus: Buff = {
  name: 'Runic Activation+',
  icon: buffIcon,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 4,
      stat: undefined,
    },
  },
  tooltip: `If <name>${counterBuff.name}</name> is greater than <num>10</num>, activate your <name>Formation</name> {trigger.amount} time. Then, reset your <name>${counterBuff.name}</name> to <num>1</num>.`,
  beforeTechniqueEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 10,
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 10,
      },
      buff: counterBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: `runicFlag`,
      },
    },
  ],
  onRoundStartEffects: [],
  stacks: 1,
};

export const runicBurstTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: counterBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Runic Burst Talisman',
  description: `A talisman brimming with runic energy. When utilized, this talisman borrows a portion of the user's <name>Formation</name>. When fully charged, it releases its stored energy, allowing for an additional activation.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const runicBurstTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuffPlus,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: counterBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Runic Burst Talisman+',
  description: `A talisman brimming with runic energy. When utilized, this talisman borrows a portion of the user's <name>Formation</name>. When fully charged, it releases its stored energy, allowing for an additional activation.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const runicBurstTalismen = [runicBurstTalisman, runicBurstTalismanPlus];
