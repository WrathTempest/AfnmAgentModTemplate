import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationTaproot.png';
import { formationTooltip } from './formationTooltip';

const taprootGrowth: Buff = {
  name: 'Taproot Growth',
  icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
      isItem: true,
    },
  },
  stacks: 1,
};

const taprootBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Taproot`,
  icon,
  canStack: false,
  tooltip: `Each activation of your <name>Formation</name> deals {triggered.damage.amount} damage. At the end of each round, gain {buffSelf.amount} of {buffSelf.buff}.`,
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
          kind: 'damage',
          amount: {
            value: 4,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: taprootGrowth,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const formationTaproot: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: taprootBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Taproot`,
  description: `A spike of dense rootwood, gnarled and heavy in the hand. This taproot threads living tendrils through a formation, drawing in a little power with each activation and keeping all that it takes. When used alone its strength is limited, but combined within a formation, it can grow mightier the longer the fight runs.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
