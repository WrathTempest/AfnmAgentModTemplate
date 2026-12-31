import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/taoheti.png';
import offensiveImage from '../../../assets/monster/taoheti-offensive.png';
import hitImage from '../../../assets/monster/taoheti-hit.png';
import { Technique } from '../../../types/technique';

import diveIcon from '../../../assets/monster/techniques/buff1.png';
import shotIcon from '../../../assets/monster/techniques/attack2.png';
import { taohetiTongue } from '../../items/treasure/taohetiTongue';
import { smallScale } from '../../items/material/scale';
import { smallBone } from '../../items/material/bone';

const dive: Technique = {
  name: 'Dive',
  icon: diveIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
  ],
};

const waterShot: Technique = {
  name: 'Water Shot',
  icon: shotIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.05,
        stat: 'power',
      },
    },
  ],
};

export const taoheti: EnemyEntity = {
  name: 'Taoheti',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.8,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlChirp',
  stances: [
    {
      name: 'attack',
      techniques: [dive, waterShot, waterShot, waterShot],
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
      item: taohetiTongue,
      amount: 1,
      chance: 1,
    },
    {
      item: smallScale,
      chance: 0.4,
      amount: 3,
    },
    {
      item: smallBone,
      chance: 0.4,
      amount: 3,
    },
  ],
};
