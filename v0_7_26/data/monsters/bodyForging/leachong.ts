import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/leachong.png';
import defensiveImage from '../../../assets/monster/leachong-defensive.png';
import offensiveImage from '../../../assets/monster/leachong-offensive.png';
import hitImage from '../../../assets/monster/leachong-hit.png';

import pierceImage from '../../../assets/monster/techniques/attack10.png';
import camouflageImage from '../../../assets/monster/techniques/block2.png';
import { Technique } from '../../../types/technique';

import { smallClaw } from '../../items/material/claw';
import { smallScale } from '../../items/material/scale';
import { leachongLeaf } from '../../items/treasure/leachongLeaf';

const camouflage: Technique = {
  name: 'Camouflage',
  icon: camouflageImage,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.075,
        stat: 'maxhp',
      },
    },
  ],
};

const pierce: Technique = {
  name: 'Pierce',
  icon: pierceImage,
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

export const leachong: EnemyEntity = {
  name: 'Leachong',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.6,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [pierce, pierce, pierce],
    },
    {
      name: 'defend',
      techniques: [camouflage, camouflage, camouflage],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'defend',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: leachongLeaf,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.5,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.2,
      amount: 1,
    },
  ],
};
