import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import { formationTooltip } from './formationTooltip';
import icon from '../../../../assets/item/combatConsumable/formationRing.png';
const ringCounter: Buff = {
  name: 'Power Flux',
  icon,
  canStack: true,
  maxStacks: 10,
  stats: {
    itemEffectiveness: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 10,
        stat: undefined,
      },
    },
    artefactpower: {
      value: 0.03,
      stat: 'artefactpower',
      scaling: 'stacks',
      max: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
  },
  stacks: 1,
};

const resonantRingBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Ring',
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
          buff: ringCounter,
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

export const formationResonantRing: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: resonantRingBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Ring`,
  description: `A flying ring for use within a formation. When active, the ring will draw energy from the surroundings into itself, to be funnelled into the formation user and their artefacts. The further the ring is charged, the more energy it can imbue into the user.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
