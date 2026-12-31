import { washedTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { createHeartland } from './heartland';
import { water } from './water';
import { oldGrowth } from '../woodland';
import { riverReflection } from '../reflection';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'heartland',
  mapColor: '#8eaf66',
  terrain: { plain: 'plain', forest: 'forest', ridge: 'ridge', lake: 'lake' },
  water,

  scenery: {
    settlements: {
      pool: '#469a89',
      veins: ['#45e2bf', '#175857', '#dbfff0', '#657736', '#acbd5a'],
      trim: '#ac4634',
      leaves: '#7e894f',
      herb: 'herbJade',
      pigments: ['#be9e70', '#f7a7ad', '#7bb9ab'],
      soil: [205, 168, 113, 0.85, 16],
    },
    summits: true,
    meadow: true,
    cliff: { tint: [1.02, 1, 0.97] },
    woodland: oldGrowth,
    reflection: riverReflection,
  },
} satisfies Surface;

export const heartlandLandscape = washedTerrain(surface, createHeartland, {
  stone: '#254948',
  wood: '#385d36',
  bank: '#407269',
  sun: '#ffe8a8',
});
