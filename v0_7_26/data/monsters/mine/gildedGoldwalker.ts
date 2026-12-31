import { fistVfx } from '../../vfx/techniques/fist';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/yinyingGoldwalker.png';
import defensiveImage from '../../../assets/monster/yinyingGoldwalker-defensive.png';
import offensiveImage from '../../../assets/monster/yinyingGoldwalker-offensive.png';
import hitImage from '../../../assets/monster/yinyingGoldwalker-hit.png';

import petrificationIcon from '../../../assets/monster/techniques/buffBig.png';
import crushIcon from '../../../assets/monster/techniques/attack4.png';
import cascadeIcon from '../../../assets/monster/techniques/attackBig3.png';
import shatterIcon from '../../../assets/monster/techniques/attack5.png';
import gold from '../../../assets/monster/techniques/gold.png';

import { lifeFragment } from '../../items/treasure/lifeFragment';
import { vividClaw } from '../../items/material/claw';
import { shadowCrystalVI } from '../../items/technique/crystal';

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

const gildedCrush: Technique = {
  name: 'Gilded Crush',
  icon: crushIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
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

const gildedCascade: Technique = {
  name: 'Gilded Cascade',
  icon: cascadeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

const shatterGilding: Technique = {
  name: 'Shatter Gilding',
  icon: shatterIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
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

// Visuals: Gilded Goldwalker, a hulking humanoid construct of fused beast and ore, hide crusted with veins of molten gold, cracked stone limbs, blank gleaming eyes, golden goldwalker, gilded golem, gold-veined beast
export const gildedGoldwalker: EnemyEntity = {
  name: 'Gilded Goldwalker',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.4,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'gild',
      techniques: [
        goldenPetrification,
        gildedCrush,
        gildedCrush,
        goldenPetrification,
        gildedCrush,
        gildedCrush,
        goldenPetrification,
        gildedCascade,
      ],
    },
    {
      name: 'shatter',
      techniques: [
        goldenPetrification,
        gildedCrush,
        gildedCrush,
        gildedCrush,
        goldenPetrification,
        gildedCrush,
        gildedCascade,
        shatterGilding,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'gild' },
    { kind: 'single', stance: 'shatter' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'shatter',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: shadowCrystalVI,
      amount: 1,
      chance: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: vividClaw, amount: 1, chance: 0.5 },
  ],
};
