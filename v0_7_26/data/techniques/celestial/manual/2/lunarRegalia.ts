import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/lunarRegalia.png';
import { flag } from '../../../../../util/flag';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { sunlight, moonlight, celestialRotation } from '../../celestial';

export const lunarRegalia: Technique = {
  name: 'Lunar Regalia',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Lunar Regalia',
        icon: icon,
        canStack: true,
        statsTooltip: `Power: <num>+1%</num> per <name>Sunlight</name> or <name>Moonlight</name>, whichever is higher.
        <br/>
        Damage Boost: <num>0.1%</num> per <name>Sunlight</name> or <name>Moonlight</name>, whichever is higher.`,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            eqn: `max(${flag(sunlight.name)}, ${flag(moonlight.name)})`,
          },
          damageBoost: {
            value: 0.1,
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
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Lunar Regalia', 1),
  },
};
