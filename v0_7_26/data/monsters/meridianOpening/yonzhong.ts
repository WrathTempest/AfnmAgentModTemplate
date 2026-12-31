import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yonzhong.png';
import offensiveImage from '../../../assets/monster/yonzhong-offensive.png';
import hitImage from '../../../assets/monster/yonzhong-hit.png';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import pressureIcon from '../../../assets/monster/techniques/buffBig2.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import barrierIcon from '../../../assets/monster/techniques/block2.png';
import { yonzhongBlood } from '../../items/treasure/yonzhongBlood';
import { smallBone } from '../../items/material/bone';
import { smallScale } from '../../items/material/scale';
import { shardsII } from '../../items/technique/shard';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { burningBlood } from '../../items/material/burningBlood';

const buildingPressure: Buff = {
  name: 'Building Pressure',
  icon: pressureIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'When <num>4</num> stacks are reached, detonate and deal {damage.amount} damage to everything. At the end of each round gain a stack.',
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: 'maxhp',
      },
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: 'maxhp',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 0,
};

const snap: Technique = {
  name: 'Snap',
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

const flamingBloat: Technique = {
  name: 'Flaming Bloat',
  icon: pressureIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: buildingPressure,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const bloatedProtection: Technique = {
  name: 'Bloated Protection',
  icon: barrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
  ],
};

export const yonzhong: EnemyEntity = {
  name: 'Yonzhong',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlSlow',
  stances: [
    {
      name: 'attack1',
      techniques: [snap, snap, bloatedProtection, snap],
    },
    {
      name: 'attack2',
      techniques: [snap, snap, snap, snap],
    },
    {
      name: 'attack2',
      techniques: [bloatedProtection, bloatedProtection, snap, snap],
    },
    {
      name: 'bigBloat',
      techniques: [flamingBloat, bloatedProtection, bloatedProtection, bloatedProtection],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.6',
      stance: 'bigBloat',
    },
  ],
  drops: [
    {
      item: yonzhongBlood,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.7,
      amount: 5,
    },
    {
      item: burningBlood,
      chance: 1,
      amount: 1,
    },
    {
      item: smallBone,
      chance: 0.5,
      amount: 4,
    },
    ...shardsII.map((e) => ({
      item: e,
      chance: 0.4,
      amount: 1,
    })),
  ],
};
