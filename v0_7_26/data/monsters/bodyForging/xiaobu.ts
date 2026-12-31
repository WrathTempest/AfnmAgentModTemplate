import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/xiaobu.png';
import { Technique } from '../../../types/technique';
import { smallBone } from '../../items/material/bone';
import { thinHide } from '../../items/material/hide';

import defensiveImage from '../../../assets/monster/xiaobu-defensive.png';
import offensiveImage from '../../../assets/monster/xiaobu-offensive.png';
import hitImage from '../../../assets/monster/xiaobu-hit.png';

import trampleImg from '../../../assets/monster/techniques/attackBig3.png';
import prepareImg from '../../../assets/monster/techniques/block1.png';
import snortImg from '../../../assets/monster/techniques/buff2.png';
import pawImg from '../../../assets/monster/techniques/buff3.png';
import { Buff } from '../../../types/buff';
import { thinFur } from '../../items/material/fur';
import { xiaobuHorn } from '../../items/treasure/xiaobuHorn';

const vulnerable: Buff = {
  name: 'Vulnerable',
  icon: prepareImg,
  canStack: false,
  stats: {
    vulnerability: {
      value: 50,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const snort: Technique = {
  name: 'Snort',
  icon: snortImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const stomp: Technique = {
  name: 'Stomp Ground',
  icon: pawImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const prepare: Technique = {
  name: 'Prepare to Charge',
  icon: prepareImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const trample: Technique = {
  name: 'Trample',
  icon: trampleImg,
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

export const xiaobu: EnemyEntity = {
  name: 'Xiaobu',
  image: image,
  imageScale: 1,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  realm: 'bodyForging',
  realmProgress: 'Early',
  battleLength: 'short',
  difficulty: 'medium',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'prepare',
      techniques: [snort, stomp, prepare],
    },
    {
      name: 'charge',
      techniques: [trample, trample, trample],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: xiaobuHorn,
      chance: 1,
      amount: 1,
    },
    {
      item: smallBone,
      chance: 0.6,
      amount: 1,
    },
    {
      item: thinHide,
      chance: 0.4,
      amount: 1,
    },
    {
      item: thinFur,
      chance: 0.4,
      amount: 1,
    },
  ],
};

export const xiaobuRealmbreaker: EnemyEntity = {
  name: 'Xiaobu',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  battleLength: 'verylong',
  difficulty: 'veryhard',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'prepare',
      techniques: [snort, stomp, stomp, stomp, prepare],
    },
    {
      name: 'charge',
      techniques: [trample, trample, trample, trample, trample],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
