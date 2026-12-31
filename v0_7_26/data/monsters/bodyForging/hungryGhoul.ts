import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/hungryGhoul.png';
import offensiveImage from '../../../assets/monster/hungryGhoul-offensive.png';
import hitImage from '../../../assets/monster/hungryGhoul-hit.png';
import { Buff } from '../../../types/buff';

import rendIcon from '../../../assets/monster/techniques/attack7.png';
import drainedIcon from '../../../assets/monster/techniques/buff5.png';
import { Technique } from '../../../types/technique';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { ghoulClaw } from '../../items/treasure/ghoulClaw';
import { realmbreakerTrophy } from '../../items/trophies/realmbreakerTrophy';

const drained: Buff = {
  name: 'Drained',
  icon: drainedIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const strengthened: Buff = {
  name: 'Strengthened',
  icon: drainedIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.075,
      stat: 'power',
      scaling: 'stacks',
    },
    protection: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const drainingTouch: Technique = {
  name: 'Draining Touch',
  icon: drainedIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: drained,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: strengthened,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
  ],
};

const rend: Technique = {
  name: 'Rend',
  icon: rendIcon,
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

export const hungryGhoul: EnemyEntity = {
  name: 'Hungry Ghoul',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  battleLength: 'medium',
  difficulty: 'medium',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'drain',
      techniques: [drainingTouch, drainingTouch, drainingTouch],
    },
    {
      name: 'rend',
      techniques: [rend, rend, rend],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      condition: 'hp > maxhp*0.5',
      stance: 'drain',
    },
    {
      kind: 'single',
      condition: 'hp <= maxhp*0.5',
      stance: 'rend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: smallBone,
      chance: 0.5,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.5,
      amount: 1,
    },
    {
      item: ghoulClaw,
      amount: 1,
      chance: 1,
    },
  ],
};

export const hungryGhoulRealmbreaker: EnemyEntity = {
  name: 'Hungry Ghoul',
  image: image,
  imageScale: 1.2,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  battleLength: 'verylong',
  difficulty: 'veryhard',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'drain',
      techniques: [drainingTouch, drainingTouch, drainingTouch, drainingTouch, drainingTouch],
    },
    {
      name: 'rend',
      techniques: [drainingTouch, rend, rend, rend, rend],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      condition: 'hp > maxhp*0.5',
      stance: 'drain',
    },
    {
      kind: 'single',
      condition: 'hp <= maxhp*0.5',
      stance: 'rend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: realmbreakerTrophy,
      amount: 1,
      chance: 1,
    },
  ],
};
