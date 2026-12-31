import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/voiceOfTheEmperor.png';
import defensiveImage from '../../../assets/monster/voiceOfTheEmperor-defensive.png';
import offensiveImage from '../../../assets/monster/voiceOfTheEmperor-offensive.png';
import hitImage from '../../../assets/monster/voiceOfTheEmperor-hit.png';

import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { eclipticBlast } from '../../techniques/celestial/2/eclipticBlast';
import { dawnFlash } from '../../techniques/celestial/3/dawnFlash';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { unblemishedLinRuby } from '../../items/treasure/mysticalRegion';
import { shardOfTheRuler } from '../../items/material/fragmentOfTheRuler';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { solarFlare } from '../../techniques/celestial/4/solarFlare';
import { lunarChill } from '../../techniques/celestial/3/lunarChill';
import { chromaticShardIV } from '../../items/technique/shard';
import { inheritanceShard } from '../../items/treasure/inheritanceShard';

export const voiceOfTheEmperor1: EnemyEntity = {
  name: 'Voice of the Emperor',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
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
        twilightFlare,
        heavenlyEnhancement,
        eclipticBlast,
        dawnFlash,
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
      item: unblemishedLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheRuler,
      chance: 1,
      amount: 1,
    },
  ],
};

export const voiceOfTheEmperor2: EnemyEntity = {
  name: 'Voice of the Emperor',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [rotationOfTheHeavens, solarFlare, lunarChill, solarFlare, lunarChill, dawnFlash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...sunlight, stacks: 1 }],
  },
  drops: [
    {
      item: unblemishedLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheRuler,
      chance: 1,
      amount: 1,
    },
  ],
};

export const voiceOfTheEmperor1Glitch: EnemyEntity = {
  name: 'Voi!: of the Emperor',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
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
        twilightFlare,
        heavenlyEnhancement,
        eclipticBlast,
        dawnFlash,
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
      item: unblemishedLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheRuler,
      chance: 1,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: inheritanceShard,
      chance: 1,
      amount: 1,
    },
  ],
};

export const voiceOfTheEmperor2Glitch: EnemyEntity = {
  name: 'Voi!: of the Emperor',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [rotationOfTheHeavens, solarFlare, lunarChill, solarFlare, lunarChill, dawnFlash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...sunlight, stacks: 1 }],
  },
  drops: [
    {
      item: unblemishedLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheRuler,
      chance: 1,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
    {
      item: inheritanceShard,
      chance: 1,
      amount: 1,
    },
  ],
};

export const voiceOfTheEmperor = [voiceOfTheEmperor1, voiceOfTheEmperor2];

export const voiceOfTheEmperorGlitch = [voiceOfTheEmperor1Glitch, voiceOfTheEmperor2Glitch];
