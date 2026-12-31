import { EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/ChenGuo.png';
import offensiveImage from '../../../assets/monster/ChenGuo-offensive.png';
import hitImage from '../../../assets/monster/ChenGuo-hit.png';
import buildingTensionIcon from '../../../assets/monster/techniques/buff1.png';
import tensionIcon from '../../../assets/monster/techniques/buff2.png';
import ramIcon from '../../../assets/monster/techniques/attack1.png';
import hindKickIcon from '../../../assets/monster/techniques/attack2.png';
import cheapShotIcon from '../../../assets/monster/techniques/buff3.png';
import stiffenWoolIcon from '../../../assets/monster/techniques/block1.png';

const buildingTension: Technique = {
  name: 'Building Tension',
  icon: buildingTensionIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Tension',
        icon: tensionIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
          },
          protection: {
            value: 5,
            stat: undefined,
          },
        },
        maxStacks: 15,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const ram: Technique = {
  name: 'Ram',
  icon: ramIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const hindKick: Technique = {
  name: 'Hind Kick',
  icon: hindKickIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Cheap Shot',
        icon: cheapShotIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 10,
            stat: undefined,
          },
          barrierMitigation: {
            value: -10,
            stat: undefined,
          },
        },
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const stiffenWool: Technique = {
  name: 'Stiffen Wool',
  icon: stiffenWoolIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

export const chenGuo: EnemyEntity = {
  name: 'Chen Guo',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a SHEEP
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'veryhard++',
  battleLength: 'medium',
  stances: [
    {
      name: 'buffSelf',
      techniques: [buildingTension, stiffenWool, ram, buildingTension, ram, stiffenWool, ram],
    },
    {
      name: 'buffTarget',
      techniques: [buildingTension, stiffenWool, hindKick, stiffenWool, ram, stiffenWool, ram],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'buffSelf',
    },
    {
      kind: 'single',
      stance: 'buffTarget',
    },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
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
      item: marbledFur,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledClaw,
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
