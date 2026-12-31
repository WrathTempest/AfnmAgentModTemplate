import { formationVfx } from '../../../../vfx/techniques/formation';
//1 item per round per rollover - 3 activations for 1 rollover - decays

import { Buff, CombatItem } from '../../../../../types';
import { formationCoreFlag, formationPartFlag } from '../formationFlag';
import { formationTooltip } from '../formationTooltip';
import icon from '../../../../../assets/item/combatConsumable/enhancedOperations.png';
import buffIcon from '../../../../../assets/item/combatConsumable/enhancedOperationBuff.png';

const enhancedOperation: Buff = {
  name: 'Enhanced Operation',
  icon: buffIcon,
  canStack: false,
  stats: {
    pillsPerRound: {
      value: 1,
      stat: undefined,
    },
  },
  stacks: 1,
};

const enhancedOperationCounter: Buff = {
  name: 'Analysis',
  icon,
  tooltip: `If you have <num>3</num> stacks at the start of a round, gain <name>${enhancedOperation.name}</name>, then consume all stacks.<br>Lose <num>1</num> stack at the end of each round.`,
  canStack: true,
  maxStacks: 4,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: enhancedOperation,
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: -3,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const enhancedOperationsBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Enhanced Operations',
  icon,
  canStack: false,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: undefined,
  flag: formationPartFlag,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  tooltip: `Each activation of your <name>Formation</name> will add {triggered.buffSelf.amount} of {triggered.buffSelf.buff}.<br>If you have <num>3</num> stacks of <name>${enhancedOperationCounter.name}</name> at the start of a round, consume this part and <name>${enhancedOperationCounter.name}</name> to gain <name>${enhancedOperation.name}</name>.`,
  onRoundEffects: [
    {
      kind: 'consumeSelf',
      buff: enhancedOperationCounter,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRoundStartEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: enhancedOperationCounter,
        mode: 'equal',
        count: 3,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: enhancedOperationCounter,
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

export const enhancedOperations: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: enhancedOperationsBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Enhanced Operations',
  description:
    "A formation part that greatly enhances the user's mental capacity. While active, it slowly creates a battle plan for the user, and once complete, the user has significantly increased thinking speed, allowing further utilization of tools or pills.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
