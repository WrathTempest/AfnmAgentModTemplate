import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import petrificationIcon from '../../../assets/monster/techniques/buffBig.png';
import crushIcon from '../../../assets/monster/techniques/attack4.png';
import cascadeIcon from '../../../assets/monster/techniques/attackBig3.png';
import shatterIcon from '../../../assets/monster/techniques/attack5.png';
import eruptionIcon from '../../../assets/monster/techniques/attackBig4.png';

import image from '../../../assets/monster/abyssalForgewalker.png';
import defensiveImage from '../../../assets/monster/abyssalForgewalker-defensive.png';
import offensiveImage from '../../../assets/monster/abyssalForgewalker-offensive.png';
import hitImage from '../../../assets/monster/abyssalForgewalker-hit.png';
import obsidianOverlay from '../../../assets/monster/techniques/obsidian.png';

const obsidianPetrificationBuff: Buff = {
  name: 'Obsidian Petrification',
  icon: petrificationIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: obsidianOverlay,
    baseOpacity: 0.15,
    stacksOpacity: 0.1,
  },
};

const crush: Technique = {
  name: 'Crush',
  icon: crushIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
  ],
};

const obsidianPetrification: Technique = {
  name: 'Obsidian Petrification',
  icon: petrificationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: obsidianPetrificationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const obsidianCascade: Technique = {
  name: 'Obsidian Cascade',
  icon: cascadeIcon,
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

const obsidianShatter: Technique = {
  name: 'Obsidian Shatter',
  icon: shatterIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'target.' + obsidianPetrificationBuff.name,
      },
    },
  ],
};

const obsidianEruption: Technique = {
  name: 'Obsidian Eruption',
  icon: eruptionIcon,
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
      kind: 'buffTarget',
      buff: obsidianPetrificationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const abyssalForgewalker: EnemyEntity = {
  name: 'Abyssal Forgewalker',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'attack1',
      techniques: [obsidianPetrification, crush, crush, crush, crush, obsidianCascade],
    },
    {
      name: 'attack2',
      techniques: [
        obsidianPetrification,
        crush,
        obsidianEruption,
        crush,
        obsidianShatter,
        obsidianShatter,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
