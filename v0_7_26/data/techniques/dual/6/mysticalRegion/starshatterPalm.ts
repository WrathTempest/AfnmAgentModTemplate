import { starshatterVfx } from '../../../../vfx/signatures/starshatter';
import { Technique } from '../../../../../types/technique';
import { flow } from '../../../fist/flow';

import icon from '../../../../../assets/techniques/dual/StarshatterPalm.png';
import { createDamageUpgradeMap } from '../../../mastery/createUpgradeMap';
import {
  eternalMoonlight,
  eternalSunlight,
  moonlight,
  sunlight,
} from '../../../celestial/celestial';

export const starshatterPalm: Technique = {
  vfx: [starshatterVfx],
  vfxPriority: 'featured',
  name: 'Starshatter Palm',
  icon,
  type: ['celestial', 'fist'],
  realm: 'lifeFlourishing',
  stanceRestriction: 'finisher',
  tooltip: `Deal {damage.amount} damage. This damage has bonus effects depending on the heavens:
    <br/>
    <ul>
    <li><num>+1%</num> <name>Damage Boost</name> per <name>Sunlight</name></li>
    <li><num>+5%</num> <name>Critical Multiplier</name> per <name>Moonlight</name></li>
    <li><num>+0.5%</num> <name>Overcrit</name> per <name>Eternal Sunlight</name></li>
    <li><num>+0.5%</num> <name>Critical Chance</name> per <name>Eternal Moonlight</name></li>
    </ul>`,
  costs: [
    {
      buff: flow,
      amount: 11,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 5,
        stat: 'power',
        upgradeKey: 'power',
      },
      statChanges: {
        overcrit: {
          value: 0.5,
          stat: undefined,
          scaling: eternalSunlight.name,
        },
        critchance: {
          value: 0.5,
          stat: undefined,
          scaling: eternalMoonlight.name,
        },
        critmultiplier: {
          value: 5,
          stat: undefined,
          scaling: moonlight.name,
        },
        damageBoost: {
          value: 1,
          stat: undefined,
          scaling: sunlight.name,
        },
      },
    },
  ],
  upgradeMasteries: {
    power: createDamageUpgradeMap('power', 'empowered'),
  },
};
