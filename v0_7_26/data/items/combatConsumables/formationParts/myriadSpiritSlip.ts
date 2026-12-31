import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, BuffEffect, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import conditionalIcon from '../../../../assets/item/artefact/techniques/icon7.png';
import icon from '../../../../assets/item/combatConsumable/myriadSpiritSlip.png';
import { formationTooltip } from './formationTooltip';

const lowHealthEffect: BuffEffect = {
  // <40% health
  kind: 'barrier',
  condition: {
    kind: 'hp',
    percentage: 40,
    mode: 'less',
  },
  amount: {
    value: 0.8,
    stat: 'artefactpower',
    isItem: true,
  },
};

const highHealthEffect: BuffEffect = {
  // >65% health
  kind: 'buffSelf',
  condition: {
    kind: 'hp',
    percentage: 65,
    mode: 'more',
  },
  buff: {
    name: 'Spirit Infused',
    icon: conditionalIcon,
    canStack: true,
    stats: {
      power: {
        value: 0.1,
        isItem: true,
        stat: 'artefactpower',
        scaling: 'stacks',
      },
    },
    onRoundEffects: [
      {
        kind: 'negate',
      },
    ],
    stacks: 1,
  },
  amount: {
    value: 1,
    stat: undefined,
  },
};

const middleEffect: BuffEffect = {
  kind: 'buffSelf',
  condition: {
    kind: 'hp',
    percentage: 65,
    mode: 'less',
  },
  buff: {
    name: 'Spirit Plating',
    icon: conditionalIcon,
    canStack: true,
    stats: {
      protection: {
        value: 10,
        isItem: true,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    onRoundEffects: [
      {
        kind: 'negate',
      },
    ],
    stacks: 1,
  },
  amount: {
    value: 1,
    stat: undefined,
  },
};

const spiritSlipBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Spirit Slip',
  icon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [lowHealthEffect, middleEffect, highHealthEffect],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [lowHealthEffect, middleEffect, highHealthEffect],
    },
  ],
  tooltip: `At the beginning of each round:<br>If above <num>65%</num> health, gain {roundStart.buffSelf.buff}.<br>If below <num>65%</num> health, gain <name>Spirit Plating</name>.<br>&nbsp;&nbsp;&#x2937;&nbsp;If below <num>40%</num> health, additionally gain {barrier.amount} barrier.<br>Each activation of your <name>Formation</name> will cause the slip to unfurl, and render aid once again immediately.`,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  stacks: 1,
};

export const myriadSpiritSlip: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: spiritSlipBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Myriad Spirit Slip',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  description:
    "A spirit slip made of bamboo designed by the Forgelord for use within a formation. Another of the Forgelord's varied attempts at understanding <name><i>life</i></name>. The slip is imbued with something of a mind of its own. Depending on the course of the battle, the slip will manifest a variety of actions that will assist the user. The Forgelord believed that with enough use, the slip would truly gain a mind of its own, and would be able to assist him in his enlightenment of <name><i>life</i></name>.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};
