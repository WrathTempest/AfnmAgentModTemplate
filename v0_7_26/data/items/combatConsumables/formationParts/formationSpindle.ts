import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationSpindle.png';
import { formationTooltip } from './formationTooltip';

const spindleBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Spindle`,
  icon,
  canStack: false,
  tooltip: `Each activation of your <name>Formation</name> deals {triggered.damage.amount} damage, increased by <num>+30%</num> for each time it has already activated this round. Resets at the start of each round.`,
  stateTooltip: 'Activations this round: <num>{activations}</num>',
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  initialState: {
    activations: '0',
  },
  flag: formationPartFlag,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 3,
            stat: 'artefactpower',
            isItem: true,
            eqn: '1 + activations * 0.3',
          },
        },
        {
          kind: 'setState',
          key: 'activations',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'activations + 1',
          },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'activations',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const formationSpindle: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: spindleBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Spindle`,
  description: `A heavy spindle of banded jade, weighted to spin long once set turning. This spindle winds tighter with each activation of a formation, throwing its force harder than the strike before. When used alone its momentum is limited, but combined within a formation, it can build into a blow that breaks any guard.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
