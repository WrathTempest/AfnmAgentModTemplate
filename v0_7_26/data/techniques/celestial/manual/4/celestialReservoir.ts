import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/celestialReservoir.png';
import { techniqueCompleteTrigger, techniqueStartTrigger } from '../../../../../util/triggerKeys';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { moonlight, sunlight, moonlightToSunlight, sunlightToMoonlight } from '../../celestial';

export const celestialCharge: Buff = {
  name: 'Celestial Charge',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  cantUpgrade: true,
  // Resolve stored charges before Reservoir grants the next charge.
  priority: 1,
  initialState: { gainedSunlight: '0', gainedMoonlight: '0' },
  tooltip:
    'After each technique, if you gained <name>Sunlight</name> or <name>Moonlight</name> during that technique gain additional stacks equal to your <name>Celestial Charges</name>. Then remove all <name>Celestial Charges</name>.',
  triggeredBuffEffects: [
    {
      trigger: techniqueStartTrigger,
      effects: [
        { kind: 'setState', key: 'gainedSunlight', value: { value: 0, stat: undefined } },
        { kind: 'setState', key: 'gainedMoonlight', value: { value: 0, stat: undefined } },
      ],
    },
    ...[sunlight, moonlight].map((light): NonNullable<Buff['triggeredBuffEffects']>[number] => ({
      trigger: `createBuff.${light.name}`,
      effects: [
        {
          kind: 'setState',
          key: `gained${light.name}`,
          value: { value: 1, stat: undefined },
        },
      ],
    })),
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: sunlight,
          condition: { kind: 'condition', condition: 'gainedSunlight > 0' },
          amount: { value: 1, stat: undefined, scaling: 'stacks' },
        },
        {
          kind: 'buffSelf',
          buff: moonlight,
          condition: { kind: 'condition', condition: 'gainedMoonlight > 0' },
          amount: { value: 1, stat: undefined, scaling: 'stacks' },
        },
        {
          kind: 'negate',
          condition: { kind: 'condition', condition: 'gainedSunlight + gainedMoonlight > 0' },
        },
      ],
    },
  ],
};

export const celestialReservoirBuff: Buff = {
  name: 'Celestial Reservoir',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  initialState: { convertedLight: '0' },
  tooltip:
    'After each technique that does not convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <num>1</num> <name>Celestial Charge</name>. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: techniqueStartTrigger,
      effects: [{ kind: 'setState', key: 'convertedLight', value: { value: 0, stat: undefined } }],
    },
    ...[sunlightToMoonlight, moonlightToSunlight].map(
      (trigger): NonNullable<Buff['triggeredBuffEffects']>[number] => ({
        trigger,
        effects: [
          {
            kind: 'setState',
            key: 'convertedLight',
            value: { value: 1, stat: undefined },
          },
        ],
      }),
    ),
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: celestialCharge,
          condition: { kind: 'condition', condition: 'convertedLight == 0' },
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const celestialReservoir: Technique = {
  name: 'Celestial Reservoir',
  icon,
  type: 'celestial',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: celestialReservoirBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', celestialReservoirBuff.name, 1),
  },
};
