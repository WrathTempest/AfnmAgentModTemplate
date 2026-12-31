import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationLotus.png';
import { formationTooltip } from './formationTooltip';

const bloomCounter: Buff = {
  name: 'Lotus Bloom',
  icon,
  canStack: true,
  stats: {
    barrierBoost: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
        isItem: true,
      },
    },
    healingBoost: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
        isItem: true,
      },
    },
  },
  stacks: 1,
};

const lotusBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Lotus`,
  icon,
  canStack: false,
  tooltip: `Each activation of your <name>Formation</name> will add {triggered.buffSelf.amount} of {triggered.buffSelf.buff}.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: undefined,
  flag: formationPartFlag,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: bloomCounter,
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

export const formationLotus: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: lotusBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Lotus`,
  description: `A carved lotus of pale jade, its petals folded shut. This lotus opens a little further with each activation of a formation, its wards drawing firmer and its mending running deeper as it spreads. When used alone its effect is limited, but combined within a formation, it can shelter and heal through the fiercest storm.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
