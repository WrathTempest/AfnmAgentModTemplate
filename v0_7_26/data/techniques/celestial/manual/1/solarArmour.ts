import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/solarArmour.png';
import { flag } from '../../../../../util/flag';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { sunlight, moonlight, celestialRotation } from '../../celestial';

export const solarArmour: Technique = {
  name: 'Solar Armour',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Solar Armour',
        icon: icon,
        canStack: true,
        statsTooltip: `Barrier Effectiveness: <num>+1%</num> per <name>Sunlight</name> or <name>Moonlight</name>, which ever is higher
        <br/>
        Protection: <num>+3</num> per <name>Sunlight</name> or <name>Moonlight</name>, which ever is higher`,
        stats: {
          barrierMitigation: {
            value: 1,
            stat: undefined,
            eqn: `max(${flag(sunlight.name)}, ${flag(moonlight.name)})`,
          },
          protection: {
            value: 3,
            stat: undefined,
            eqn: `max(${flag(sunlight.name)}, ${flag(moonlight.name)})`,
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Solar Armour', 1),
  },
};
