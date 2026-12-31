import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationBlade.png';
import { formationTooltip } from './formationTooltip';

const bladeBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Blade`,
  icon: icon,
  canStack: false,
  tooltip: `Deals {round.damage.amount} damage to the target once at the end of each round. Each activation of your <name>Formation</name> will cause the blade to fly forth, dealing an additional {triggered.damage.amount} damage immediately.`,
  buffType: `Formation`,
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'artefactpower',
        isItem: true,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 1.69,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationBlade: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: bladeBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Blade`,
  description: `A tiny blade, beautifully ornate and deceivingly sharp. The blade is also inscribed with delicate glyphs and complex runes defining qi flow and control programs. When used alone its might is limited, but combined within a formation, it can unleash devastating power.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
