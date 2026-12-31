import image from '../../../assets/monster/lierentis.png';
import defensiveImage from '../../../assets/monster/lierentis-defensive.png';
import offensiveImage from '../../../assets/monster/lierentis-offensive.png';
import hitImage from '../../../assets/monster/lierentis-hit.png';
import { EnemyEntity } from '../../../types/entity';

import rendImage from '../../../assets/monster/techniques/attack3.png';
import furyImage from '../../../assets/monster/techniques/buff9.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { smallClaw } from '../../items/material/claw';
import { smallScale } from '../../items/material/scale';
import { lierentisLens } from '../../items/treasure/lierentisLens';

const furyBuff: Buff = {
  name: 'Fury',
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
  name: 'Fury',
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
  name: 'Rend',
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

export const lierentis: EnemyEntity = {
  name: 'Lierentis',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'first',
      techniques: [fury, rend, rend],
    },
    {
      name: 'attack',
      techniques: [rend, rend, rend],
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
      item: lierentisLens,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.4,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.4,
      amount: 1,
    },
  ],
};
