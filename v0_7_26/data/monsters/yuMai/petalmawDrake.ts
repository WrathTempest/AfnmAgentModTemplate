import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/PetalmawDrake.png';
import offensiveImage from '../../../assets/monster/PetalmawDrake-offensive.png';
import hitImage from '../../../assets/monster/PetalmawDrake-hit.png';
import jadeBiteIcon from '../../../assets/monster/techniques/attack1.png';
import petalShellIcon from '../../../assets/monster/techniques/block1.png';
import crackJawIcon from '../../../assets/monster/techniques/attack2.png';
import crackedShellIcon from '../../../assets/monster/techniques/buff1.png';

const crackedShell: Buff = {
  name: 'Cracked Shell',
  icon: crackedShellIcon,
  canStack: true,
  stats: {
    barrierMitigation: {
      value: -3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const jadeBite: Technique = {
  name: 'Jade Bite',
  icon: jadeBiteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

const petalShell: Technique = {
  name: 'Petal Shell',
  icon: petalShellIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const crackJaw: Technique = {
  name: 'Crack Jaw',
  icon: crackJawIcon,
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
      buff: crackedShell,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Petalmaw Drake, a short jade-finned reptile, crystalline back-frill, hooked beak ringed with mineral teeth, glossy emerald scales, jade drake, crystal lizard, bloom basilisk
export const petalmawDrakeV: EnemyEntity = {
  name: 'Petalmaw Drake',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.9,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'short',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'attack',
      techniques: [jadeBite, jadeBite, petalShell, crackJaw, jadeBite, petalShell, jadeBite],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const petalmawDrakeVI: EnemyEntity = {
  ...petalmawDrakeV,
  realm: 'lifeFlourishing',
  drops: [...petalmawDrakeV.drops, { item: lifeFragment, amount: 1, chance: 0.5 }],
  stances: [
    {
      name: 'attack',
      techniques: [
        jadeBite,
        jadeBite,
        petalShell,
        crackJaw,
        jadeBite,
        jadeBite,
        petalShell,
        jadeBite,
      ],
    },
  ], // 8 moves
};
