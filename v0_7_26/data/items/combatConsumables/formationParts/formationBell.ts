import { formationVfx } from '../../../vfx/techniques/formation';
//defense reduction infliction that stacks

import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationBell.png';
import buffIcon from '../../../../assets/item/combatConsumable/shakenMind.png';
import { formationTooltip } from './formationTooltip';

const bellToll: Buff = {
  name: 'Shattered Mind',
  icon: buffIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 10,
      isItem: true,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
        isItem: true,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const bellBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Bell`,
  icon: icon,
  canStack: false,
  tooltip: `Inflict <name>{roundStart.buffTarget.buff}</name> to the target at the beginning of each round. Each activation of your <name>Formation</name> will cause the bell to toll once more, inflicting another <name>{triggered.buffTarget.buff}</name> immediately.`,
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
      buff: bellToll,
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
          buff: bellToll,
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

export const formationBell: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: bellBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Bell`,
  description: `A tonal bell, beautifully ornate and can pierce one's mind when rung. The bell is also inscribed with delicate glyphs and complex runes defining qi flow and control programs. When used alone its might is limited, but combined within a formation, it can unleash devastating power.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
