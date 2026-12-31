import type { Buff, Technique } from '../../../../types';
import recoveryIcon from '../../../../assets/techniques/none/dragonsHibernation.png';

export const sleepingDragon: Buff = {
  name: "Dragon's Hibernation",
  icon: recoveryIcon,
  type: 'none',
  canStack: true,
  stacks: 1,
  stats: undefined,
  initialState: { noDroplet: '1' },
  tooltip:
    'At the end of each round, if you spent no <name>Qi Droplets</name> consume a stack to restore {round.restoreDroplets.amount} <name>Qi Droplet</name>.',
  onRoundStartEffects: [
    {
      kind: 'setState',
      key: 'noDroplet',
      value: { value: 1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'consume.qiDroplets',
      effects: [
        {
          kind: 'setState',
          key: 'noDroplet',
          value: { value: 0, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'restoreDroplets',
      condition: { kind: 'condition', condition: 'noDroplet == 1' },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'add',
      condition: { kind: 'condition', condition: 'noDroplet == 1' },
      amount: { value: -1, stat: undefined },
    },
  ],
};

export const dragonsHibernation: Technique = {
  name: "Dragon's Hibernation",
  realm: 'coreFormation',
  icon: recoveryIcon,
  type: 'none',
  noneType: 'Dry Well',
  disableCrystalDrop: true,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: sleepingDragon,
      amount: { value: 3, stat: undefined },
    },
  ],
};
