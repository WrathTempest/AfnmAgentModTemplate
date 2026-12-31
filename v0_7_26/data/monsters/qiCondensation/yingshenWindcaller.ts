import { galeVfx } from '../../vfx/techniques/gale';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yingshenWindcaller.png';
import defensiveImage from '../../../assets/monster/yingshenWindcaller-defensive.png';
import offensiveImage from '../../../assets/monster/yingshenWindcaller-offensive.png';
import hitImage from '../../../assets/monster/yingshenWindcaller-hit.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import razorWindImage from '../../../assets/monster/techniques/razorWind.png';
import callWindsImage from '../../../assets/monster/techniques/buff6.png';
import slicingImage from '../../../assets/monster/techniques/attack3.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { yingshenDown } from '../../items/treasure/yingshenDown';
import { stormOrb } from '../../items/material/stormOrb';
import { hardBone } from '../../items/material/bone';
import { thickHide } from '../../items/material/hide';
import { trueStormOrb } from '../../items/trophies/trueStormOrb';
import { flag } from '../../../util/flag';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const razorWinds: Buff = {
  vfx: [galeVfx],
  name: 'Razor Winds',
  icon: razorWindImage,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'floating',
    image: razorWindImage,
    entrance: 'grow',
    stacksScale: 0.1,
  },
};

const callWinds: Technique = {
  name: 'Call Winds',
  icon: callWindsImage,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorWinds,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const slicingGust: Technique = {
  name: 'Slicing Gust',
  icon: slicingImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

// Enhanced Yingshen Windcaller (Pillar Creation level)
export const enhancedYingshenWindcaller: EnemyEntity = {
  name: 'Yingshen Windcaller',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlHigh',
  stances: [
    {
      name: 'attack1',
      techniques: [
        callWinds,
        slicingGust,
        slicingGust,
        slicingGust,
        slicingGust,
        callWinds,
        slicingGust,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        slicingGust,
        slicingGust,
        slicingGust,
        slicingGust,
        callWinds,
        callWinds,
        slicingGust,
      ],
    },
    {
      name: 'attack3',
      techniques: [
        callWinds,
        slicingGust,
        slicingGust,
        slicingGust,
        callWinds,
        callWinds,
        slicingGust,
      ],
    },
    {
      name: 'attack4',
      techniques: [
        slicingGust,
        slicingGust,
        slicingGust,
        callWinds,
        callWinds,
        callWinds,
        slicingGust,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3', 'attack4'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: marbledClaw,
      chance: 1,
      amount: 2,
    },
    {
      item: marbledFur,
      chance: 1,
      amount: 2,
    },
  ],
};

export const yingshenWindcaller: EnemyEntity = {
  name: 'Yingshen Windcaller',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlHigh',
  stances: [
    {
      name: 'attack1',
      techniques: [callWinds, slicingGust, slicingGust, slicingGust, slicingGust],
    },
    {
      name: 'attack2',
      techniques: [slicingGust, slicingGust, slicingGust, slicingGust, callWinds],
    },
    {
      name: 'attack3',
      techniques: [callWinds, slicingGust, slicingGust, slicingGust, callWinds],
    },
    {
      name: 'attack4',
      techniques: [slicingGust, slicingGust, slicingGust, callWinds, callWinds],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3', 'attack4'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: yingshenDown,
      chance: 1,
      amount: 1,
    },
    {
      item: trueStormOrb,
      condition: `equipped_${flag('Vow of Cloud')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: stormOrb,
      chance: 0.7,
      amount: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      chance: 1,
      amount: 1,
    },
    {
      item: hardBone,
      chance: 1,
      amount: 1,
    },
    {
      item: thickHide,
      chance: 1,
      amount: 1,
    },
  ],
};
