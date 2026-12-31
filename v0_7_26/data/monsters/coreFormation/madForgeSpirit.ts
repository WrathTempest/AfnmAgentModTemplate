import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import unstableHammerIcon from '../../../assets/monster/techniques/attack1.png';
import wildForgeFireIcon from '../../../assets/monster/techniques/attack2.png';
import shatteringStrikeIcon from '../../../assets/monster/techniques/attack3.png';

import image from '../../../assets/monster/madForgeSpirit.png';
import offensiveImage from '../../../assets/monster/madForgeSpirit-offensive.png';
import hitImage from '../../../assets/monster/madForgeSpirit-hit.png';

const unstableHammer: Technique = {
  name: 'Unstable Hammer',
  icon: unstableHammerIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'chance',
        percentage: 50,
      },
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'chance',
        percentage: 50,
      },
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
  ],
};

const wildForgeFire: Technique = {
  name: 'Wild Forge Fire',
  icon: wildForgeFireIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const shatteringStrike: Technique = {
  name: 'Shattering Strike',
  icon: shatteringStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'chance',
        percentage: 50,
      },
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

export const madForgespirit: EnemyEntity = {
  name: 'Mad Forgespirit',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlHigh',
  hideFromCompendium: true,
  stances: [
    {
      name: 'unstableFury',
      techniques: [
        unstableHammer,
        wildForgeFire,
        unstableHammer,
        unstableHammer,
        unstableHammer,
        wildForgeFire,
      ],
    },
    {
      name: 'chaosForge',
      techniques: [
        wildForgeFire,
        shatteringStrike,
        shatteringStrike,
        shatteringStrike,
        wildForgeFire,
        wildForgeFire,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['unstableFury', 'chaosForge'],
    },
  ],
  rotationOverrides: [],
  drops: [],
};
