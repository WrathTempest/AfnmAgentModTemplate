import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { lunarAttunement, moonlight, solarAttunement, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/AnchoredLight.png';

export const anchoredLight: Technique = {
  name: 'Anchored Light',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  requirements: [
    {
      buff: solarAttunement,
      amount: 5,
    },
    {
      buff: lunarAttunement,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Anchored Light',
        icon: icon,
        canStack: false,
        stats: undefined,
        // Run before other round-end effects (e.g. Heliolunar Eclipseheart's
        // damageSelf when missing moonlight/sunlight) so the re-applied stacks
        // are counted by those conditions instead of triggering penalties first.
        priority: 99,
        tooltip:
          'At the end of the round, if you have no <name>Sunlight</name> or no <name>Moonlight</name>, gain stacks equal to half the stacks when <name>Anchored Light</name> was applied (Maximum of <num>20</num>). Then, remove <name>Anchored Light</name>.',
        stateTooltip:
          '<name>Sunlight</name>: <num>{sun}</num><br /><name>Moonlight</name>: <num>{moon}</num>',
        initialState: {
          sun: `floor(${flag(sunlight.name)} * 0.5)`,
          moon: `floor(${flag(moonlight.name)} * 0.5)`,
        },
        onRoundEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'equal',
              count: 0,
            },
            buff: sunlight,
            amount: {
              value: 1,
              stat: undefined,
              eqn: 'sun',
              max: {
                value: 20,
                stat: undefined,
              },
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'equal',
              count: 0,
            },
            buff: moonlight,
            amount: {
              value: 1,
              stat: undefined,
              eqn: 'moon',
              max: {
                value: 20,
                stat: undefined,
              },
            },
          },
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
