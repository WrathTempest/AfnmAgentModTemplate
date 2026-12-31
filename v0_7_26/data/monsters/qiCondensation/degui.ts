import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/degui.png';
import offensiveImage from '../../../assets/monster/degui-offensive.png';
import hitImage from '../../../assets/monster/degui-hit.png';

import qiCorruptionImg from '../../../assets/monster/techniques/buff4.png';
import surgeOfCorruptionImg from '../../../assets/monster/techniques/buff8.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { hardScale } from '../../items/material/scale';
import { mysticalEcho } from '../../items/material/mysticalEcho';

const qiCorruption: Buff = {
  name: 'Qi Corruption',
  icon: qiCorruptionImg,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.03,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const corruptingTouch: Technique = {
  name: 'Corrupting Touch',
  icon: qiCorruptionImg,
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
      buff: qiCorruption,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const surgeOfCorruption: Technique = {
  name: 'Surge of Corruption',
  icon: surgeOfCorruptionImg,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: qiCorruption,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const degui: EnemyEntity = {
  name: 'Degui',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'touch',
      techniques: [
        corruptingTouch,
        corruptingTouch,
        corruptingTouch,
        corruptingTouch,
        corruptingTouch,
      ],
    },
    {
      name: 'surge',
      techniques: [
        surgeOfCorruption,
        surgeOfCorruption,
        surgeOfCorruption,
        surgeOfCorruption,
        surgeOfCorruption,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'touch',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.5',
      stance: 'surge',
    },
  ],
  drops: [
    {
      item: congealedSoulQi,
      chance: 1,
      amount: 1,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 0.6,
      amount: 1,
    },
  ],
};
