import { shadowVfx } from '../../vfx/techniques/shadow';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import image from '../../../assets/monster/linghuangWeaver.png';
import defensiveImage from '../../../assets/monster/linghuangWeaver-defensive.png';
import offensiveImage from '../../../assets/monster/linghuangWeaver-offensive.png';
import hitImage from '../../../assets/monster/linghuangWeaver-hit.png';
import buff1Icon from '../../../assets/monster/techniques/buff1.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import attack1Icon from '../../../assets/monster/techniques/attack1.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { flag } from '../../../util/flag';

import lightThreadIcon from '../../../assets/monster/techniques/lightThread.png';
import shadowThreadIcon from '../../../assets/monster/techniques/shadowThread.png';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { dualisticThreadCore } from '../../items/material/dualisticThreadCore';

// Light and Shadow Threads - The primary resources
const lightThread: Buff = {
  name: 'Light Thread',
  icon: lightThreadIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.6,
        stat: 'power',
      },
    },
  },
  stacks: 1,
  combatImage: {
    image: lightThreadIcon,
    position: 'scatter',
  },
};

const shadowThread: Buff = {
  vfx: [shadowVfx],
  name: 'Shadow Thread',
  icon: shadowThreadIcon,
  canStack: true,
  type: 'none',
  stats: {
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  combatImage: {
    image: shadowThreadIcon,
    position: 'scatter',
  },
};

// Clones
const wovenAttacker: Buff = {
  name: 'Woven Attacker',
  icon: image,
  canStack: false,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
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

const wovenProtector: Buff = {
  name: 'Woven Protector',
  icon: image,
  canStack: false,
  type: 'none',
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.5,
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

const wovenHealer: Buff = {
  name: 'Woven Healer',
  icon: image,
  canStack: false,
  type: 'none',
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'heal',
      amount: {
        value: 1,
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

// Techniques
const weaveLight: Technique = {
  name: 'Weave Light',
  icon: buff1Icon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: lightThread,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const weaveShadow: Technique = {
  name: 'Weave Shadow',
  icon: buff2Icon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowThread,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const weaveAttacker: Technique = {
  name: 'Weave Attacker',
  icon: buff3Icon,
  type: 'none',
  costs: [
    {
      buff: lightThread,
      amount: 3,
    },
    {
      buff: shadowThread,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: wovenAttacker,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const weaveProtector: Technique = {
  name: 'Weave Protector',
  icon: buff3Icon,
  type: 'none',
  costs: [
    {
      buff: lightThread,
      amount: 3,
    },
    {
      buff: shadowThread,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: wovenProtector,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const weaveHealer: Technique = {
  name: 'Weave Healer',
  icon: buff3Icon,
  type: 'none',
  costs: [
    {
      buff: lightThread,
      amount: 3,
    },
    {
      buff: shadowThread,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: wovenHealer,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const spunStrike: Technique = {
  name: 'Spun Strike',
  icon: attack1Icon,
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

export const linghuangWeaver: EnemyEntity = {
  name: 'Linghuang Weaver',
  image,
  imageScale: 1.5,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'weaveLight',
      techniques: [
        spunStrike,
        weaveLight,
        spunStrike,
        weaveLight,
        spunStrike,
        weaveLight,
        spunStrike,
      ],
    },
    {
      name: 'weaveShadow',
      techniques: [
        spunStrike,
        weaveShadow,
        spunStrike,
        weaveShadow,
        spunStrike,
        weaveShadow,
        spunStrike,
      ],
    },
    {
      name: 'weaveAttacker',
      techniques: [
        weaveAttacker,
        spunStrike,
        weaveLight,
        spunStrike,
        weaveShadow,
        spunStrike,
        spunStrike,
      ],
    },
    {
      name: 'weaveProtector',
      techniques: [
        weaveProtector,
        spunStrike,
        weaveLight,
        spunStrike,
        weaveShadow,
        spunStrike,
        spunStrike,
      ],
    },
    {
      name: 'weaveHealer',
      techniques: [
        weaveHealer,
        spunStrike,
        weaveLight,
        spunStrike,
        weaveShadow,
        spunStrike,
        spunStrike,
      ],
    },
  ],
  puppetStances: {
    lifeFlourishing: [
      {
        name: 'weaveLight',
        techniques: [
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          spunStrike,
        ],
      },
      {
        name: 'weaveShadow',
        techniques: [
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          spunStrike,
        ],
      },
      {
        name: 'weaveAttacker',
        techniques: [
          weaveAttacker,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
        ],
      },
      {
        name: 'weaveProtector',
        techniques: [
          weaveProtector,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
        ],
      },
      {
        name: 'weaveHealer',
        techniques: [
          weaveHealer,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'weaveLight',
        techniques: [
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
        ],
      },
      {
        name: 'weaveShadow',
        techniques: [
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
        ],
      },
      {
        name: 'weaveAttacker',
        techniques: [
          weaveAttacker,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
          spunStrike,
        ],
      },
      {
        name: 'weaveProtector',
        techniques: [
          weaveProtector,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          spunStrike,
        ],
      },
      {
        name: 'weaveHealer',
        techniques: [
          weaveHealer,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
          spunStrike,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'weaveLight',
        techniques: [
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          spunStrike,
        ],
      },
      {
        name: 'weaveShadow',
        techniques: [
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          spunStrike,
        ],
      },
      {
        name: 'weaveAttacker',
        techniques: [
          weaveAttacker,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
        ],
      },
      {
        name: 'weaveProtector',
        techniques: [
          weaveProtector,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
        ],
      },
      {
        name: 'weaveHealer',
        techniques: [
          weaveHealer,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'weaveLight',
        techniques: [
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveLight,
          spunStrike,
        ],
      },
      {
        name: 'weaveShadow',
        techniques: [
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
        ],
      },
      {
        name: 'weaveAttacker',
        techniques: [
          weaveAttacker,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          weaveAttacker,
          spunStrike,
        ],
      },
      {
        name: 'weaveProtector',
        techniques: [
          weaveProtector,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          weaveProtector,
          spunStrike,
        ],
      },
      {
        name: 'weaveHealer',
        techniques: [
          weaveHealer,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          spunStrike,
          weaveLight,
          spunStrike,
          weaveShadow,
          weaveHealer,
          spunStrike,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'weaveLight',
    },
    {
      kind: 'single',
      stance: 'weaveShadow',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(lightThread.name)} >= 3 && ${flag(shadowThread.name)} >= 3`,
      stance: 'weaveProtector',
    },
    {
      kind: 'single',
      condition: `${flag(lightThread.name)} >= 3 && ${flag(shadowThread.name)} >= 3`,
      stance: 'weaveHealer',
    },
    {
      kind: 'single',
      condition: `${flag(lightThread.name)} >= 3 && ${flag(shadowThread.name)} >= 3`,
      stance: 'weaveAttacker',
    },
  ],
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: dualisticThreadCore,
      chance: 1,
      amount: 1,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 3,
    },
  ],
};

export const linghuangWeaverEmperor: EnemyEntity = {
  ...linghuangWeaver,
  name: linghuangWeaver.name + ' Emperor',
  imageScale: 1.8,
  statMultipliers: {
    power: 2,
    hp: 2,
  },
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: dualisticThreadCore,
      chance: 1,
      amount: 2,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 5,
    },
  ],
};
