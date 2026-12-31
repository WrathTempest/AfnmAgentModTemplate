import { EnemyEntity } from '../../../types/entity';
import { tr } from '../../../util/translation';

import image from '../../../assets/monster/niaoster.png';
import peckImg from '../../../assets/monster/techniques/attackBig2.png';
import screechImg from '../../../assets/monster/techniques/buff2.png';

import defensiveImage from '../../../assets/monster/niaoster-defensive.png';
import offensiveImage from '../../../assets/monster/niaoster-offensive.png';
import hitImage from '../../../assets/monster/niaoster-hit.png';

import { Technique } from '../../../types/technique';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { niaosterFeather } from '../../items/treasure/niaosterFeather';

const peck: Technique = {
  name: 'Peck',
  icon: peckImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

const screech: Technique = {
  name: 'Screech',
  icon: screechImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Empowered',
        displayName: tr('Empowered', {}, 'buff'),
        icon: screechImg,
        canStack: true,
        stats: {
          power: {
            value: 0.4,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const niaoster: EnemyEntity = {
  name: 'Niaoster',
  image: image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  battleLength: 'short',
  difficulty: 'medium',
  spawnRoar: 'GrowlChirp',
  stances: [
    {
      name: 'peck',
      techniques: [screech, screech, peck],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'peck' }],
  rotationOverrides: [],
  drops: [
    {
      item: niaosterFeather,
      chance: 1,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.3,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.3,
      amount: 1,
    },
    {
      item: thinFur,
      chance: 0.3,
      amount: 1,
    },
  ],
};
