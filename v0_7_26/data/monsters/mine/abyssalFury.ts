import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yinyingFury.png';
import offensiveImage from '../../../assets/monster/yinyingFury-offensive.png';
import hitImage from '../../../assets/monster/yinyingFury-hit.png';
import { shadowCoreMap } from '../../items/material/shadowCore';
import { Technique } from '../../../types/technique';

import corrosionIcon from '../../../assets/monster/techniques/buff2.png';
import furyIcon from '../../../assets/monster/techniques/buff5.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackbigIcon from '../../../assets/monster/techniques/attackBig3.png';
import { shadowMote } from '../../items/material/shadowMote';

const corrosion: Technique = {
  name: 'Corrosion',
  icon: corrosionIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Corrosion',
        icon: corrosionIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 10,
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

const fury: Technique = {
  name: 'Fury',
  icon: furyIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fury',
        icon: furyIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.3,
            stat: 'power',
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

const attack: Technique = {
  name: 'Strike',
  icon: attackIcon,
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

const bigattack: Technique = {
  name: 'Shadow Blast',
  icon: attackbigIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

export const abyssalFury: EnemyEntity = {
  name: 'Abyssal Fury',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.7,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: '1',
      techniques: [corrosion, corrosion, attack, attack, attack, fury],
    },
    {
      name: '2',
      techniques: [corrosion, fury, attack, attack, attack, attack],
    },
    {
      name: '3',
      techniques: [fury, corrosion, attack, attack, attack, bigattack],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: '1',
    },
    {
      kind: 'single',
      stance: '2',
    },
    {
      kind: 'single',
      stance: '3',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shadowCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: shadowMote,
      chance: 1,
      amount: 3,
    },
  ],
};
