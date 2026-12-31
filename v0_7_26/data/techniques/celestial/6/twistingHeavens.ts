import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/TwistingHeavens.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const twistingHeavens: Technique = {
  name: 'Twisting Heavens',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Twisting Heavens',
        icon: icon,
        canStack: true,
        type: 'celestial',
        stats: undefined,
        tooltip:
          "After each technique, if you have <name>Sunlight</name> convert it to <name>Moonlight</name>. If you don't then convert <name>Moonlight</name> to <name>Sunlight</name>. At the end of each round lose a stack.",
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        afterTechniqueEffects: [
          {
            kind: 'convertSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > 0`,
            },
            source: sunlight,
            target: moonlight,
            amount: {
              // Scale by Sunlight stacks so the whole Sunlight stack flips
              // to Moonlight in a single tick ("convert it"). The matching
              // convertSelf below reads Sunlight against the snapshot taken
              // before this effect runs, so its condition stays false and
              // only one direction fires per technique. The convertSelf
              // automatically fires a `convert.Sunlight.Moonlight` trigger
              // (see executeBuff.convertSelf) that only Sunlight's heal
              // listens to - so only ONE of (heal, barrier) procs per
              // technique, matching the tooltip.
              value: 1,
              stat: undefined,
              scaling: sunlight.name,
            },
            triggerKey: celestialRotation,
          },
          {
            kind: 'convertSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} == 0 && ${flag(moonlight.name)} > 0`,
            },
            source: moonlight,
            target: sunlight,
            amount: {
              // Scale by Moonlight stacks so the whole Moonlight stack flips
              // to Sunlight in a single tick ("convert it"). The first
              // convertSelf's condition is true whenever Sunlight > 0 at the
              // start of the tick, so this only fires when Sunlight is
              // already empty. The convertSelf fires `convert.Moonlight.Sunlight`
              // that only Moonlight's barrier listens to.
              value: 1,
              stat: undefined,
              scaling: moonlight.name,
            },
            triggerKey: celestialRotation,
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Twisting Heavens', 1),
  },
};