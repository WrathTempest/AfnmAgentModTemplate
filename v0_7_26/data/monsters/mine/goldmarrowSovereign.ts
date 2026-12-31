import { fistVfx } from '../../vfx/techniques/fist';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/yinyingGoldwalker.png';
import defensiveImage from '../../../assets/monster/yinyingGoldwalker-defensive.png';
import offensiveImage from '../../../assets/monster/yinyingGoldwalker-offensive.png';
import hitImage from '../../../assets/monster/yinyingGoldwalker-hit.png';

import petrificationIcon from '../../../assets/monster/techniques/buffBig.png';
import rendIcon from '../../../assets/monster/techniques/attack4.png';
import cascadeIcon from '../../../assets/monster/techniques/attackBig3.png';
import frenzyIcon from '../../../assets/monster/techniques/buff7.png';
import frenziedIcon from '../../../assets/monster/techniques/attack5.png';
import burstIcon from '../../../assets/monster/techniques/attackBig4.png';
import gold from '../../../assets/monster/techniques/gold.png';

import { lifeFragment } from '../../items/treasure/lifeFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { shadowCrystalVI } from '../../items/technique/crystal';
import { vividBone } from '../../items/material/bone';
import { vividClaw } from '../../items/material/claw';

const goldenPetrificationBuff: Buff = {
  vfx: [fistVfx],
  name: 'Golden Petrification',
  icon: petrificationIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 8,
      stat: undefined,
      scaling: 'stacks',
    },
    weakness: {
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
    position: 'overlay',
    image: gold,
    baseOpacity: 0.1,
    stacksOpacity: 0.075,
  },
};

const creatorlessFrenzy: Buff = {
  name: 'Creatorless Frenzy',
  icon: frenzyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.04,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const gildedRend: Technique = {
  name: 'Gilded Rend',
  icon: rendIcon,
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

const goldenPetrification: Technique = {
  name: 'Golden Petrification',
  icon: petrificationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: goldenPetrificationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const auricCascade: Technique = {
  name: 'Auric Cascade',
  icon: cascadeIcon,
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

const frenziedStrike: Technique = {
  name: 'Frenzied Strike',
  icon: frenziedIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: creatorlessFrenzy.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: creatorlessFrenzy,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const goldburst: Technique = {
  name: 'Goldburst',
  icon: burstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: 'target.' + goldenPetrificationBuff.name,
      },
    },
    {
      kind: 'consumeTarget',
      buff: goldenPetrificationBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'target.' + goldenPetrificationBuff.name,
      },
    },
  ],
};

// Visuals: Goldmarrow Sovereign, a towering crowned humanoid colossus of gilded bone and ore, marrow seams running molten gold, cracked golden crown, blank radiant eyes, gold king golem, gilded sovereign beast, golden marrow titan
export const goldmarrowSovereign: EnemyEntity = {
  name: 'Goldmarrow Sovereign',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  spawnRoar: 'GrowlMinotaur',
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...creatorlessFrenzy, stacks: 1 }],
  },
  stances: [
    {
      name: 'gild',
      techniques: [
        goldenPetrification,
        gildedRend,
        frenziedStrike,
        gildedRend,
        goldenPetrification,
        gildedRend,
        frenziedStrike,
        gildedRend,
      ],
    },
    {
      name: 'rampage',
      techniques: [
        frenziedStrike,
        gildedRend,
        frenziedStrike,
        auricCascade,
        gildedRend,
        frenziedStrike,
        gildedRend,
        auricCascade,
      ],
    },
    {
      name: 'shatter',
      techniques: [
        goldenPetrification,
        gildedRend,
        goldenPetrification,
        gildedRend,
        frenziedStrike,
        gildedRend,
        auricCascade,
        goldburst,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'gild' },
    { kind: 'single', stance: 'rampage' },
    { kind: 'single', stance: 'shatter' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'rampage',
      repeatable: true,
    },
  ],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: shadowCrystalVI, amount: 1, chance: 1 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
  ],
};
