import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividFur } from '../../items/material/fur';
import image from '../../../assets/monster/MireveilDoe.png';
import offensiveImage from '../../../assets/monster/MireveilDoe-offensive.png';
import hitImage from '../../../assets/monster/MireveilDoe-hit.png';
import antlerLungeIcon from '../../../assets/monster/techniques/attack1.png';
import lightStepIcon from '../../../assets/monster/techniques/block1.png';
import bloomSapBindIcon from '../../../assets/monster/techniques/buff1.png';
import veilDanceIcon from '../../../assets/monster/techniques/buff2.png';
import { jadeSpore } from '../../items/material/jadeSpore';

const antlerLunge: Technique = {
  name: 'Antler Lunge',
  icon: antlerLungeIcon,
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

const lightStep: Technique = {
  name: 'Light Step',
  icon: lightStepIcon,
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
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'power',
      },
    },
  ],
};

const bloomSapBind: Technique = {
  name: 'Bloom-Sap Bind',
  icon: bloomSapBindIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const veilDance: Technique = {
  name: 'Veil Dance',
  icon: veilDanceIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

// Visuals: Mireveil Doe, a slim long-legged doe, pale silver-green hide, slender forked antlers, large dark eyes, mist-touched silver-bloom flanks, jade deer, mirage deer, bloom doe
export const mireveilDoe: EnemyEntity = {
  name: 'Mireveil Doe',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'graze',
      techniques: [
        antlerLunge,
        lightStep,
        antlerLunge,
        antlerLunge,
        lightStep,
        antlerLunge,
        lightStep,
        antlerLunge,
      ],
    },
    {
      name: 'veil',
      techniques: [
        veilDance,
        bloomSapBind,
        veilDance,
        bloomSapBind,
        lightStep,
        bloomSapBind,
        veilDance,
        bloomSapBind,
      ],
    },
  ], // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'graze',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'veil',
      condition: 'hp/maxhp < 0.4',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: vividFur,
      amount: 1,
      chance: 0.5,
    },
    {
      item: vividBone,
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
