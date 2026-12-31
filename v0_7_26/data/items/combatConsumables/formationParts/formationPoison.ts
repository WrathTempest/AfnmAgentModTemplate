import { formationVfx } from '../../../vfx/techniques/formation';
//power reduction infliction that stacks

import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationPoison.png';
import buffIcon from '../../../../assets/item/combatConsumable/poisonMist.png';
import { formationTooltip } from './formationTooltip';

const poisonSmog: Buff = {
  name: 'Poison Smog',
  icon: buffIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 5,
      isItem: true,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const poisonBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Poison`,
  icon: icon,
  canStack: false,
  tooltip: `Inflict <name>{roundStart.buffTarget.buff}</name> to the target at the beginning of each round. Each activation of your <name>Formation</name> will cause the poison to recondense, inflicting another <name>{triggered.buffTarget.buff}</name> immediately.<br/>At the end of each round, halve <name>Poison Smog</name> stacks.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundStartEffects: [
    {
      kind: 'buffTarget',
      buff: poisonSmog,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffTarget',
          buff: poisonSmog,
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

export const formationPoison: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: poisonBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Poison`,
  description: `A paralyzing poison, to be spread in the wind. Refined to be tasteless and colorless, this poison can be further infused into a formation to be released upon each activation. When used alone its might is limited, but combined within a formation, it can unleash devastating power.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
