import { Buff, Technique } from '../../../../../types';
import { bloodReservoir } from '../../blood';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/woundGathering.png';

export const woundGatheringBuff: Buff = {
  name: 'Wound Gathering',
  icon,
  type: 'blood',
  canStack: true,
  stats: undefined,
  stacks: 1,
  initialState: { losses: '0' },
  tooltip:
    'Every <num>3</num> times you lose health, gain {buffSelf.amount} of {buffSelf.buff}. At the end of each round lose a stack.',
  stateTooltip: 'Health losses: <num>{losses}</num> / <num>3</num>',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      triggerOnSelfTick: true,
      effects: [
        {
          kind: 'setState',
          key: 'losses',
          condition: { kind: 'condition', condition: 'original_hp > hp' },
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
        {
          kind: 'buffSelf',
          buff: bloodReservoir,
          condition: { kind: 'condition', condition: 'losses >= 3' },
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'setState',
          key: 'losses',
          condition: { kind: 'condition', condition: 'losses >= 3' },
          value: { value: 0, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const woundGathering: Technique = {
  name: 'Wound Gathering',
  icon,
  type: 'blood',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: woundGatheringBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap(
      'stacks',
      'empowered',
      woundGatheringBuff.name,
      1,
    ),
  },
};
