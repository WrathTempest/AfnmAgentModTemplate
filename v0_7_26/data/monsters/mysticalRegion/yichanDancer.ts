import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yichanDancer.png';
import offensiveImage from '../../../assets/monster/yichanDancer-offensive.png';
import hitImage from '../../../assets/monster/yichanDancer-hit.png';

import { Technique } from '../../../types/technique';

import backhandIcon from '../../../assets/monster/techniques/attack4.png';
import piroutteIcon from '../../../assets/monster/techniques/block1.png';
import accelerateIcon from '../../../assets/monster/techniques/buff2.png';
import finaleIcon from '../../../assets/monster/techniques/attackBig.png';
import {
  fragmentOfTheCourt,
  shardOfTheCourt,
  sigilOfTheCourt,
  vestigeOfTheCourt,
} from '../../items/material/fragmentOfTheCourt';
import {
  crystallineTwoCraneFan,
  shimmeringTwoCraneFan,
  twoCraneFan,
  unblemishedTwoCraneFan,
} from '../../items/treasure/mysticalRegion';
import { chromaticShardIV, chromaticShardV, chromaticShardVI } from '../../items/technique/shard';

const spinningBackhand: Technique = {
  name: 'Spinning Backhand',
  icon: backhandIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const pirouette: Technique = {
  name: 'Pirouette',
  icon: piroutteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
  ],
};

const accelerate: Technique = {
  name: 'Accelerate',
  icon: accelerateIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Accelerated',
        icon: accelerateIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.14,
            stat: 'power',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const flourishingFinale: Technique = {
  name: 'Flourishing Finale',
  icon: finaleIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

export const yichanDancerIII: EnemyEntity = {
  name: 'Yichan Dancer (III)',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'spin',
      techniques: [spinningBackhand, pirouette, spinningBackhand, pirouette, spinningBackhand],
    },
    {
      name: 'accelerate',
      techniques: [accelerate, spinningBackhand, spinningBackhand, pirouette, spinningBackhand],
    },
    {
      name: 'finale',
      techniques: [
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        flourishingFinale,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'accelerate',
    },
    {
      kind: 'single',
      stance: 'finale',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: twoCraneFan,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanDancerIIIGlitch: EnemyEntity = {
  name: 'Yichan Dan%^r (III)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'spin',
      techniques: [spinningBackhand, pirouette, spinningBackhand, pirouette, spinningBackhand],
    },
    {
      name: 'accelerate',
      techniques: [accelerate, spinningBackhand, spinningBackhand, pirouette, spinningBackhand],
    },
    {
      name: 'finale',
      techniques: [
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        flourishingFinale,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'accelerate',
    },
    {
      kind: 'single',
      stance: 'finale',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: twoCraneFan,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanDancerIV: EnemyEntity = {
  name: 'Yichan Dancer (IV)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'spin',
      techniques: [
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        spinningBackhand,
      ],
    },
    {
      name: 'accelerate',
      techniques: [
        accelerate,
        spinningBackhand,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        spinningBackhand,
      ],
    },
    {
      name: 'finale',
      techniques: [
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        flourishingFinale,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'accelerate',
    },
    {
      kind: 'single',
      stance: 'finale',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: unblemishedTwoCraneFan,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanDancerIVGlitch: EnemyEntity = {
  name: 'Yichan Dan%^r (IV)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'spin',
      techniques: [
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        spinningBackhand,
      ],
    },
    {
      name: 'accelerate',
      techniques: [
        accelerate,
        spinningBackhand,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        spinningBackhand,
      ],
    },
    {
      name: 'finale',
      techniques: [
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        flourishingFinale,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'accelerate',
    },
    {
      kind: 'single',
      stance: 'finale',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: unblemishedTwoCraneFan,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanDancerV: EnemyEntity = {
  name: 'Yichan Dancer (V)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'spin',
      techniques: [
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
        spinningBackhand,
      ],
    },
    {
      name: 'accelerate',
      techniques: [
        accelerate,
        spinningBackhand,
        spinningBackhand,
        pirouette,
        pirouette,
        spinningBackhand,
        spinningBackhand,
      ],
    },
    {
      name: 'finale',
      techniques: [
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        flourishingFinale,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'accelerate',
    },
    {
      kind: 'single',
      stance: 'finale',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shimmeringTwoCraneFan,
      chance: 1,
      amount: 1,
    },
    {
      item: vestigeOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanDancerVGlitch: EnemyEntity = {
  ...yichanDancerV,
  name: 'Yichan Dan%^r (V)',
  drops: [
    ...yichanDancerV.drops,
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanDancerVI: EnemyEntity = {
  name: 'Yichan Dancer (VI)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'spin',
      techniques: [
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
        spinningBackhand,
        pirouette,
      ],
    },
    {
      name: 'accelerate',
      techniques: [
        accelerate,
        spinningBackhand,
        spinningBackhand,
        pirouette,
        pirouette,
        pirouette,
        spinningBackhand,
        spinningBackhand,
      ],
    },
    {
      name: 'finale',
      techniques: [
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        spinningBackhand,
        flourishingFinale,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'accelerate',
    },
    {
      kind: 'single',
      stance: 'finale',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: crystallineTwoCraneFan,
      chance: 1,
      amount: 1,
    },
    {
      item: sigilOfTheCourt,
      chance: 1,
      amount: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};

export const yichanDancerVIGlitch: EnemyEntity = {
  ...yichanDancerVI,
  name: 'Yichan Dan%^r (VI)',
  drops: [
    ...yichanDancerVI.drops,
    {
      item: chromaticShardVI,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanDancer = [
  yichanDancerIII,
  yichanDancerIV,
  yichanDancerV,
  yichanDancerVGlitch,
  yichanDancerVI,
  yichanDancerVIGlitch,
];
