import image from '../../../assets/monster/blossomAncestor.png';

import defensiveImage from '../../../assets/monster/blossomAncestor-defensive.png';
import offensiveImage from '../../../assets/monster/blossomAncestor-offensive.png';
import hitImage from '../../../assets/monster/blossomAncestor-hit.png';

import { EnemyEntity } from '../../../types/entity';
import { flag } from '../../../util/flag';
import { remembranceOfBlossomI } from '../../items/material/remembrance';
import { crystalsIMap } from '../../items/technique/crystal';
import { acknowledgementOfBlossom } from '../../items/trophies/acknowledgementOfBlossom';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { lifeFromDecay } from '../../techniques/blossom/1/lifeFromDecay';
import { thornShot } from '../../techniques/blossom/1/thornShot';

export const blossomAncestor: EnemyEntity = {
  name: 'Blossom Ancestor',
  image: image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  battleLength: 'long',
  difficulty: 'hard',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'build',
      techniques: [razorRose, ironRose, razorRose],
    },
    {
      name: 'consume',
      techniques: [lifeFromDecay, thornShot, thornShot],
    },
  ],
  // Rot accumulates at round end. Consume it once, then use the remaining slots
  // for Thorn Shot; a second Life from Decay in the same round has no Rot to spend.
  puppetStances: {
    meridianOpening: [
      { name: 'build', techniques: [razorRose, ironRose, razorRose, ironRose] },
      { name: 'consume', techniques: [lifeFromDecay, thornShot, thornShot, thornShot] },
    ],
    qiCondensation: [
      { name: 'build', techniques: [razorRose, ironRose, razorRose, ironRose, razorRose] },
      { name: 'consume', techniques: [lifeFromDecay, thornShot, thornShot, thornShot, thornShot] },
    ],
    coreFormation: [
      {
        name: 'build',
        techniques: [razorRose, ironRose, razorRose, ironRose, razorRose, ironRose],
      },
      {
        name: 'consume',
        techniques: [lifeFromDecay, thornShot, thornShot, thornShot, thornShot, thornShot],
      },
    ],
    pillarCreation: [
      {
        name: 'build',
        techniques: [razorRose, ironRose, razorRose, ironRose, razorRose, ironRose, razorRose],
      },
      {
        name: 'consume',
        techniques: [
          lifeFromDecay,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'build',
        techniques: [
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
        ],
      },
      {
        name: 'consume',
        techniques: [
          lifeFromDecay,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'build',
        techniques: [
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
        ],
      },
      {
        name: 'consume',
        techniques: [
          lifeFromDecay,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'build',
        techniques: [
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
        ],
      },
      {
        name: 'consume',
        techniques: [
          lifeFromDecay,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'build',
        techniques: [
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
          ironRose,
          razorRose,
        ],
      },
      {
        name: 'consume',
        techniques: [
          lifeFromDecay,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
          thornShot,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'build',
    },
    {
      kind: 'single',
      stance: 'build',
    },
    {
      kind: 'single',
      stance: 'build',
    },
    {
      kind: 'single',
      stance: 'build',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: remembranceOfBlossomI,
      chance: 1,
      amount: 1,
    },
    {
      item: acknowledgementOfBlossom,
      condition: `equipped_${flag('Vow of Blossom')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: crystalsIMap.blossom,
      chance: 1,
      amount: 1,
    },
  ],
};
