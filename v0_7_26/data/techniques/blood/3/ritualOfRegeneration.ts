import { Buff, Technique } from '../../../../types';
import { bloodCorruption, bloodReservoir, ritualEndedTrigger, ritualType } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/RitualofRegeneration.png';
import { createHealingUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const ritualOfRegenerationBuff: Buff = {
  name: 'Ritual of Regeneration',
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
  tooltip: `After each technique heal {heal.amount} health.
    <br/>
    <br/>
    At the end of each round, if you don't have <num>10</num> stacks of <name>Blood Corruption</name> per round the ritual has been active the ritual ends.<br/>`,
  stateTooltip: `Rounds Active: <num>{rounds}</num>`,
  afterTechniqueEffects: [
    {
      kind: 'heal',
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

export const ritualOfRegeneration: Technique = {
  name: 'Ritual of Regeneration',
  icon: iconAsset,
  type: 'blood',
  realm: 'qiCondensation',
  costs: [
    {
      buff: bloodReservoir,
      amount: 15,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: ritualOfRegenerationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createHealingUpgradeMap('power', 'empowered'),
  },
};
