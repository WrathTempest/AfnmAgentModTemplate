import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/theUnfinished.png';
import defensiveImage from '../../../assets/monster/theUnfinished-defensive.png';
import offensiveImage from '../../../assets/monster/theUnfinished-offensive.png';
import hitImage from '../../../assets/monster/theUnfinished-hit.png';

import threadIcon from '../../../assets/monster/techniques/lightThread.png';
import anchorIcon from '../../../assets/monster/techniques/block2.png';
import cascadeIcon from '../../../assets/monster/techniques/attackBig3.png';
import graspIcon from '../../../assets/monster/techniques/attackBig.png';
import limbIcon from '../../../assets/monster/techniques/buff3.png';
import frayIcon from '../../../assets/monster/techniques/buff9.png';
import soulmassIcon from '../../../assets/monster/techniques/soulmass.png';

import { awakenedHeartFiber } from '../../items/treasure/awakenedHeartFiber';

const livingThread: Buff = {
  name: 'Living Thread',
  icon: threadIcon,
  canStack: true,
  maxStacks: 20,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const soulAnchor: Buff = {
  name: 'Soul Anchor',
  icon: anchorIcon,
  canStack: true,
  stats: {
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
      },
    },
  },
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
};

const wovenLimb: Buff = {
  name: 'Woven Limb',
  icon: limbIcon,
  canStack: false,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
  stacks: 0,
  combatImage: {
    image,
    position: 'companion',
  },
};

const fraying: Buff = {
  name: 'Fraying',
  icon: frayIcon,
  canStack: true,
  maxStacks: 5,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const silverNeedle: Technique = {
  name: 'Silver Needle',
  icon: threadIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: livingThread,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const threadLattice: Technique = {
  name: 'Thread Lattice',
  icon: anchorIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: soulAnchor,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const animateLimb: Technique = {
  name: 'Animate Limb',
  icon: limbIcon,
  type: 'none',
  costs: [
    {
      buff: livingThread,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: wovenLimb,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const unravel: Technique = {
  name: 'Unravel',
  icon: frayIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: livingThread.name,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: fraying,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const desperateGrasp: Technique = {
  name: 'Desperate Grasp',
  icon: graspIcon,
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
      kind: 'buffTarget',
      buff: fraying,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: livingThread,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const soulStitch: Technique = {
  name: 'Soul Stitch',
  icon: soulmassIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.0,
        stat: 'power',
        scaling: soulAnchor.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: livingThread,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const fabricCascade: Technique = {
  name: 'Fabric Cascade',
  icon: cascadeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
      },
      hits: {
        value: 4,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: livingThread,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const finalPattern: Technique = {
  name: 'Final Pattern',
  icon: graspIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: livingThread.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: livingThread,
      amount: {
        value: 1,
        stat: undefined,
        scaling: livingThread.name,
      },
    },
  ],
};

export const theUnfinished: EnemyEntity = {
  name: 'The Unfinished',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  shardMult: 0,
  stances: [
    {
      name: 'weave',
      techniques: [
        silverNeedle,
        threadLattice,
        silverNeedle,
        fabricCascade,
        threadLattice,
        silverNeedle,
        silverNeedle,
        silverNeedle,
      ],
    },
    {
      name: 'animate',
      techniques: [
        animateLimb,
        silverNeedle,
        threadLattice,
        fabricCascade,
        silverNeedle,
        unravel,
        silverNeedle,
        silverNeedle,
      ],
    },
    {
      name: 'assault',
      techniques: [
        unravel,
        fabricCascade,
        silverNeedle,
        unravel,
        threadLattice,
        fabricCascade,
        silverNeedle,
        finalPattern,
      ],
    },
    {
      name: 'mend',
      techniques: [
        soulStitch,
        threadLattice,
        silverNeedle,
        soulStitch,
        threadLattice,
        silverNeedle,
        fabricCascade,
        silverNeedle,
      ],
    },
    {
      name: 'desperate',
      techniques: [
        desperateGrasp,
        unravel,
        desperateGrasp,
        fabricCascade,
        desperateGrasp,
        unravel,
        desperateGrasp,
        finalPattern,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'weave',
        techniques: [
          silverNeedle,
          threadLattice,
          silverNeedle,
          fabricCascade,
          threadLattice,
          silverNeedle,
          silverNeedle,
          threadLattice,
          silverNeedle,
        ],
      },
      {
        name: 'animate',
        techniques: [
          animateLimb,
          silverNeedle,
          threadLattice,
          fabricCascade,
          silverNeedle,
          unravel,
          silverNeedle,
          animateLimb,
          silverNeedle,
        ],
      },
      {
        name: 'assault',
        techniques: [
          unravel,
          fabricCascade,
          silverNeedle,
          unravel,
          threadLattice,
          fabricCascade,
          silverNeedle,
          unravel,
          finalPattern,
        ],
      },
      {
        name: 'mend',
        techniques: [
          soulStitch,
          threadLattice,
          silverNeedle,
          soulStitch,
          threadLattice,
          silverNeedle,
          fabricCascade,
          soulStitch,
          silverNeedle,
        ],
      },
      {
        name: 'desperate',
        techniques: [
          desperateGrasp,
          unravel,
          desperateGrasp,
          fabricCascade,
          desperateGrasp,
          unravel,
          desperateGrasp,
          desperateGrasp,
          finalPattern,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'weave',
        techniques: [
          silverNeedle,
          threadLattice,
          silverNeedle,
          fabricCascade,
          threadLattice,
          silverNeedle,
          silverNeedle,
          threadLattice,
          fabricCascade,
          silverNeedle,
        ],
      },
      {
        name: 'animate',
        techniques: [
          animateLimb,
          silverNeedle,
          threadLattice,
          fabricCascade,
          silverNeedle,
          unravel,
          silverNeedle,
          animateLimb,
          threadLattice,
          silverNeedle,
        ],
      },
      {
        name: 'assault',
        techniques: [
          unravel,
          fabricCascade,
          silverNeedle,
          unravel,
          threadLattice,
          fabricCascade,
          silverNeedle,
          unravel,
          fabricCascade,
          finalPattern,
        ],
      },
      {
        name: 'mend',
        techniques: [
          soulStitch,
          threadLattice,
          silverNeedle,
          soulStitch,
          threadLattice,
          silverNeedle,
          fabricCascade,
          soulStitch,
          threadLattice,
          silverNeedle,
        ],
      },
      {
        name: 'desperate',
        techniques: [
          desperateGrasp,
          unravel,
          desperateGrasp,
          fabricCascade,
          desperateGrasp,
          unravel,
          desperateGrasp,
          desperateGrasp,
          unravel,
          finalPattern,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'weave',
        techniques: [
          silverNeedle,
          threadLattice,
          silverNeedle,
          fabricCascade,
          threadLattice,
          silverNeedle,
          silverNeedle,
          threadLattice,
          fabricCascade,
          silverNeedle,
          silverNeedle,
        ],
      },
      {
        name: 'animate',
        techniques: [
          animateLimb,
          silverNeedle,
          threadLattice,
          fabricCascade,
          silverNeedle,
          unravel,
          silverNeedle,
          animateLimb,
          threadLattice,
          unravel,
          silverNeedle,
        ],
      },
      {
        name: 'assault',
        techniques: [
          unravel,
          fabricCascade,
          silverNeedle,
          unravel,
          threadLattice,
          fabricCascade,
          silverNeedle,
          unravel,
          fabricCascade,
          threadLattice,
          finalPattern,
        ],
      },
      {
        name: 'mend',
        techniques: [
          soulStitch,
          threadLattice,
          silverNeedle,
          soulStitch,
          threadLattice,
          silverNeedle,
          fabricCascade,
          soulStitch,
          threadLattice,
          silverNeedle,
          silverNeedle,
        ],
      },
      {
        name: 'desperate',
        techniques: [
          desperateGrasp,
          unravel,
          desperateGrasp,
          fabricCascade,
          desperateGrasp,
          unravel,
          desperateGrasp,
          desperateGrasp,
          unravel,
          fabricCascade,
          finalPattern,
        ],
      },
    ],
  },
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'animate' },
    { kind: 'single', stance: 'assault' },
    { kind: 'single', stance: 'mend' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.25',
      stance: 'desperate',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(livingThread.name)} >= 8`,
      stance: 'assault',
    },
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.5',
      stance: 'mend',
      repeatable: true,
    },
  ],
  drops: [
    { item: awakenedHeartFiber, chance: 1, amount: 5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
