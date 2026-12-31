import { lostTechniquesVfx } from '../../vfx/techniques/lost-techniques';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/houlu.png';
import defensiveImage from '../../../assets/monster/houlu-defensive.png';
import offensiveImage from '../../../assets/monster/houlu-offensive.png';
import hitImage from '../../../assets/monster/houlu-hit.png';
import { Technique } from '../../../types/technique';

import incinerateIcon from '../../../assets/monster/techniques/attackBig4.png';
import flamesIcon from '../../../assets/monster/techniques/buff9.png';
import { Buff } from '../../../types/buff';
import { thinFur } from '../../items/material/fur';
import { thinHide } from '../../items/material/hide';

import { houluHorn } from '../../items/treasure/houluHorn';

import fireOverlay from '../../../assets/monster/techniques/fire.png';

const incinerate: Technique = {
  name: 'Incinerate',
  icon: incinerateIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
      },
    },
  ],
};

const consumingFlames: Buff = {
  vfx: [lostTechniquesVfx],
  name: 'Consuming Flames',
  icon: flamesIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: fireOverlay,
    baseOpacity: 0.1,
    stacksOpacity: 0.05,
    scroll: {
      direction: 'up',
      duration: 3000,
    },
  },
};

const stokeFlames: Technique = {
  name: 'Stoke Flames',
  icon: flamesIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: consumingFlames,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const houlu: EnemyEntity = {
  name: 'Houlu',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.1,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'attack',
      techniques: [incinerate, incinerate, incinerate, stokeFlames],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: houluHorn,
      chance: 1,
      amount: 1,
    },
    {
      item: thinFur,
      chance: 0.4,
      amount: 3,
    },
    {
      item: thinHide,
      chance: 0.4,
      amount: 3,
    },
  ],
};

export const houluRealmBreaker: EnemyEntity = {
  name: 'Houlu',
  image: image,
  imageScale: 1.4,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'attack',
      techniques: [incinerate, stokeFlames, incinerate, stokeFlames, incinerate, stokeFlames],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
