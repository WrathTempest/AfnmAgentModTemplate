import endureImage from '../../../assets/monster/techniques/block2.png';
import { Technique, EnemyEntity } from '../../../types';

import image from '../../../assets/monster/yinyingPillarWall.png';
import utilityImage from '../../../assets/monster/yinyingPillarWall-utility.png';
import aggressiveImage from '../../../assets/monster/yinyingPillarWall-aggressive.png';
import hitImage from '../../../assets/monster/yinyingPillarWall-hit.png';

const endure: Technique = {
  name: 'Endure',
  icon: endureImage,
  type: 'none',
  effects: [],
};

export const yinyingPillarWall: EnemyEntity = {
  name: '????????? Wall',
  image: image,
  utilityImage: { image: utilityImage, scale: 1, imageOffset: { x: 1, y: 21 } },
  aggressiveImage: { image: aggressiveImage, scale: 1.05, imageOffset: { x: 8, y: 21 } },
  hitImage: { image: hitImage, scale: 1, imageOffset: { x: 1, y: 21 } },
  imageScale: 2.4,
  imageOffset: { x: 1, y: 21 },
  disableBreathing: true,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryeasy',
  battleLength: 'verylong',
  shardMult: 0,
  stationary: true,
  stances: [
    {
      name: 'endure',
      techniques: [endure, endure, endure, endure, endure, endure, endure],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'endure' }],
  rotationOverrides: [],
  drops: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        name: 'Repair damage',
        icon: image,
        canStack: false,
        stats: undefined,
        onRoundEffects: [
          {
            kind: 'heal',
            amount: {
              value: 1,
              stat: 'maxhp',
            },
          },
        ],
        stacks: 1,
      },
    ],
  },
};
