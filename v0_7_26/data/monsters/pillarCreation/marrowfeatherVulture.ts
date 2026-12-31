import { EnemyEntity, Technique } from '../../../types';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/MarrowfeatherVulture.png';
import offensiveImage from '../../../assets/monster/MarrowfeatherVulture-offensive.png';
import hitImage from '../../../assets/monster/MarrowfeatherVulture-hit.png';
import talonRakeIcon from '../../../assets/monster/techniques/attack1.png';
import wingBuffetIcon from '../../../assets/monster/techniques/block1.png';
import hookedTearIcon from '../../../assets/monster/techniques/attackBig.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const talonRake: Technique = {
  name: 'Talon Rake',
  icon: talonRakeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
  ],
};

const wingBuffet: Technique = {
  name: 'Wing Buffet',
  icon: wingBuffetIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
  ],
};

const hookedTear: Technique = {
  name: 'Hooked Tear',
  icon: hookedTearIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
      },
    },
  ],
};

// Visuals: Marrowfeather Vulture, a hulking carrion bird the height of a man, ragged black-bronze plumage matted with old blood, hooked beak, fixed yellow predatory eyes, bloom vulture, plague vulture, demon vulture
export const marrowfeatherVulture: EnemyEntity = {
  name: 'Marrowfeather Vulture',
  image: image,
  offensiveImage: { image: offensiveImage },
  aggressiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'circle',
      techniques: [wingBuffet, talonRake, wingBuffet, talonRake, wingBuffet, talonRake, wingBuffet],
    },
    {
      name: 'gorge',
      techniques: [talonRake, hookedTear, talonRake, wingBuffet, hookedTear, talonRake, hookedTear],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'circle',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'gorge',
      condition: 'target.hp < target.maxhp * 0.3',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSporeling,
      amount: 1,
      chance: 1,
    },
  ],
};
