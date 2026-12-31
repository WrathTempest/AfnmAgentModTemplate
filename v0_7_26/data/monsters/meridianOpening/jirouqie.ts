import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/jirouqie.png';
import offensiveImage from '../../../assets/monster/jirouqie-offensive.png';
import hitImage from '../../../assets/monster/jirouqie-hit.png';
import { Technique } from '../../../types/technique';

import punchIcon from '../../../assets/monster/techniques/attack8.png';
import { jirouqieFeather } from '../../items/treasure/jirouqieFeather';
import { thinHide } from '../../items/material/hide';
import { smallClaw } from '../../items/material/claw';

const punch: Technique = {
  name: 'Punch',
  icon: punchIcon,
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

export const jirouqie: EnemyEntity = {
  name: 'Jirouqie',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlChirp',
  stances: [
    {
      name: 'attack',
      techniques: [punch, punch, punch, punch],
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
      item: jirouqieFeather,
      amount: 1,
      chance: 1,
    },
    {
      item: thinHide,
      chance: 0.4,
      amount: 3,
    },
    {
      item: smallClaw,
      chance: 0.4,
      amount: 3,
    },
  ],
};
