import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/hucao.png';
import offensiveImage from '../../../assets/monster/hucao-offensive.png';
import hitImage from '../../../assets/monster/hucao-hit.png';
import snapImage from '../../../assets/monster/techniques/attack5.png';
import { Technique } from '../../../types/technique';
import { hucaoClaw } from '../../items/treasure/hucaoClaw';
import { hardClaw } from '../../items/material/claw';
import { thickFur } from '../../items/material/fur';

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

export const hucao: EnemyEntity = {
  name: 'Hucao',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlChirp',
  stances: [
    {
      name: 'attack',
      techniques: [snap, snap, snap, snap, snap],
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
      item: hucaoClaw,
      chance: 1,
      amount: 1,
    },
    {
      item: hardClaw,
      chance: 0.3,
      amount: 1,
    },
    {
      item: thickFur,
      chance: 0.3,
      amount: 1,
    },
  ],
};
