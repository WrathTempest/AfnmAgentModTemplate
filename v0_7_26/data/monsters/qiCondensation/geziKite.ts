import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/geziKite.png';
import defensiveImage from '../../../assets/monster/geziKite-defensive.png';
import offensiveImage from '../../../assets/monster/geziKite-offensive.png';
import hitImage from '../../../assets/monster/geziKite-hit.png';
import soarImage from '../../../assets/monster/techniques/buff10.png';
import diveImage from '../../../assets/monster/techniques/attackBig3.png';
import peckImg from '../../../assets/monster/techniques/attack1.png';
import { infusedFeather } from '../../items/treasure/infusedFeather';
import { hardClaw } from '../../items/material/claw';
import { hardBone } from '../../items/material/bone';

const soar: Technique = {
  name: 'Soar',
  icon: soarImage,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.025,
        stat: 'maxhp',
      },
    },
  ],
};

const dive: Technique = {
  name: 'Dive',
  icon: diveImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4.5,
        stat: 'power',
      },
    },
  ],
};

const peck: Technique = {
  name: 'Peck',
  icon: peckImg,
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

export const geziKite: EnemyEntity = {
  name: 'Gezi Kite',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [
    {
      name: 'soar',
      techniques: [soar, soar, soar, soar, dive],
    },
    {
      name: 'peck',
      techniques: [peck, peck, peck, peck, peck],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'soar',
    },
    {
      kind: 'single',
      stance: 'peck',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: infusedFeather,
      chance: 1,
      amount: 1,
    },
    {
      item: hardClaw,
      chance: 0.5,
      amount: 1,
    },
    {
      item: hardBone,
      chance: 0.5,
      amount: 1,
    },
  ],
};
