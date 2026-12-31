import { EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Fenglai.png';
import offensiveImage from '../../../assets/monster/Fenglai-offensive.png';
import hitImage from '../../../assets/monster/Fenglai-hit.png';
import agitatedPawingIcon from '../../../assets/monster/techniques/buff1.png';
import agitationIcon from '../../../assets/monster/techniques/buff2.png';
import slamIcon from '../../../assets/monster/techniques/attack1.png';
import hornPierceIcon from '../../../assets/monster/techniques/attack2.png';
import openWoundIcon from '../../../assets/monster/techniques/buff3.png';

const agitatedPawing: Technique = {
  name: 'Agitated Pawing',
  icon: agitatedPawingIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Agitation',
        icon: agitationIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.1,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        maxStacks: 5,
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

const slam: Technique = {
  name: 'Slam',
  icon: slamIcon,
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

const hornPierce: Technique = {
  name: 'Horn Pierce',
  icon: hornPierceIcon,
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
      buff: {
        name: 'Open Wound',
        icon: openWoundIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 10,
            stat: undefined,
          },
          weakness: {
            value: 5,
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
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const fenglai: EnemyEntity = {
  name: 'Fenglai',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a GOAT
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'agitation',
      techniques: [agitatedPawing, slam, slam, agitatedPawing, slam, slam, hornPierce],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'agitation',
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
