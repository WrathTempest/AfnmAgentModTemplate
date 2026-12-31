import { orrerySunState, orreryMoonState } from '../../vfx/states/combatStates';
import { Buff } from '../../../types/buff';

import sunIcon from '../../../assets/techniques/celestial/sunlight.png';
import moonIcon from '../../../assets/techniques/celestial/moonlight.png';
import eternalSunIcon from '../../../assets/techniques/celestial/EternalSunlight.png';
import eternalMoonIcon from '../../../assets/techniques/celestial/EternalMoonlight.png';
import { celestialCombatImages } from '../../../util/celestialCombatImage';

import moonchillIcon from '../../../assets/techniques/celestial/moonchill.png';
import sunfuryIcon from '../../../assets/techniques/celestial/sunfury.png';

import moonchillOverlay from '../../../assets/techniques/celestial/moonchillOverlay.png';
import sunfuryOverlay from '../../../assets/techniques/celestial/sunfuryOverlay.png';

import lunarAttunementIcon from '../../../assets/techniques/celestial/lunarAttunement.png';
import solarAttunementIcon from '../../../assets/techniques/celestial/solarAttunement.png';
import meteorIcon from '../../../assets/techniques/celestial/Meteor.png';
import meteorArt from '../../../assets/vfx/signatures/celestial-meteor.png';
import { meteorVfx } from '../../vfx/signatures/meteor';
import frozenStarsIcon from '../../../assets/techniques/celestial/FrozenStars.png';

import moonScorchedIcon from '../../../assets/techniques/celestial/moonScorched.png';

import { flag } from '../../../util/flag';

export const celestialRotation = 'celestialRotation';

// Per-source-target conversion trigger. The convertSelf effect in executeBuff
// fires this automatically BEFORE consuming the source, so listeners on the
// source buff can still react. Only the buff actually being converted listens
// to its own `convert.<source>.<target>` key, so the opposite light's effect
// does NOT fire on the same tick (which was the bug for Twisting Heavens).
export const sunlightToMoonlight = `convert.${'Sunlight'}.${'Moonlight'}`;
export const moonlightToSunlight = `convert.${'Moonlight'}.${'Sunlight'}`;

export const sunlight: Buff = {
  vfxState: orrerySunState,
  name: 'Sunlight',
  icon: sunIcon,
  canStack: true,
  type: 'celestial',
  stats: {
    power: {
      value: 0.06,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 6,
        stat: 'power',
      },
    },
    protection: {
      value: 1.5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 150,
        stat: undefined,
      },
    },
    barrierMitigation: {
      value: 0.5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
      },
    },
  },
  tooltip:
    '<br/>When this is converted into <name>Moonlight</name>, gain {heal.amount} health plus <num>+5%</num> per stack converted.',
  triggeredBuffEffects: [
    {
      trigger: sunlightToMoonlight,
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.2,
            stat: 'power',
            customScaling: {
              multiplier: 0.05,
              scaling: 'stacks',
            },
          },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    image: celestialCombatImages.sun[0],
    position: 'floating',
    entrance: 'rotate',
    stacksScale: 0.03,
    zIndex: 1,
  },
  cantUpgrade: true,
};

export const moonlight: Buff = {
  vfxState: orreryMoonState,
  name: 'Moonlight',
  icon: moonIcon,
  type: 'celestial',
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 3,
        stat: 'power',
      },
    },
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 300,
        stat: undefined,
      },
    },
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
  tooltip:
    '<br/>When this is converted into <name>Sunlight</name>, gain {barrier.amount} barrier plus <num>+5%</num> per stack converted.',
  triggeredBuffEffects: [
    {
      trigger: moonlightToSunlight,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.2,
            stat: 'power',
            customScaling: {
              multiplier: 0.05,
              scaling: 'stacks',
            },
          },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    image: celestialCombatImages.moon[0],
    position: 'floating',
    entrance: 'rotate',
    stacksScale: 0.03,
    zIndex: 1,
    mergedImage: {
      image: celestialCombatImages.eclipse[0],
      otherBuff: sunlight.name,
    },
  },
  cantUpgrade: true,
};

export const eternalSunlight: Buff = {
  name: 'Eternal Sunlight',
  icon: eternalSunIcon,
  canStack: true,
  type: 'celestial',
  stats: {
    power: {
      value: 0.06,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 12,
        stat: 'power',
      },
    },
  },
  tooltip:
    'When <name>Sunlight</name> is converted into <name>Moonlight</name>, deal {damage.amount} damage plus <num>+20%</num> per <name>Eternal Sunlight</name> stack.',
  triggeredBuffEffects: [
    {
      trigger: sunlightToMoonlight,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.5,
            stat: 'power',
            customScaling: {
              multiplier: 0.2,
              scaling: 'stacks',
            },
          },
        },
      ],
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    position: 'floating',
    image: celestialCombatImages.sun[1],
    entrance: 'rotate',
    stacksScale: 0.03,
    zIndex: 1,
  },
};

export const eternalMoonlight: Buff = {
  name: 'Eternal Moonlight',
  icon: eternalMoonIcon,
  type: 'celestial',
  canStack: true,
  stats: {
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 600,
        stat: undefined,
      },
    },
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 200,
        stat: undefined,
      },
    },
  },
  tooltip:
    'When <name>Moonlight</name> is converted into <name>Sunlight</name>, deal {damage.amount} damage plus <num>+20%</num> per <name>Eternal Moonlight</name> stack.',
  triggeredBuffEffects: [
    {
      trigger: moonlightToSunlight,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.5,
            stat: 'power',
            customScaling: {
              multiplier: 0.2,
              scaling: 'stacks',
            },
          },
        },
      ],
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    position: 'floating',
    image: celestialCombatImages.moon[2],
    entrance: 'rotate',
    stacksScale: 0.03,
    zIndex: 1,
  },
};

export const moonchill: Buff = {
  name: 'Moonchill',
  icon: moonchillIcon,
  type: 'celestial',
  canStack: true,
  stats: {
    weakness: {
      value: 30,
      stat: undefined,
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
  combatImage: {
    position: 'overlay',
    image: moonchillOverlay,
    baseOpacity: 0.3,
    stacksOpacity: 0.05,
  },
  cantUpgrade: true,
};

export const sunfury: Buff = {
  name: 'Sunfury',
  icon: sunfuryIcon,
  type: 'celestial',
  canStack: true,
  stats: {
    power: {
      value: 0.3,
      stat: 'power',
    },
    damageBoost: {
      value: 5,
      stat: undefined,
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
  combatImage: {
    position: 'overlay',
    image: sunfuryOverlay,
    baseOpacity: 0.3,
    stacksOpacity: 0.05,
  },
  cantUpgrade: true,
};

export const lunarAttunement: Buff = {
  name: 'Lunar Attunement',
  icon: lunarAttunementIcon,
  canStack: true,
  maxStacks: 30,
  stats: {
    celestialBoost: {
      value: 2.5,
      stat: undefined,
      scaling: 'stacks',
      eqn: `${flag(moonlight.name)} ? 2 : 1`,
      max: {
        value: 75,
        stat: undefined,
        eqn: `${flag(moonlight.name)} ? 2 : 1`,
      },
    },
  },
  tooltip: 'Doubled if you have <name>Moonlight</name>.',
  stacks: 1,
  cantUpgrade: true,
};

export const solarAttunement: Buff = {
  name: 'Solar Attunement',
  icon: solarAttunementIcon,
  canStack: true,
  maxStacks: 30,
  stats: {
    celestialBoost: {
      value: 2.5,
      stat: undefined,
      scaling: 'stacks',
      eqn: `${flag(sunlight.name)} ? 2 : 1`,
      max: {
        value: 75,
        stat: undefined,
        eqn: `${flag(sunlight.name)} ? 2 : 1`,
      },
    },
  },
  tooltip: 'Doubled if you have <name>Sunlight</name>.',
  stacks: 1,
  cantUpgrade: true,
};

export const moonScorched: Buff = {
  name: 'Moon Scorched',
  icon: moonScorchedIcon,
  canStack: true,
  type: 'celestial',
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
    },
    vulnerability: {
      value: 20,
      stat: undefined,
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

export const meteorMassBoost = 'meteorMassBoost';
export const meteorDelay = 'meteorDelay';
export const meteor: Buff = {
  name: 'Meteor',
  vfx: [meteorVfx],
  icon: meteorIcon,
  type: 'celestial',
  canStack: true,
  stats: undefined,
  allowMultipleInstances: true,
  tooltip: `At the end of each round, if you have <num>3</num> stacks, remove to deal {damage.amount} damage plus <num>10%</num> per <name>mass</name>. Otherwise, gain a stack. The meteor gains additional effects as it falls:
  <br/>
  <ul>
  <li>Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain one <name>mass</name>.</li>
  <li>At the start of each round, gain <num>+1%</num> <name>Critical Chance</name> per <name>Solar Attunement</name>.</li>
  <li>At the start of each round, gain <num>+1%</num> <name>Damage Boost</name> per <name>Lunar Attunement</name>.</li>
  </ul>`,
  stateTooltip: `
  <name>Critical Chance</name>: <num>+{absorbedSun}%</num>
  <br/>
  <name>Damage Boost</name>: <num>+{absorbedMoon}%</num>
  <br/>
  <name>Mass</name>: <num>{mass}</num>
  `,
  tooltipFragments: {
    fragments: [
      {
        condition: 'refusalDamageBonus > 0',
        tooltip:
          '<br />Damage from <name>Refusal to Fall</name>: <num>+{refusalDamageBonus}%</num>',
      },
    ],
  },
  initialState: {
    mass: '0',
    refusalDamageBonus: '0',
    absorbedSun: '0',
    absorbedMoon: '0',
  },
  onRoundStartEffects: [
    {
      kind: 'setState',
      key: 'absorbedSun',
      value: {
        value: 1,
        stat: undefined,
        eqn: `absorbedSun + ${flag(solarAttunement.name)}`,
      },
    },
    {
      kind: 'setState',
      key: 'absorbedMoon',
      value: {
        value: 1,
        stat: undefined,
        eqn: `absorbedMoon + ${flag(lunarAttunement.name)}`,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: meteorMassBoost,
      effects: [
        {
          kind: 'setState',
          key: 'mass',
          value: {
            value: 1,
            stat: undefined,
            eqn: `mass + 1`,
          },
        },
      ],
    },
    {
      trigger: celestialRotation,
      effects: [
        {
          kind: 'setState',
          key: 'mass',
          value: {
            value: 1,
            stat: undefined,
            eqn: `mass + 1`,
          },
        },
      ],
    },
    {
      trigger: meteorDelay,
      effects: [
        {
          kind: 'setState',
          key: 'refusalDamageBonus',
          condition: {
            kind: 'condition',
            condition: 'stacks > 1',
          },
          value: {
            value: 1,
            stat: undefined,
            eqn: `refusalDamageBonus + 50`,
          },
        },
        {
          kind: 'add',
          condition: {
            kind: 'condition',
            condition: 'stacks > 1',
          },
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: 'stacks >= 3',
      },
      amount: {
        value: 3,
        stat: 'power',
        eqn: `(1 + mass * 0.1) * (1 + refusalDamageBonus / 100)`,
      },
      statChanges: {
        critchance: {
          value: 1,
          stat: undefined,
          scaling: 'absorbedSun',
        },
        damageBoost: {
          value: 1,
          stat: undefined,
          scaling: 'absorbedMoon',
        },
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: 'stacks >= 3',
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'condition',
        condition: 'stacks < 3',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    position: 'formation',
    image: meteorArt,
    showSingleInstance: true,
    scale: 0.9,
    stacksScale: 0.45,
    stateScale: { key: 'mass', value: 0.02, max: 0.6 },
    orbit: { radius: 420, speed: 2.6, verticalScale: 0.28, orientation: -0.6 },
  },
};

export const frozenStars: Buff = {
  name: 'Frozen Stars',
  icon: frozenStarsIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'Prevents converting <name>Sunlight</name> to <name>Moonlight</name> or vice versa. Each time it does this, lose a stack.',
  stacks: 1,
  blockTriggerEffects: [
    {
      trigger: celestialRotation,
      effects: [
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
      ],
    },
  ],
};
