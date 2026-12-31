import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import cageImage from '../../../assets/monster/soulflameCage3.png';
import burnImage from '../../../assets/monster/techniques/attackBig4.png';

const burn: Technique = {
  name: 'Burn',
  icon: burnImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Burn',
        icon: burnImage,
        stats: {
          power: {
            value: 0.08,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        stacks: 1,
        canStack: true,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const cage3: EnemyEntity = {
  name: 'Sealing Array - Layer 3',
  image: cageImage,
  imageScale: 0.6,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong+',
  shardMult: 0,
  stationary: true,
  stances: [
    {
      name: 'burn',
      techniques: [burn, burn, burn, burn, burn],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'burn' }],
  rotationOverrides: [],
  drops: [],
};
