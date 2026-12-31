import { Buff, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { bloodCorruption, bloodReservoir, ritualEndedTrigger, ritualType } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/RitualofResonance.png';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

const ritualOfDestructionBuff: Buff = {
  name: 'Ritual of Destruction',
  icon: iconAsset,
  type: 'blood',
  buffType: ritualType,
  allowMultipleInstances: true,
  canStack: false,
  stats: {
    bloodBoost: {
      value: 15,
      stat: undefined,
      upgradeKey: 'boost',
    },
  },
  stacks: 1,
  initialState: {
    rounds: '0',
  },
  tooltip: `At the end of each round, if you don't have <num>10</num> stacks of <name>Blood Corruption</name> per round the ritual has been active the ritual ends.<br/>`,
  stateTooltip: `Rounds Active: <num>{rounds}</num>`,
  onRoundEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'condition',
        condition: `rounds * 10 > ${flag(bloodCorruption.name)}`,
      },
      triggerKey: ritualEndedTrigger,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `rounds * 10 > ${flag(bloodCorruption.name)}`,
      },
    },
    {
      kind: 'setState',
      key: 'rounds',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'rounds + 1',
      },
    },
  ],
  combatImage: {
    position: 'formation',
    image: iconAsset,
  },
};

export const ritualOfDestruction: Technique = {
  name: 'Ritual of Destruction',
  icon: iconAsset,
  type: 'blood',
  realm: 'coreFormation',
  costs: [
    {
      buff: bloodReservoir,
      amount: 15,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: ritualOfDestructionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    boost: createUpgradeMapStepped(
      'boost',
      'resplendent',
      'Increase boost by <num>{change}</num>.',
      5,
    ),
  },
};
