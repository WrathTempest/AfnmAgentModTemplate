import { EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/LiJiao.png';
import offensiveImage from '../../../assets/monster/LiJiao-offensive.png';
import hitImage from '../../../assets/monster/LiJiao-hit.png';
import prancingStompIcon from '../../../assets/monster/techniques/attackBig.png';
import naturesBlessingIcon from '../../../assets/monster/techniques/buffBig.png';
import naturesFuryIcon from '../../../assets/monster/techniques/buff1.png';
import naturesFuryBuffIcon from '../../../assets/monster/techniques/buff2.png';
import antlerChargeIcon from '../../../assets/monster/techniques/attack1.png';
import { spiritCoreMap } from '../../items/material/spiritCore';

const prancingStomp: Technique = {
  name: 'Prancing Stomp',
  icon: prancingStompIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.2,
        stat: 'power',
      },
    },
  ],
};

const naturesBlessing: Technique = {
  name: "Nature's Blessing",
  icon: naturesBlessingIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

const naturesFury: Technique = {
  name: "Nature's Fury",
  icon: naturesFuryIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: "Nature's Fury",
        icon: naturesFuryBuffIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 2,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antlerCharge: Technique = {
  name: 'Antler Charge',
  icon: antlerChargeIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
  ],
};

export const liJiao: EnemyEntity = {
  name: 'Li Jiao',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a GAZELLE
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'damage',
      techniques: [
        prancingStomp,
        naturesFury,
        prancingStomp,
        antlerCharge,
        antlerCharge,
        prancingStomp,
        prancingStomp,
      ],
    },
    {
      name: 'healDebuff',
      techniques: [
        antlerCharge,
        naturesBlessing,
        naturesFury,
        naturesFury,
        naturesBlessing,
        antlerCharge,
        naturesBlessing,
      ],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'healDebuff'],
    },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.2,
    },
  ],
};
