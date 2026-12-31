import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationPrism.png';
import { formationTooltip } from './formationTooltip';

const prismBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Prism`,
  icon,
  canStack: false,
  tooltip: `Each activation of your <name>Formation</name> has a <num>30%</num> chance to immediately activate it once more.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          condition: {
            kind: 'chance',
            percentage: 30,
          },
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

export const formationPrism: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: prismBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  name: `Formation Prism`,
  description: `A faceted prism of clear jade, sharp at every edge. This prism gathers the light of each formation activation within its facets, and now and then it throws the gathered glare back, sparking the formation into firing once more. When used alone its might is limited, but combined within a formation, it can split a single activation into many.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
