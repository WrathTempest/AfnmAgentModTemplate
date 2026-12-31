import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/lingyuLurker.png';
import offensiveImage from '../../../assets/monster/lingyuLurker-offensive.png';
import hitImage from '../../../assets/monster/lingyuLurker-hit.png';

import snapImage from '../../../assets/monster/techniques/attack5.png';
import { Technique } from '../../../types/technique';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { lurkerTooth } from '../../items/treasure/lurkerTooth';

const snap: Technique = {
  name: 'Snap',
  icon: snapImage,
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

export const lingyuLurker: EnemyEntity = {
  name: 'Lingyu Lurker',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.8,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'attack',
      techniques: [snap, snap, snap],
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
      item: lurkerTooth,
      amount: 1,
      chance: 1,
    },
    {
      item: smallClaw,
      amount: 1,
      chance: 0.6,
    },
    {
      item: smallBone,
      amount: 1,
      chance: 0.4,
    },
  ],
};
