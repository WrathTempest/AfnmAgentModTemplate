import { EnemyEntity } from '../../../types/entity';

import image1 from '../../../assets/monster/maddenedScavenger.png';
import offensiveImage1 from '../../../assets/monster/maddenedScavenger-offensive.png';
import hitImage1 from '../../../assets/monster/maddenedScavenger-hit.png';
import image2 from '../../../assets/monster/maddenedScavenger2.png';
import offensiveImage2 from '../../../assets/monster/maddenedScavenger2-offensive.png';
import hitImage2 from '../../../assets/monster/maddenedScavenger2-hit.png';

import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { twilightTalismanII } from '../../items/talisman/twilightTalisman';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { depravedCulmination } from '../../techniques/blood/3/depravedCulmination';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { discardedRemnant } from '../../items/material/discardedRemnant';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { hardyResurgence } from '../../techniques/blossom/3/hardyResurgence';
import { metalShard } from '../../techniques/weapon/weapon';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';

export const maddenedScavengerWeapon: EnemyEntity = {
  name: 'Maddened Scavenger (Weapon)',
  image: image1,
  offensiveImage: { image: offensiveImage1 },
  hitImage: { image: hitImage1 },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        spinGrinder,
        replicateMaterials,
        forgeDancingSpear,
        forgeDancingSword,
      ],
    },
    {
      name: 'attack',
      techniques: [endlessShattering, replicateMaterials, hammerFoe, hammerFoe, fracturingHammer],
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...metalShard, stacks: 9 }],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
  ],
};

export const maddenedScavengerCelestial: EnemyEntity = {
  name: 'Maddened Scavenger (Celestial)',
  image: image1,
  offensiveImage: { image: offensiveImage1 },
  hitImage: { image: hitImage1 },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'attack',
      techniques: [guardianStar, deepenShadows, nightimeFury, intensifyLight, sunStrike],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  talismans: [{ name: twilightTalismanII.name }],
  drops: [
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
  ],
};

export const maddenedScavengerBlood: EnemyEntity = {
  name: 'Maddened Scavenger (Blood)',
  image: image2,
  offensiveImage: { image: offensiveImage2 },
  hitImage: { image: hitImage2 },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'attack',
      techniques: [
        clottedBarrier,
        arterialEjection,
        arterialEjection,
        consumeCorruption,
        depravedCulmination,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
  ],
};

export const maddenedScavengerBlossom: EnemyEntity = {
  name: 'Maddened Scavenger (Blossom)',
  image: image2,
  offensiveImage: { image: offensiveImage2 },
  hitImage: { image: hitImage2 },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'attack',
      techniques: [floweringSurge, razorRose, razorRose, razorRose, hardyResurgence],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
    {
      item: discardedRemnant,
      amount: 1,
      chance: 0.3,
    },
  ],
};

export const maddenedScavengers = [
  maddenedScavengerWeapon,
  maddenedScavengerCelestial,
  maddenedScavengerBlood,
  maddenedScavengerBlossom,
];
