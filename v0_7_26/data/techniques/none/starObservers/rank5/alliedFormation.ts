import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/none/AlliedFormation.png';

export const alliedFormationBuff: Buff = {
  name: 'Allied Formation',
  icon,
  canStack: true,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
      eqn: 'ally_count',
    },
    barrierMitigation: {
      value: 10,
      stat: undefined,
      eqn: 'ally_count',
    },
  },
  statsTooltip:
    'Power: {power} per follower.<br/>Barrier Effectiveness: {barrierMitigation} per follower.',
  tooltip: 'At the end of each round lose a stack.',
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

export const alliedFormation: Technique = {
  name: 'Allied Formation',
  icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  tooltip: 'Gain {buffSelf.amount} of {buffSelf.buff}.',
  effects: [
    {
      kind: 'buffSelf',
      buff: alliedFormationBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};
