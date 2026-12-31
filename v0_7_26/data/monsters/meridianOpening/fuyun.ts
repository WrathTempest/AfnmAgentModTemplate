import { celestialVfx } from '../../vfx/techniques/celestial';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/fuyun.png';
import utilityImage from '../../../assets/monster/fuyun-utility.png';
import aggressiveImage from '../../../assets/monster/fuyun-aggressive.png';
import hitImage from '../../../assets/monster/fuyun-hit.png';
import { Buff } from '../../../types/buff';

import meteorImage from '../../../assets/monster/techniques/meteor.png';
import meteorTechniqueImage from '../../../assets/monster/techniques/buff7.png';

import floatImage from '../../../assets/monster/techniques/buff6.png';
import shotImage from '../../../assets/monster/techniques/attack3.png';
import { Technique } from '../../../types/technique';
import { smallScale } from '../../items/material/scale';
import { shardsII } from '../../items/technique/shard';
import { fuyunMeteor } from '../../items/treasure/fuyunMeteor';
import { spiritCoreMap } from '../../items/material/spiritCore';

const meteor: Buff = {
  name: 'Meteor',
  icon: meteorImage,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'more',
        count: 4,
      },
      amount: {
        value: 9,
        stat: 'power',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'more',
        count: 4,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: meteorImage,
    stacksScale: 0.3,
    position: 'floating',
    entrance: 'rotate',
    animateOnEntity: true,
  },
};

const float: Buff = {
  name: 'Float',
  icon: floatImage,
  canStack: true,
  stats: {
    protection: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const rockShot: Technique = {
  name: 'Rock Shot',
  icon: shotImage,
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

const floatUp: Technique = {
  name: 'Float Up',
  icon: floatImage,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: float,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const callMeteor: Technique = {
  vfx: [celestialVfx],
  name: 'Call Meteor',
  icon: meteorTechniqueImage,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: meteor,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const fuyun: EnemyEntity = {
  name: 'Fuyun Floater',
  image: image,
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'float',
      techniques: [callMeteor, floatUp, callMeteor, floatUp],
    },
    {
      name: 'attack',
      techniques: [callMeteor, rockShot, callMeteor, rockShot],
    },
    {
      name: 'meteor',
      techniques: [callMeteor, floatUp, callMeteor, rockShot],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['float', 'attack', 'meteor'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.meridianOpening,
      chance: 1,
      amount: 1,
    },
    {
      item: fuyunMeteor,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.6,
      amount: 3,
    },
    ...shardsII.map((e) => ({
      item: e,
      chance: 0.4,
      amount: 1,
    })),
  ],
};

export const fuyunRealmbreaker: EnemyEntity = {
  name: 'Fuyun Floater',
  image: image,
  imageScale: 1.3,
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'float',
      techniques: [callMeteor, floatUp, callMeteor, callMeteor, floatUp, floatUp],
    },
    {
      name: 'attack',
      techniques: [callMeteor, rockShot, rockShot, callMeteor, rockShot, callMeteor],
    },
    {
      name: 'meteor',
      techniques: [callMeteor, floatUp, callMeteor, rockShot, callMeteor, floatUp],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['float', 'attack', 'meteor'],
    },
  ],
  rotationOverrides: [],
  drops: [],
};
