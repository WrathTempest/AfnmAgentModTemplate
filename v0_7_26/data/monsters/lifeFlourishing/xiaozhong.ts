import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividHide } from '../../items/material/hide';

import xiaozhongImage from '../../../assets/monster/xiaozhong.png';
import offensiveIcon from '../../../assets/monster/xiaozhong-offensive.png';
import hitIcon from '../../../assets/monster/xiaozhong-hit.png';

import momentumIcon from '../../../assets/techniques/buffs/FueltheFlame.png';
import stompIcon from '../../../assets/monster/techniques/attack2.png';
import tuskIcon from '../../../assets/monster/techniques/attackBig2.png';

// Archetype: Accumulation Stack
// Concept: An elephant. Once it starts moving, it does not stop. Momentum
// accrues a stack on every technique it uses and never decays. Each stack
// grants permanent power. The longer the fight runs, the harder every
// stomp lands. Counterplay: end the fight fast. A long, careful approach
// is exactly what the elephant rewards.

const momentum: Buff = {
  name: 'Momentum',
  icon: momentumIcon,
  canStack: true,
  stats: { power: { value: 0.005, stat: 'power', scaling: 'stacks' } },
  stacks: 1,
};

const stomp: Technique = {
  name: 'Heavy Stomp',
  icon: stompIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.7, stat: 'power' } },
    { kind: 'buffSelf', buff: momentum, amount: { value: 1, stat: undefined } },
  ],
};

const tuskGore: Technique = {
  name: 'Tusk Gore',
  icon: tuskIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.3, stat: 'power' } },
    { kind: 'buffSelf', buff: momentum, amount: { value: 1, stat: undefined } },
  ],
};

export const xiaozhong: EnemyEntity = {
  name: 'Xiaozhong',
  image: xiaozhongImage, // this guy an ELEPHANT
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'march',
      techniques: [stomp, stomp, stomp, tuskGore, stomp, stomp, stomp, tuskGore],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'march' }],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividHide, amount: 1, chance: 0.5 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
