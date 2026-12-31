import { Buff, Technique } from '../../../../types';
import { bloodCorruption, bloodReservoir, ritualEndedTrigger, ritualType } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/RitualofWounding.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const ritualOfWoundingBuff: Buff = {
  name: 'Ritual of Wounding',
  icon: iconAsset,
  type: 'blood',
  buffType: ritualType,
  allowMultipleInstances: true,
  canStack: false,
  stats: undefined,
  stacks: 1,
  initialState: {
    rounds: '0',
  },
  tooltip: `After each technique deal {damage.amount} damage.
    <br/>
    <br/>
    At the end of each round, if you don't have <num>10</num> stacks of <name>Blood Corruption</name> per round the ritual has been active the ritual ends.<br/>`,
  stateTooltip: `Rounds Active: <num>{rounds}</num>`,
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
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

export const ritualOfWounding: Technique = {
  name: 'Ritual of Wounding',
  icon: iconAsset,
  type: 'blood',
  realm: 'meridianOpening',
  costs: [
    {
      buff: bloodReservoir,
      amount: 15,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: ritualOfWoundingBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
