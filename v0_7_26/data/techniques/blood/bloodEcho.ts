import { Buff } from '../../../types';
import icon from '../../../assets/techniques/blood/bloodEcho.png';
import { flag } from '../../../util/flag';

export const heartbeatEchoBuff: Buff = {
  name: 'Heartbeat Echo',
  icon: icon,
  type: 'blood',
  tooltip: '<name>Blood Echo</name> now halves instead of being negated after triggering.',
  canStack: false,
  stats: undefined,
  stacks: 1,
};

export const bloodEcho: Buff = {
  name: 'Blood Echo',
  icon: icon,
  canStack: true,
  stats: undefined,
  type: 'blood',
  tooltip: `At the end of the round deal {damage.amount} damage per stack. Then, remove all stacks.`,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.04,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag(heartbeatEchoBuff.name)} == 0`,
      },
    },
    {
      kind: 'multiply',
      condition: {
        kind: 'condition',
        condition: `${flag(heartbeatEchoBuff.name)} != 0`,
      },
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'formation',
    image: icon,
    showSingleInstance: true,
  },
  priority: -3,
  cantUpgrade: true,
};
