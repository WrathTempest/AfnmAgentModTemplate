import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import cageImage from '../../../assets/monster/soulflameCage1.png';
import endureImage from '../../../assets/monster/techniques/block2.png';
import { fallenSoulflame } from '../../items/flames/fallenSoulflame';

const endure: Technique = {
  name: 'Endure',
  icon: endureImage,
  type: 'none',
  effects: [],
};

export const cage1: EnemyEntity = {
  name: 'Sealing Array - Layer 1',
  image: cageImage,
  imageScale: 0.6,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryeasy',
  battleLength: 'verylong',
  shardMult: 0,
  stationary: true,
  stances: [
    {
      name: 'endure',
      techniques: [endure, endure, endure, endure, endure],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'endure' }],
  rotationOverrides: [],
  drops: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        name: 'Self-repairing Array',
        icon: fallenSoulflame.icon,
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
