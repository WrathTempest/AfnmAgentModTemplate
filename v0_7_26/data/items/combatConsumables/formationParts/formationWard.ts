import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationWard.png';
import { formationTooltip } from './formationTooltip';

const wardCounter: Buff = {
  name: 'Ward Layer',
  icon,
  canStack: true,
  maxStacks: 100,
  stats: {
    dr: {
      value: 0.5,
      stat: undefined,
      scaling: 'stacks',
      isItem: true,
    },
  },
  stacks: 1,
};

const wardBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Ward`,
  icon,
  canStack: false,
  tooltip: `Each activation of your <name>Formation</name> will add {triggered.buffSelf.amount} of {triggered.buffSelf.buff} and grant {barrier.amount} barrier.`,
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
          buff: wardCounter,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'barrier',
          amount: {
            value: 0.5,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationWard: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: wardBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Ward`,
  description: `A plain ward-disc of layered plate, hard and cold against the hand. This ward draws a fresh sheet of qi across itself with each activation of a formation, thickening as the fight wears on. When used alone its protection is limited, but combined within a formation, it can turn aside any onslaught.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
