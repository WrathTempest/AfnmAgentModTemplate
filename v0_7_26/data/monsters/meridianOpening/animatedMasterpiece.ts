import { weaponVfx } from '../../vfx/techniques/weapon';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { heartFiber } from '../../items/treasure/heartFiber';

import unravelIcon from '../../../assets/monster/techniques/buff9.png';
import needleIcon from '../../../assets/monster/techniques/needle.png';
import barrageIcon from '../../../assets/monster/techniques/attack7.png';
import patchIcon from '../../../assets/monster/techniques/buff2.png';
import tornadoIcon from '../../../assets/monster/techniques/attackBig3.png';
import enchantedNeedleIcon from '../../../assets/monster/techniques/buff10.png';
import fabricRealmIcon from '../../../assets/monster/techniques/buffBig.png';

import image from '../../../assets/monster/animatedMasterpiece.png';
import defensiveImage from '../../../assets/monster/animatedMasterpiece-defensive.png';
import offensiveImage from '../../../assets/monster/animatedMasterpiece-offensive.png';
import hitImage from '../../../assets/monster/animatedMasterpiece-hit.png';

const looseThreads: Buff = {
  name: 'Loose Threads',
  icon: unravelIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.08,
      stat: 'power',
      scaling: 'stacks',
    },
    vulnerability: {
      value: 6,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const enchantedNeedles: Buff = {
  vfx: [weaponVfx],
  name: 'Enchanted Needles',
  icon: enchantedNeedleIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: needleIcon,
    position: 'scatter',
  },
};

const fabricRealm: Buff = {
  name: 'Fabric Realm',
  icon: fabricRealmIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
    },
    protection: {
      value: 80,
      stat: undefined,
    },
  },
  stacks: 1,
};

const needleBarrage: Technique = {
  name: 'Needle Barrage',
  icon: barrageIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: looseThreads.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: enchantedNeedles,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
  ],
};

const unravelingStrike: Technique = {
  name: 'Unraveling Strike',
  icon: unravelIcon,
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
      buff: looseThreads,
      amount: {
        value: 2,
        stat: undefined,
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

const threadPatch: Technique = {
  name: 'Thread Patch',
  icon: patchIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: looseThreads.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: looseThreads,
      amount: {
        value: 1,
        stat: undefined,
        scaling: looseThreads.name,
      },
    },
  ],
};

const fabricTornado: Technique = {
  name: 'Fabric Tornado',
  icon: tornadoIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: looseThreads.name,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: looseThreads,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const needlestorm: Technique = {
  name: 'Needlestorm',
  icon: enchantedNeedleIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 5,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: enchantedNeedles,
      amount: {
        value: 1,
        stat: undefined,
        scaling: enchantedNeedles.name,
      },
    },
  ],
};

const weaveFabricRealm: Technique = {
  name: 'Weave Fabric Realm',
  icon: fabricRealmIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: fabricRealm,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

export const animatedMasterpiece: EnemyEntity = {
  name: 'Animated Masterpiece',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'unravel',
      techniques: [
        unravelingStrike,
        needleBarrage,
        unravelingStrike,
        fabricTornado,
        needleBarrage,
        unravelingStrike,
      ],
    },
    {
      name: 'needle',
      techniques: [
        needleBarrage,
        needlestorm,
        needleBarrage,
        fabricTornado,
        needleBarrage,
        needlestorm,
      ],
    },
    {
      name: 'mend',
      techniques: [
        threadPatch,
        needleBarrage,
        fabricTornado,
        threadPatch,
        needleBarrage,
        weaveFabricRealm,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'needle',
    },
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'mend',
    },
  ],
  rotationOverrides: [
    {
      condition: 'hp < (maxhp * 0.5)',
      kind: 'single',
      stance: 'mend',
    },
  ],
  drops: [
    {
      item: heartFiber,
      chance: 1,
      amount: 200,
    },
  ],
};

export const feralMasterpiece: EnemyEntity = {
  name: 'Feral Masterpiece',
  image,
  imageScale: 1.2,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'unravel',
      techniques: [
        unravelingStrike,
        needleBarrage,
        unravelingStrike,
        fabricTornado,
        needleBarrage,
        unravelingStrike,
        needleBarrage,
      ],
    },
    {
      name: 'needle',
      techniques: [
        needleBarrage,
        needlestorm,
        needleBarrage,
        fabricTornado,
        fabricTornado,
        needleBarrage,
        needlestorm,
      ],
    },
    {
      name: 'mend',
      techniques: [
        threadPatch,
        needleBarrage,
        threadPatch,
        fabricTornado,
        threadPatch,
        needleBarrage,
        weaveFabricRealm,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'needle',
    },
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'mend',
    },
  ],
  rotationOverrides: [
    {
      condition: 'hp < (maxhp * 0.5)',
      kind: 'single',
      stance: 'mend',
    },
  ],
  drops: [
    {
      item: heartFiber,
      chance: 1,
      amount: 400,
    },
  ],
};
