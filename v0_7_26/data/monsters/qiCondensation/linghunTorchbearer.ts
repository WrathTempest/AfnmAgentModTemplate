import { lostTechniquesVfx } from '../../vfx/techniques/lost-techniques';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/linghunTorchbearer.png';
import offensiveImage from '../../../assets/monster/linghunTorchbearer-offensive.png';
import hitImage from '../../../assets/monster/linghunTorchbearer-hit.png';

import soulflameImg from '../../../assets/monster/techniques/soulflame.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import searIcon from '../../../assets/monster/techniques/attack5.png';
import torchIcon from '../../../assets/monster/techniques/buff8.png';
import combustIcon from '../../../assets/monster/techniques/buff9.png';

import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { mysticalEcho } from '../../items/material/mysticalEcho';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { marbledBone } from '../../items/material/bone';

const soulflame: Buff = {
  vfx: [lostTechniquesVfx],
  name: 'Soulflame',
  icon: soulflameImg,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'scatter',
    image: soulflameImg,
  },
};

const soultorch: Technique = {
  name: 'Soultorch',
  icon: torchIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: soulflame,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const sear: Technique = {
  name: 'Sear',
  icon: searIcon,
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

export const linghunTorchbearer: EnemyEntity = {
  name: 'Linghun Torchbearer',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack1',
      techniques: [soultorch, soultorch, sear, sear, sear],
    },
    {
      name: 'attack2',
      techniques: [soultorch, soultorch, soultorch, sear, sear],
    },
    {
      name: 'attack3',
      techniques: [soultorch, sear, sear, sear, sear],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: congealedSoulQi,
      chance: 1,
      amount: 3,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 3,
    },
  ],
};

// Enhanced techniques for Pillar Creation level
const soulcombustion: Technique = {
  name: 'Soulcombustion',
  icon: combustIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: soulflame,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

// Enhanced Linghun Torchbearer (Pillar Creation level)
export const enhancedLinghunTorchbearer: EnemyEntity = {
  name: 'Linghun Torchbearer',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'enhanced_attack1',
      techniques: [soultorch, soulcombustion, sear, sear, sear, soulcombustion, sear],
    },
    {
      name: 'enhanced_attack2',
      techniques: [soulcombustion, soultorch, soulcombustion, sear, sear, soultorch, sear],
    },
    {
      name: 'enhanced_attack3',
      techniques: [soultorch, sear, soulcombustion, sear, sear, soultorch, sear],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['enhanced_attack1', 'enhanced_attack2', 'enhanced_attack3'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 6,
    },
    {
      item: marbledBone,
      chance: 1,
      amount: 2,
    },
  ],
};
