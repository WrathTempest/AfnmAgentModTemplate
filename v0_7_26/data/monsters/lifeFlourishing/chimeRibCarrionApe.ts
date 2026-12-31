import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividBone } from '../../items/material/bone';
import { vividFur } from '../../items/material/fur';
import image from '../../../assets/monster/Chime-RibCarrion-Ape.png';
import offensiveImage from '../../../assets/monster/Chime-RibCarrion-Ape-offensive.png';
import hitImage from '../../../assets/monster/Chime-RibCarrion-Ape-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import boneDrumIcon from '../../../assets/monster/techniques/attack1.png';
import knuckleSmashIcon from '../../../assets/monster/techniques/attack2.png';
import echoRoarIcon from '../../../assets/monster/techniques/attackBig.png';
import ribcageShatterIcon from '../../../assets/monster/techniques/attackBig2.png';
import { jadeSpore } from '../../items/material/jadeSpore';

const boneEcho: Buff = {
  name: 'Bone Echo',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const boneDrum: Technique = {
  name: 'Bone Drum',
  icon: boneDrumIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: boneEcho,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const knuckleSmash: Technique = {
  name: 'Knuckle Smash',
  icon: knuckleSmashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: boneEcho,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const echoRoar: Technique = {
  name: 'Echo Roar',
  icon: echoRoarIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.4,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: boneEcho,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const ribcageShatter: Technique = {
  name: 'Ribcage Shatter',
  icon: ribcageShatterIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

// Visuals: Chime-Rib Carrion-Ape, a long-armed great ape, hollow jade-bone ribs visible through tattered fur, knuckles tipped in shattered bone, deep-set burning eyes, jade ape, bone ape, lattice gorilla
export const chimeRibCarrionApe: EnemyEntity = {
  name: 'Chime-Rib Carrion-Ape',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'drum',
      techniques: [
        boneDrum,
        boneDrum,
        knuckleSmash,
        boneDrum,
        boneDrum,
        knuckleSmash,
        boneDrum,
        boneDrum,
      ],
    },
    {
      name: 'echo',
      techniques: [
        knuckleSmash,
        echoRoar,
        knuckleSmash,
        echoRoar,
        knuckleSmash,
        echoRoar,
        knuckleSmash,
        echoRoar,
      ],
    },
    {
      name: 'shatter',
      techniques: [
        echoRoar,
        ribcageShatter,
        echoRoar,
        ribcageShatter,
        echoRoar,
        ribcageShatter,
        echoRoar,
        ribcageShatter,
      ],
    },
  ], // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'drum',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'shatter',
      condition: `${flag(boneEcho.name)} >= 20`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'echo',
      condition: `${flag(boneEcho.name)} >= 10`,
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlLoud',
  drops: [
    {
      item: vividBone,
      amount: 1,
      chance: 0.5,
    },
    {
      item: vividFur,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSpore,
      amount: 1,
      chance: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
