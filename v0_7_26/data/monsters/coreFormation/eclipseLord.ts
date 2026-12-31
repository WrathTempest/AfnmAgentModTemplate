import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import debuffIcon from '../../../assets/monster/techniques/buff5.png';
import { sunlight, moonlight, sunfury, moonchill } from '../../techniques/celestial/celestial';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/eclipseLord.png';
import defensiveImage from '../../../assets/monster/eclipseLord-defensive.png';
import offensiveImage from '../../../assets/monster/eclipseLord-offensive.png';
import hitImage from '../../../assets/monster/eclipseLord-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { thickFur } from '../../items/material/fur';
import { dualityShard } from '../../items/material/dualityShard';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { acknowledgementOfCelestial } from '../../items/trophies/acknowledgementOfCelestial';

const sunset: Technique = {
  name: 'Sunset',
  icon: buff2Icon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      amount: { value: 1, stat: undefined, scaling: sunlight.name },
    },
  ],
};

const sunrise: Technique = {
  name: 'Sunset',
  icon: buff2Icon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      amount: { value: 1, stat: undefined, scaling: moonlight.name },
    },
  ],
};

const celestialStrike: Technique = {
  name: 'Celestial Strike',
  icon: attackIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    },
  ],
};

const glaringSun: Technique = {
  name: 'Glaring Sun',
  icon: buff3Icon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const chillingMoon: Technique = {
  name: 'Chilling Moon',
  icon: buff3Icon,
  type: 'celestial',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.6, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const solarWrath: Technique = {
  name: 'Solar Wrath',
  icon: attackBigIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: sunlight.name },
    },
    {
      kind: 'buffSelf',
      buff: sunfury,
      amount: { value: 2, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const lunarFrost: Technique = {
  name: 'Lunar Frost',
  icon: debuffIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: sunlight.name },
    },
    {
      kind: 'buffTarget',
      buff: moonchill,
      amount: { value: 2, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const celestialAlignment: Technique = {
  name: 'Celestial Alignment',
  icon: buff3Icon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const eclipseNova: Technique = {
  name: 'Eclipse Nova',
  icon: attackBigIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.4, stat: 'power', scaling: sunlight.name },
    },
    {
      kind: 'damage',
      amount: { value: 0.4, stat: 'power', scaling: moonlight.name },
    },
    {
      kind: 'consumeSelf',
      buff: sunlight,
      amount: { value: 1, stat: undefined, scaling: sunlight.name },
    },
    {
      kind: 'consumeSelf',
      buff: moonlight,
      amount: { value: 1, stat: undefined, scaling: moonlight.name },
    },
  ],
};

export const eclipseLord: EnemyEntity = {
  name: 'Eclipse Lord',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong',
  statMultipliers: { power: 1.2 },
  stances: [
    {
      name: 'Solar Dominance',
      techniques: [celestialStrike, glaringSun, celestialStrike, glaringSun, solarWrath, sunset],
    },
    {
      name: 'Lunar Dominance',
      techniques: [
        celestialStrike,
        chillingMoon,
        celestialStrike,
        chillingMoon,
        lunarFrost,
        sunrise,
      ],
    },
    {
      name: 'Celestial Harmony',
      techniques: [
        celestialAlignment,
        solarWrath,
        lunarFrost,
        celestialStrike,
        celestialStrike,
        eclipseNova,
      ],
    },
  ],
  puppetStances: {
    pillarCreation: [
      {
        name: 'Solar Dominance',
        techniques: [
          celestialStrike,
          glaringSun,
          celestialStrike,
          glaringSun,
          solarWrath,
          glaringSun,
          sunset,
        ],
      },
      {
        name: 'Lunar Dominance',
        techniques: [
          celestialStrike,
          chillingMoon,
          celestialStrike,
          chillingMoon,
          lunarFrost,
          chillingMoon,
          sunrise,
        ],
      },
      {
        name: 'Celestial Harmony',
        techniques: [
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          celestialStrike,
          celestialAlignment,
          eclipseNova,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'Solar Dominance',
        techniques: [
          celestialStrike,
          glaringSun,
          celestialStrike,
          glaringSun,
          solarWrath,
          glaringSun,
          celestialStrike,
          sunset,
        ],
      },
      {
        name: 'Lunar Dominance',
        techniques: [
          celestialStrike,
          chillingMoon,
          celestialStrike,
          chillingMoon,
          lunarFrost,
          chillingMoon,
          celestialStrike,
          sunrise,
        ],
      },
      {
        name: 'Celestial Harmony',
        techniques: [
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          celestialStrike,
          celestialAlignment,
          solarWrath,
          eclipseNova,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'Solar Dominance',
        techniques: [
          celestialStrike,
          glaringSun,
          celestialStrike,
          glaringSun,
          solarWrath,
          glaringSun,
          celestialStrike,
          solarWrath,
          sunset,
        ],
      },
      {
        name: 'Lunar Dominance',
        techniques: [
          celestialStrike,
          chillingMoon,
          celestialStrike,
          chillingMoon,
          lunarFrost,
          chillingMoon,
          celestialStrike,
          lunarFrost,
          sunrise,
        ],
      },
      {
        name: 'Celestial Harmony',
        techniques: [
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          celestialStrike,
          celestialAlignment,
          solarWrath,
          lunarFrost,
          eclipseNova,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Solar Dominance',
        techniques: [
          celestialStrike,
          glaringSun,
          celestialStrike,
          glaringSun,
          solarWrath,
          glaringSun,
          celestialStrike,
          solarWrath,
          glaringSun,
          sunset,
        ],
      },
      {
        name: 'Lunar Dominance',
        techniques: [
          celestialStrike,
          chillingMoon,
          celestialStrike,
          chillingMoon,
          lunarFrost,
          chillingMoon,
          celestialStrike,
          lunarFrost,
          chillingMoon,
          sunrise,
        ],
      },
      {
        name: 'Celestial Harmony',
        techniques: [
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          celestialStrike,
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          eclipseNova,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Solar Dominance',
        techniques: [
          celestialStrike,
          glaringSun,
          celestialStrike,
          glaringSun,
          solarWrath,
          glaringSun,
          celestialStrike,
          solarWrath,
          glaringSun,
          celestialStrike,
          sunset,
        ],
      },
      {
        name: 'Lunar Dominance',
        techniques: [
          celestialStrike,
          chillingMoon,
          celestialStrike,
          chillingMoon,
          lunarFrost,
          chillingMoon,
          celestialStrike,
          lunarFrost,
          chillingMoon,
          celestialStrike,
          sunrise,
        ],
      },
      {
        name: 'Celestial Harmony',
        techniques: [
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          celestialStrike,
          celestialAlignment,
          solarWrath,
          lunarFrost,
          celestialStrike,
          celestialAlignment,
          eclipseNova,
        ],
      },
    ],
  },
  stanceRotation: [
    { kind: 'single', stance: 'Solar Dominance' },
    { kind: 'single', stance: 'Lunar Dominance' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(sunlight.name)} >= 10 || ${flag(moonlight.name)} >= 10`,
      stance: 'Celestial Harmony',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: acknowledgementOfCelestial,
      condition: `equipped_${flag('Vow of Celestial')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: dualityShard,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
    {
      item: thickFur,
      chance: 1,
      amount: 5,
    },
  ],
};
