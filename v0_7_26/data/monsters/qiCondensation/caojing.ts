import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/caojing.png';
import offensiveImage from '../../../assets/monster/caojing-offensive.png';
import hitImage from '../../../assets/monster/caojing-hit.png';
import rendImage from '../../../assets/monster/techniques/attack3.png';
import furyImage from '../../../assets/monster/techniques/buff9.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { caojingLeaf } from '../../items/treasure/caojingLeaf';
import { hardScale } from '../../items/material/scale';
import { thickHide } from '../../items/material/hide';

const furyBuff: Buff = {
  name: 'Gremlin Fury',
  icon: furyImage,
  canStack: true,
  stats: {
    power: {
      value: 0.15,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const fury: Technique = {
  name: 'Gremlin Fury',
  icon: furyImage,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: furyBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const rend: Technique = {
  name: 'Snap',
  icon: rendImage,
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

export const caojing: EnemyEntity = {
  name: 'Caojing',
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
      name: 'first',
      techniques: [fury, rend, rend, rend, rend],
    },
    {
      name: 'attack',
      techniques: [rend, rend, rend, rend, rend],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'first',
    },
  ],
  drops: [
    {
      item: caojingLeaf,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 0.3,
      amount: 1,
    },
    {
      item: thickHide,
      chance: 0.3,
      amount: 1,
    },
  ],
};
