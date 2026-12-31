import { Technique } from '../../../../types/technique';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/twilightFlare.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { Buff } from '../../../../types/buff';

import sunBuff from '../../../../assets/techniques/celestial/twilightSun.png';
import moonBuff from '../../../../assets/techniques/celestial/twilightMoon.png';

export const twilightSunBuff: Buff = {
  name: 'Twilight Sun',
  icon: sunBuff,
  canStack: true,
  type: 'celestial',
  stats: {
    critchance: {
      value: 10,
      stat: undefined,
    },
    power: {
      value: 0.15,
      stat: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
};

export const twilightMoonBuff: Buff = {
  name: 'Twilight Moon',
  icon: moonBuff,
  canStack: true,
  type: 'celestial',
  stats: {
    critchance: {
      value: 10,
      stat: undefined,
    },
    power: {
      value: 0.15,
      stat: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
};

export const twilightFlare: Technique = {
  name: 'Twilight Flare',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  tooltip:
    'If there is <name>Sunlight</name> then deal {[0].amount} damage and gain {[1].amount} of {[1].buff}, if there is <name>Moonlight</name> then deal {[2].amount} damage and gain {[3].amount} of {[3].buff}.',
  maxInstances: 1,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} > 0`,
      },
      amount: {
        value: 1.4,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} > 0`,
      },
      buff: twilightSunBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} > 0`,
      },
      amount: {
        value: 1.4,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} > 0`,
      },
      buff: twilightMoonBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
