import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import cageImage from '../../../assets/monster/soulflameCage2.png';
import sapImage from '../../../assets/monster/techniques/buff5.png';

const sap: Technique = {
  name: 'Sap Strength',
  icon: sapImage,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Sapped',
        icon: sapImage,
        canStack: true,
        stats: {
          weakness: {
            value: 3.5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const cage2: EnemyEntity = {
  name: 'Sealing Array - Layer 2',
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
      name: 'sap',
      techniques: [sap, sap, sap, sap, sap],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'sap' }],
  rotationOverrides: [],
  drops: [],
};
