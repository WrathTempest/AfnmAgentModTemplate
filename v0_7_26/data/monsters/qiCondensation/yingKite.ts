import { EnemyEntity } from '../../../types/entity';
import { tr } from '../../../util/translation';

import image from '../../../assets/monster/yingKite.png';
import aggressiveImage from '../../../assets/monster/yingKite-aggressive.png';
import hitImage from '../../../assets/monster/yingKite-hit.png';
import peckImg from '../../../assets/monster/techniques/attackBig2.png';
import screechImg from '../../../assets/monster/techniques/buff2.png';
import { Technique } from '../../../types/technique';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { infusedFeather } from '../../items/treasure/infusedFeather';

const peck: Technique = {
  name: 'Peck',
  icon: peckImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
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

export const yingKite: EnemyEntity = {
  name: 'Ying Kite',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlChirp',
  stances: [
    {
      name: 'peck',
      techniques: [screech, screech, peck, peck, peck],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'peck' }],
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
