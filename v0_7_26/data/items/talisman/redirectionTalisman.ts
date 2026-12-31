import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { Buff, TalismanItem } from '../../../types';

import { formationCoreFlag } from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import icon from '../../../assets/item/talisman/redirectTalisman.png';
import buffIcon from '../../../assets/item/talisman/redirectTalismanBuff.png';

const counterBuff: Buff = {
  name: 'Siphon Charge',
  icon,
  tooltip: `Each time you activate your <name>Formation</name> increase <name>Siphon Charge</name> by {triggered.add.amount}.`,
  canStack: true,
  stats: undefined,
  flag: `siphonFlag`,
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
  name: 'Siphon and Redirect',
  icon: buffIcon,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 4,
      stat: undefined,
    },
    maxbarrier: {
      value: -Math.floor(getFlatHealth('qiCondensation', 'Middle', 1 / 3.5)),
      stat: undefined,
    },
  },
  tooltip: `If <name>${counterBuff.name}</name> is greater than <num>14</num>, activate your <name>Formation</name> {trigger.amount} times. Then, reset your <name>${counterBuff.name}</name> to <num>1</num>.`,
  beforeTechniqueEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 14,
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 14,
      },
      buff: counterBuff,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `siphonFlag + 1`,
      },
    },
  ],
  onRoundStartEffects: [],
  stacks: 1,
};

const talismanBuffPlus: Buff = {
  name: 'Siphon and Redirect+',
  icon: buffIcon,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 7,
      stat: undefined,
    },
    maxbarrier: {
      value: -Math.floor(getFlatHealth('qiCondensation', 'Middle', 1 / 6)),
      stat: undefined,
    },
  },
  tooltip: `If <name>${counterBuff.name}</name> is greater than <num>14</num>, activate your <name>Formation</name> {trigger.amount} times. Then, reset your <name>${counterBuff.name}</name> to <num>1</num>.`,
  beforeTechniqueEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 14,
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: counterBuff,
        mode: 'more',
        count: 14,
      },
      buff: counterBuff,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `siphonFlag + 1`,
      },
    },
  ],
  onRoundStartEffects: [],
  stacks: 1,
};

export const redirectionTalisman: TalismanItem = {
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
  name: 'Redirection Talisman',
  description: `This talisman channels and redirects the energy of one's barrier into their tools. Additionally, if fully powered, it can be utilized within one's <name>Formation</name> as an assistive tool.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const redirectionTalismanPlus: TalismanItem = {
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
  name: 'Redirection Talisman+',
  description: `This talisman channels and redirects the energy of one's barrier into their tools. Additionally, if fully powered, it can be utilized within one's <name>Formation</name> as an assistive tool.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const redirectionTalismen = [redirectionTalisman, redirectionTalismanPlus];
