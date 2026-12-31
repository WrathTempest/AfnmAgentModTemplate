import { EnemyEntity } from '../../../types/entity';
import { tr } from '../../../util/translation';

import image from '../../../assets/monster/feathzui.png';
import hitImage from '../../../assets/monster/feathzui-hit.png';
import imageAttack from '../../../assets/monster/feathzui-attack.png';
import imageBuff from '../../../assets/monster/feathzui-buff.png';

import peckImg from '../../../assets/monster/techniques/attackBig2.png';
import screechImg from '../../../assets/monster/techniques/buff2.png';

import { Technique } from '../../../types/technique';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { feathzuiBeak } from '../../items/treasure/feathzuiBeak';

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

export const feathzui: EnemyEntity = {
  name: 'Feathzui',
  image: image,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: imageAttack, scale: 1 },
  supportImage: { image: imageBuff, scale: 2 / 1.5 },
  imageScale: 1.5,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  battleLength: 'short',
  difficulty: 'medium',
  spawnRoar: 'GrowlChirp',
  stances: [
    {
      name: 'peck',
      techniques: [screech, screech, peck, peck],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'peck' }],
  rotationOverrides: [],
  drops: [
    {
      item: feathzuiBeak,
      chance: 1,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.4,
      amount: 3,
    },
    {
      item: smallClaw,
      chance: 0.4,
      amount: 3,
    },
    {
      item: thinFur,
      chance: 0.4,
      amount: 3,
    },
  ],
};

export const feathzuiRealmBreaker: EnemyEntity = {
  name: 'Feathzui',
  image: image,
  offensiveImage: { image: imageAttack, scale: 1 },
  supportImage: { image: imageBuff, scale: 2.5 / 1.8 },
  hitImage: { image: hitImage, scale: 1 },
  imageScale: 1.8,
  realm: 'coreFormation',
  realmProgress: 'Late',
  battleLength: 'verylong',
  difficulty: 'veryhard',
  spawnRoar: 'GrowlChirp',
  hideFromCompendium: true,
  stances: [
    {
      name: 'peck',
      techniques: [screech, screech, screech, peck, peck, peck],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'peck' }],
  rotationOverrides: [],
  drops: [],
};
