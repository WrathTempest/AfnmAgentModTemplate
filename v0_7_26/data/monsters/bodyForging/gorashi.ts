import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/gorashi.png';

import offensiveImage from '../../../assets/monster/gorashi-offensive.png';
import hitImage from '../../../assets/monster/gorashi-hit.png';

import attack from '../../../assets/monster/techniques/attack2.png';
import buff from '../../../assets/monster/techniques/buff3.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { thinHide } from '../../items/material/hide';
import { gorashiSpine } from '../../items/treasure/gorashiSpine';

const rend: Technique = {
  name: 'Rend',
  icon: attack,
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

const frenzyBuff: Buff = {
  name: 'Frenzy',
  icon: buff,
  canStack: true,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
      scaling: 'stacks',
    },
    vulnerability: {
      value: 30,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const frenzy: Technique = {
  name: 'Frenzy',
  icon: buff,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: frenzyBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const gorashi: EnemyEntity = {
  name: 'Gorashi',
  image: image,

  offensiveImage: { image: offensiveImage },

  hitImage: { image: hitImage },
  imageScale: 0.8,
  realm: 'bodyForging',
  realmProgress: 'Early',
  battleLength: 'short',
  difficulty: 'easy',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'attack',
      techniques: [rend, rend, frenzy],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'attack' }],
  rotationOverrides: [],
  drops: [
    {
      item: gorashiSpine,
      amount: 1,
      chance: 1,
    },
    {
      item: smallBone,
      amount: 1,
      chance: 0.2,
    },
    {
      item: thinFur,
      amount: 1,
      chance: 0.3,
    },
    {
      item: smallClaw,
      amount: 1,
      chance: 0.3,
    },
    {
      item: thinHide,
      amount: 1,
      chance: 0.1,
    },
  ],
};

export const gorashiRealmbreaker: EnemyEntity = {
  name: 'Gorashi',
  image: image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  imageScale: 1.2,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  battleLength: 'verylong',
  difficulty: 'veryhard',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'attack',
      techniques: [rend, rend, frenzy, rend, frenzy],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'attack' }],
  rotationOverrides: [],
  drops: [],
};
