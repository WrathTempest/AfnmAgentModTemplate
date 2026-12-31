import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import burrowIcon from '../../../assets/monster/techniques/buff6.png';
import burrowStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import sandstormIcon from '../../../assets/monster/techniques/attack2.png';
import quickBiteIcon from '../../../assets/monster/techniques/attack3.png';
import { hardClaw } from '../../items/material/claw';
import { hardBone } from '../../items/material/bone';

import image from '../../../assets/monster/dunLong.png';
import offensiveImage from '../../../assets/monster/dunLong-offensive.png';
import hitImage from '../../../assets/monster/dunLong-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { gallbladder } from '../../items/material/gallbladder';

const sandstormBuff: Buff = {
  name: 'Sandstorm',
  icon: sandstormIcon,
  canStack: false,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
    },
  },
  stacks: 1,
};

const burrowDebuff: Buff = {
  name: 'Burrowed Weakness',
  icon: burrowIcon,
  canStack: false,
  stats: {
    vulnerability: {
      value: 15,
      stat: undefined,
    },
  },
  stacks: 1,
};

const quickBite: Technique = {
  name: 'Quick Bite',
  icon: quickBiteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
  ],
};

const sandstorm: Technique = {
  name: 'Sandstorm',
  icon: sandstormIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: sandstormBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const burrowStrike: Technique = {
  name: 'Burrow Strike',
  icon: burrowStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: burrowDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const dunlong: EnemyEntity = {
  name: 'Dun Long',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'preparation',
      techniques: [quickBite, quickBite, quickBite, quickBite, quickBite, quickBite],
    },
    {
      name: 'sandstorm',
      techniques: [sandstorm, sandstorm, quickBite, sandstorm, sandstorm, quickBite],
    },
    {
      name: 'burrowStrike',
      techniques: [burrowStrike, burrowStrike, quickBite, burrowStrike, burrowStrike, quickBite],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'preparation',
    },
    {
      kind: 'single',
      stance: 'sandstorm',
    },
    {
      kind: 'single',
      stance: 'burrowStrike',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 3,
    },
    {
      item: hardClaw,
      chance: 0.6,
      amount: 2,
    },
    {
      item: hardBone,
      chance: 0.4,
      amount: 4,
    },
    {
      item: gallbladder,
      chance: 0.1,
      amount: 1,
    },
  ],
};

// Visuals: Dun Long Realmbreaker, a colossal burrowing serpent, sand-scoured scales, heavy jaws, ridged body, sand wyrm, burrowing dragon, desert serpent
export const dunlongRealmbreaker: EnemyEntity = {
  name: 'Dun Long',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlRumble',
  hideFromCompendium: true,
  stances: [
    {
      name: 'preparation',
      techniques: [
        quickBite,
        quickBite,
        quickBite,
        quickBite,
        quickBite,
        quickBite,
        quickBite,
        quickBite,
      ],
    },
    {
      name: 'sandstorm',
      techniques: [
        sandstorm,
        sandstorm,
        quickBite,
        sandstorm,
        sandstorm,
        quickBite,
        sandstorm,
        quickBite,
      ],
    },
    {
      name: 'burrowStrike',
      techniques: [
        burrowStrike,
        burrowStrike,
        quickBite,
        burrowStrike,
        burrowStrike,
        quickBite,
        burrowStrike,
        quickBite,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'preparation' },
    { kind: 'single', stance: 'sandstorm' },
    { kind: 'single', stance: 'burrowStrike' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
