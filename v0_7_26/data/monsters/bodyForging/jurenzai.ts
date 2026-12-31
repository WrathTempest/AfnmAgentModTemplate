import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import image from '../../../assets/monster/jurenzai.png';
import defensiveImage from '../../../assets/monster/jurenzai-defensive.png';
import offensiveImage from '../../../assets/monster/jurenzai-offensive.png';
import hitImage from '../../../assets/monster/jurenzai-hit.png';
import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';

import buff1 from '../../../assets/monster/techniques/buff1.png';
import buff2 from '../../../assets/monster/techniques/buff10.png';

import slamImg from '../../../assets/monster/techniques/attackBig.png';
import restImg from '../../../assets/monster/techniques/buff6.png';

import swarmlingImg from '../../../assets/monster/jurenzaiSwarmling.png';
import { Technique } from '../../../types/technique';

import { smallScale } from '../../items/material/scale';
import { shardsI } from '../../items/technique/shard';
import { swarmlingWing } from '../../items/treasure/swarmlingWing';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { crystallizedQi } from '../../items/material/crystallizedQi';

const swarmling: Buff = {
  name: 'Swarmling',
  icon: swarmlingImg,
  canStack: true,
  stats: undefined,
  combatImage: {
    image: swarmlingImg,
    position: 'scatter',
  },
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const summonSwarmling: Technique = {
  name: 'Release Swarmling',
  icon: buff1,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: swarmling,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const swarmlord: Buff = {
  name: 'Swarmlord',
  icon: swarmlingImg,
  canStack: true,
  stats: undefined,
  combatImage: {
    image: swarmlingImg,
    position: 'arc',
  },
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
      hits: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const summonSwarmlord: Technique = {
  name: 'Release Swarmlord',
  icon: buff2,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: swarmlord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const slam: Technique = {
  name: 'Slam',
  icon: slamImg,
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

const rest: Technique = {
  name: 'Gather strength',
  icon: restImg,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('bodyForging', 'Late')),
        stat: undefined,
      },
    },
  ],
};

export const jurenzai: EnemyEntity = {
  name: 'Jurenzai Swarmhost',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlLoud',
  stances: [
    {
      name: 'swarmling',
      techniques: [summonSwarmling, summonSwarmling, summonSwarmling],
    },
    {
      name: 'swarmlord',
      techniques: [summonSwarmlord, rest, rest],
    },
    {
      name: 'attack',
      techniques: [slam, slam, slam],
    },
  ],
  puppetStances: {
    meridianOpening: [
      { name: 'swarmling', techniques: [summonSwarmling, summonSwarmling, rest, summonSwarmling] },
      { name: 'swarmlord', techniques: [summonSwarmlord, rest, rest, rest] },
      { name: 'attack', techniques: [slam, slam, slam, slam] },
    ],
    qiCondensation: [
      {
        name: 'swarmling',
        techniques: [summonSwarmling, summonSwarmling, rest, summonSwarmling, summonSwarmling],
      },
      { name: 'swarmlord', techniques: [summonSwarmlord, rest, rest, summonSwarmlord, rest] },
      { name: 'attack', techniques: [slam, slam, slam, slam, slam] },
    ],
    coreFormation: [
      {
        name: 'swarmling',
        techniques: [
          summonSwarmling,
          summonSwarmling,
          rest,
          summonSwarmling,
          slam,
          summonSwarmling,
        ],
      },
      { name: 'swarmlord', techniques: [summonSwarmlord, rest, rest, summonSwarmlord, rest, rest] },
      { name: 'attack', techniques: [slam, slam, slam, slam, slam, slam] },
    ],
    pillarCreation: [
      {
        name: 'swarmling',
        techniques: [
          summonSwarmling,
          summonSwarmling,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
        ],
      },
      {
        name: 'swarmlord',
        techniques: [summonSwarmlord, rest, rest, summonSwarmlord, rest, rest, rest],
      },
      { name: 'attack', techniques: [slam, slam, slam, slam, slam, slam, slam] },
    ],
    lifeFlourishing: [
      {
        name: 'swarmling',
        techniques: [
          summonSwarmling,
          summonSwarmling,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
          summonSwarmling,
        ],
      },
      {
        name: 'swarmlord',
        techniques: [
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
        ],
      },
      { name: 'attack', techniques: [slam, slam, slam, slam, slam, slam, slam, slam] },
    ],
    worldShaping: [
      {
        name: 'swarmling',
        techniques: [
          summonSwarmling,
          summonSwarmling,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
          slam,
          summonSwarmling,
        ],
      },
      {
        name: 'swarmlord',
        techniques: [
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
        ],
      },
      { name: 'attack', techniques: [slam, slam, slam, slam, slam, slam, slam, slam, slam] },
    ],
    innerGenesis: [
      {
        name: 'swarmling',
        techniques: [
          summonSwarmling,
          summonSwarmling,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
        ],
      },
      {
        name: 'swarmlord',
        techniques: [
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
          rest,
        ],
      },
      { name: 'attack', techniques: [slam, slam, slam, slam, slam, slam, slam, slam, slam, slam] },
    ],
    soulAscension: [
      {
        name: 'swarmling',
        techniques: [
          summonSwarmling,
          summonSwarmling,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
          slam,
          rest,
          summonSwarmling,
          summonSwarmling,
        ],
      },
      {
        name: 'swarmlord',
        techniques: [
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
          rest,
          summonSwarmlord,
          rest,
        ],
      },
      {
        name: 'attack',
        techniques: [slam, slam, slam, slam, slam, slam, slam, slam, slam, slam, slam],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'swarmling',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'swarmlord',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.bodyForging,
      amount: 1,
      chance: 1,
    },
    {
      item: swarmlingWing,
      amount: 1,
      chance: 1,
    },
    {
      item: crystallizedQi,
      amount: 1,
      chance: 0.4,
    },
    {
      item: smallScale,
      amount: 1,
      chance: 0.6,
    },
    ...shardsI.map((e) => ({
      item: e,
      chance: 0.4,
      amount: 1,
    })),
  ],
};

export const jurenzaiRealmbreaker: EnemyEntity = {
  name: 'Jurenzai Swarmhost',
  image: image,
  imageScale: 2.2,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlLoud',
  stances: [
    {
      name: 'swarmling',
      techniques: [
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
      ],
    },
    {
      name: 'swarmlord',
      techniques: [summonSwarmlord, summonSwarmlord, summonSwarmling, rest, rest],
    },
    {
      name: 'attack',
      techniques: [slam, slam, slam, slam, slam],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'swarmling',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'swarmlord',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
