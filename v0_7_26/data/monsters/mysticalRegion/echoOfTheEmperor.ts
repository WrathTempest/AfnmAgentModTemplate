import { EnemyEntity } from '../../../types/entity';
import { searingLance } from '../../techniques/celestial/1/searingLance';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { dawnFlash } from '../../techniques/celestial/3/dawnFlash';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';

import image from '../../../assets/monster/echoOfTheEmperor.png';
import defensiveImage from '../../../assets/monster/echoOfTheEmperor-defensive.png';
import offensiveImage from '../../../assets/monster/echoOfTheEmperor-offensive.png';
import hitImage from '../../../assets/monster/echoOfTheEmperor-hit.png';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { lunarRebuke } from '../../techniques/celestial/2/lunarRebuke';
import { lunarAttunement, moonlight, sunlight } from '../../techniques/celestial/celestial';
import { dayspring } from '../../techniques/celestial/3/dayspring';
import { eclipticBlast } from '../../techniques/celestial/2/eclipticBlast';
import { dawningRage } from '../../techniques/celestial/2/dawningRage';
import { fragmentOfTheRuler } from '../../items/material/fragmentOfTheRuler';
import { linRuby } from '../../items/treasure/mysticalRegion';
import { dawnTalismanIII } from '../../items/talisman/dawnTalisman';

export const echoOfTheEmperor1: EnemyEntity = {
  name: 'Echo of the Emperor',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'sun',
      techniques: [intensifyLight, searingLance, twilightFlare, nightimeFury, dawnFlash],
    },
    {
      name: 'moon',
      techniques: [moonrise, deepenShadows, chillingRadiance, sunStrike, lunarRebuke],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'sun',
    },
    {
      kind: 'single',
      stance: 'moon',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      { ...sunlight, stacks: 1 },
      { ...lunarAttunement, stacks: 2 },
    ],
  },
  drops: [
    {
      item: linRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheRuler,
      chance: 1,
      amount: 1,
    },
  ],
};

export const echoOfTheEmperor2: EnemyEntity = {
  name: 'Echo of the Emperor',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'sun',
      techniques: [dayspring, intensifyLight, moonrise, nightimeFury, eclipticBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'sun',
    },
  ],
  talismans: [dawnTalismanIII],
  rotationOverrides: [],
  drops: [
    {
      item: fragmentOfTheRuler,
      chance: 1,
      amount: 1,
    },
  ],
};

export const echoOfTheEmperor3: EnemyEntity = {
  name: 'Echo of the Emperor',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'moon',
      techniques: [deepenShadows, twilightFlare, eclipticBlast, chillingRadiance, dawningRage],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'moon',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...moonlight, stacks: 1 }],
  },
  drops: [
    {
      item: fragmentOfTheRuler,
      chance: 1,
      amount: 1,
    },
  ],
};

export const echoOfTheEmperor = [echoOfTheEmperor1, echoOfTheEmperor2, echoOfTheEmperor3];
