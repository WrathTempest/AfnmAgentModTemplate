import image from '../../../assets/monster/restlessAncestor.png';
import aggressiveImage from '../../../assets/monster/restlessAncestor-aggressive.png';
import hitImage from '../../../assets/monster/restlessAncestor-hit.png';
import { EnemyEntity } from '../../../types/entity';

import qiCorruptionImg from '../../../assets/monster/techniques/buff4.png';
import surgeOfCorruptionImg from '../../../assets/monster/techniques/buff8.png';

import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { whispOfPower } from '../../items/breakthrough/bodyForgingBrain';

import { smallBone } from '../../items/material/bone';
import { ancestralRemains } from '../../items/treasure/ancestralRemains';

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

export const restlessAncestor: EnemyEntity = {
  name: 'Restless Ancestor',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  battleLength: 'medium',
  difficulty: 'medium',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'touch',
      techniques: [corruptingTouch, corruptingTouch, corruptingTouch],
    },
    {
      name: 'surge',
      techniques: [surgeOfCorruption, surgeOfCorruption, surgeOfCorruption],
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
      item: whispOfPower,
      amount: 1,
      chance: 0.3,
    },
    {
      item: smallBone,
      amount: 1,
      chance: 0.4,
    },
    {
      item: ancestralRemains,
      amount: 1,
      chance: 1,
    },
  ],
};
