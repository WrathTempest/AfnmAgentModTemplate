import { lifeFragment } from '../../items/treasure/lifeFragment';
﻿import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { hardScale, marbledScale } from '../../items/material/scale';
import { marbledHide, thickHide } from '../../items/material/hide';
import { abyssalScale, abyssalHide } from '../../items/treasure/abyssalDrops';

import pressureCrushIcon from '../../../assets/monster/techniques/attackBig3.png';
import abyssalBarrierIcon from '../../../assets/monster/techniques/block2.png';
import voidStrikeIcon from '../../../assets/monster/techniques/attack7.png';
import pressureAdaptIcon from '../../../assets/monster/techniques/buff5.png';

import image from '../../../assets/monster/chasmLeviathan.png';
import defensiveImage from '../../../assets/monster/chasmLeviathan-defensive.png';
import offensiveImage from '../../../assets/monster/chasmLeviathan-offensive.png';
import hitImage from '../../../assets/monster/chasmLeviathan-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const pressureCrush: Technique = {
  name: 'Pressure Crush',
  icon: pressureCrushIcon,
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

const abyssalBarrier: Technique = {
  name: 'Abyssal Barrier',
  icon: abyssalBarrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

const voidStrike: Technique = {
  name: 'Void Strike',
  icon: voidStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.8,
        stat: 'power',
      },
    },
  ],
};

const pressureAdapt: Technique = {
  name: 'Pressure Adapt',
  icon: pressureAdaptIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Pressure Adaptation',
        icon: pressureAdaptIcon,
        canStack: true,
        stats: {
          protection: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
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

export const chasmLeviathan: EnemyEntity = {
  name: 'Chasm Leviathan',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.8,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'offensiveStance',
      techniques: [pressureCrush, voidStrike, pressureCrush, voidStrike, pressureCrush, voidStrike],
    },
    {
      name: 'defensiveStance',
      techniques: [
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'offensiveStance',
    },
    {
      kind: 'single',
      stance: 'defensiveStance',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 0.6,
      amount: 2,
    },
    {
      item: thickHide,
      chance: 0.6,
      amount: 2,
    },
  ],
};

export const chasmLeviathanV: EnemyEntity = {
  name: 'Chasm Leviathan',
  image,
  imageScale: 1.8,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'offensiveStance',
      techniques: [
        pressureCrush,
        voidStrike,
        pressureCrush,
        voidStrike,
        pressureCrush,
        voidStrike,
        pressureCrush,
      ],
    },
    {
      name: 'defensiveStance',
      techniques: [
        abyssalBarrier,
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'offensiveStance',
    },
    {
      kind: 'single',
      stance: 'defensiveStance',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: marbledScale,
      chance: 0.6,
      amount: 2,
    },
    {
      item: marbledHide,
      chance: 0.6,
      amount: 2,
    },
  ],
};

export const chasmLeviathanVI: EnemyEntity = {
  name: 'Chasm Leviathan',
  image,
  imageScale: 1.8,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'offensiveStance',
      techniques: [
        pressureCrush,
        voidStrike,
        pressureCrush,
        voidStrike,
        pressureCrush,
        voidStrike,
        pressureCrush,
        voidStrike,
      ],
    },
    {
      name: 'defensiveStance',
      techniques: [
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
        abyssalBarrier,
        pressureAdapt,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'offensiveStance' },
    { kind: 'single', stance: 'defensiveStance' },
  ],
  rotationOverrides: [],
  drops: [
    { item: abyssalScale, chance: 0.6, amount: 2 },
    { item: abyssalHide, chance: 0.6, amount: 2 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
