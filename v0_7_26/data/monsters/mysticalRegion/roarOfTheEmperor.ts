import { EnemyEntity } from '../../../types/entity';

import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { eclipticBlast } from '../../techniques/celestial/2/eclipticBlast';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { shimmeringLinRuby } from '../../items/treasure/mysticalRegion';
import { vestigeOfTheRuler } from '../../items/material/fragmentOfTheRuler';
import { chromaticShardV } from '../../items/technique/shard';
import { inheritanceFragment } from '../../items/treasure/inheritanceShard';
import { harmonicAnnihilation } from '../../techniques/celestial/5/harmonicAnnihilation';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';

import image from '../../../assets/monster/roarOfTheEmperor.png';
import defensiveImageAsset from '../../../assets/monster/roarOfTheEmperor-defensive.png';
import offensiveImageAsset from '../../../assets/monster/roarOfTheEmperor-offensive.png';
import hitImageAsset from '../../../assets/monster/roarOfTheEmperor-hit.png';

export const roarOfTheEmperor: EnemyEntity = {
  name: 'Roar of the Emperor',
  image: image,
  defensiveImage: { image: defensiveImageAsset },
  offensiveImage: { image: offensiveImageAsset },
  hitImage: { image: hitImageAsset },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'eclipse',
      techniques: [
        guardianStar,
        intensifyLight,
        deepenShadows,
        twilightFlare,
        heavenlyEnhancement,
        eclipticBlast,
        harmonicAnnihilation,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'eclipse',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      { ...sunlight, stacks: 1 },
      { ...moonlight, stacks: 1 },
    ],
  },
  drops: [
    {
      item: shimmeringLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: vestigeOfTheRuler,
      chance: 1,
      amount: 1,
    },
  ],
};

export const roarOfTheEmperorGlitch: EnemyEntity = {
  name: 'R-$r of the Emperor',
  image: image,
  defensiveImage: { image: defensiveImageAsset },
  offensiveImage: { image: offensiveImageAsset },
  hitImage: { image: hitImageAsset },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'eclipse',
      techniques: [
        guardianStar,
        intensifyLight,
        deepenShadows,
        twilightFlare,
        heavenlyEnhancement,
        eclipticBlast,
        harmonicAnnihilation,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'eclipse',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      { ...sunlight, stacks: 1 },
      { ...moonlight, stacks: 1 },
    ],
  },
  drops: [
    {
      item: shimmeringLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: vestigeOfTheRuler,
      chance: 1,
      amount: 1,
    },
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: inheritanceFragment,
      chance: 1,
      amount: 1,
    },
  ],
};
