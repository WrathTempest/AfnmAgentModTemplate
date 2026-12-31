import { Buff, TalismanItem } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { formationCoreFlag } from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import icon from '../../../assets/item/talisman/replicationTalisman.png';
import { recursionTalisman, recursionTalismanPlus, recursionTalismanS } from './recursionTalisman';

const talismanBuff: Buff = {
  name: 'Replication',
  icon,
  tooltip: `For the first round of combat, all activations of your <name>Formation</name> will activate {trigger.amount} additional time(s).`,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 4,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          triggerTooltip: formationTooltip,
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

const talismanBuffPlus: Buff = {
  name: 'Replication+',
  icon,
  tooltip: `For the first round of combat, all activations of your <name>Formation</name> will activate {trigger.amount} additional time(s).`,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 7,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          triggerTooltip: formationTooltip,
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

const talismanBuffS: Buff = {
  name: 'Replication S',
  icon,
  tooltip: `For the first round of combat, all activations of your <name>Formation</name> will activate {trigger.amount} additional time(s).`,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 10,
      stat: undefined,
      upgradeKey: 'effective',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          triggerTooltip: formationTooltip,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'procs',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const talismanBuffU: Buff = {
  name: 'Replication U',
  icon,
  tooltip: `For the first round of combat, all activations of your <name>Formation</name> will activate {trigger.amount} additional time(s).`,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: 15,
      stat: undefined,
      upgradeKey: 'effective',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          triggerTooltip: formationTooltip,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'procs',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const replicationTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Replication Talisman',
  description: `A marvel and breakthrough in the realm of formations, this talisman's one flaw is its short use cycle. Designed to augment a formation for devastating early effects, this talisman reinforces a <name>Formation's</name> output, recycling and reigniting each activation. Quickly burning out due to the influx of energy, it requires a period of recharge.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const replicationTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuffPlus,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Replication Talisman+',
  description: `A marvel and breakthrough in the realm of formations, this talisman's one flaw is its short use cycle. Designed to augment a formation for devastating early effects, this talisman reinforces a <name>Formation's</name> output, recycling and reigniting each activation. Quickly burning out due to the influx of energy, it requires a period of recharge.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const replicationTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuffS,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Replication Talisman S',
  description: `A marvel and breakthrough in the realm of formations, this talisman's one flaw is its short use cycle. Designed to augment a formation for devastating early effects, this talisman reinforces a <name>Formation's</name> output, recycling and reigniting each activation. Quickly burning out due to the influx of energy, it requires a period of recharge.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('effective', 'Item Effectiveness'),
    alchemical: harmonyStatStep('procs', 'Activations', 13, { step: 2 }),
  },
};

export const replicationTalismanU: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuffU,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Replication Talisman U',
  description: `A marvel and breakthrough in the realm of formations, this talisman's one flaw is its short use cycle. Designed to augment a formation for devastating early effects, this talisman reinforces a <name>Formation's</name> output, recycling and reigniting each activation. Quickly burning out due to the influx of energy, it requires a period of recharge.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: replicationTalismanS,
  upgradeHarmonies: replicationTalismanS.upgradeHarmonies,
};

export const replicationTalismen = [
  replicationTalisman,
  replicationTalismanPlus,
  replicationTalismanS,
  replicationTalismanU,
  recursionTalisman,
  recursionTalismanPlus,
  recursionTalismanS,
];
