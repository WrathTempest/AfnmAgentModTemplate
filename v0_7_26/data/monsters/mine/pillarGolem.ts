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

const crystalTransmutationBuff: Buff = {
  name: 'Crystal Transmutation',
  icon: petrificationIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
    barrierMitigation: {
      value: -1,
      stat: undefined,
      scaling: 'stacks',
    },
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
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
        value: 0.8,
        stat: 'power',
      },
    },
  ],
};

const crystalTransmutation: Technique = {
  name: 'Crystal Transmutation',
  icon: petrificationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: crystalTransmutationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const crushingCascade: Technique = {
  name: 'Crushing Cascade',
  icon: cascadeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4,
        stat: 'power',
      },
    },
  ],
};

const shatteringBlow: Technique = {
  name: 'Shattering Blow',
  icon: shatterIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'target.' + crystalTransmutationBuff.name,
      },
    },
  ],
};

const crystallineEruption: Technique = {
  name: 'Crystalline Eruption',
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
      buff: crystalTransmutationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const pillarGolem: EnemyEntity = {
  name: 'Pillar Golem',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'attack1',
      techniques: [
        crystalTransmutation,
        crush,
        crush,
        crystalTransmutation,
        crush,
        crush,
        crushingCascade,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        crystalTransmutation,
        crush,
        crystallineEruption,
        crystallineEruption,
        crush,
        shatteringBlow,
        shatteringBlow,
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
