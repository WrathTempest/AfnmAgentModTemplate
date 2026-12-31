import { cosmicDroplet } from '../../data/items/material/cosmicDroplet';
import { etheriteEssence } from '../../data/items/material/etheriteEssence';
import { firmamentSeed } from '../../data/items/material/firmamentSeed';
import { heartwoodPulp } from '../../data/items/material/heartwoodPulp';
import { pureDragonJade } from '../../data/items/material/jade';
import { primordialVoidSeed } from '../../data/items/material/primordialVoidSeed';
import { spiritCoreMap } from '../../data/items/material/spiritCore';
import { Realm } from '../../types';
import { getNumericReward } from '../../util/getNumericReward';

export const INITIAL_GRID_SIZE = 5;

// Color palette for different energy types (soil conditions)
export const energyColors: Record<string, { primary: string; glow: string; particles: string }> = {
  Vita: { primary: '#4ADE80', glow: '#22C55E', particles: '#86EFAC' }, // Jade green
};

// Particle colors
export const particleColors = [
  '#4ADE80',
  '#22C55E',
  '#86EFAC',
  '#FFD700',
  '#FFA500',
  '#8B6F47',
  '#D4AF37',
  '#10B981',
  '#F59E0B',
];

// Grid configuration
export const GRID_GAP = 8;

// Herb Garden upgrade requirements
export interface HerbGardenUpgradeRequirement {
  materials: Array<{ name: string; stacks: number }>;
  spiritStones: number;
  realm: Realm; // The realm tier this upgrade represents
}

export const herbGardenUpgradeLevels: HerbGardenUpgradeRequirement[] = [
  // Level 3 upgrade (Qi Condensation tier)
  {
    realm: 'qiCondensation',
    materials: [
      {
        name: etheriteEssence.name,
        stacks: 5,
      },
      {
        name: pureDragonJade.name,
        stacks: 5,
      },
      {
        name: spiritCoreMap.qiCondensation.name,
        stacks: 5,
      },
    ],
    spiritStones: getNumericReward(20000, 'qiCondensation', 'Late'),
  },
  // Level 5 upgrade (Pillar Creation tier)
  {
    realm: 'pillarCreation',
    materials: [
      {
        name: primordialVoidSeed.name,
        stacks: 5,
      },
      {
        name: cosmicDroplet.name,
        stacks: 5,
      },
      {
        name: spiritCoreMap.pillarCreation.name,
        stacks: 5,
      },
    ],
    spiritStones: getNumericReward(40000, 'pillarCreation', 'Late'),
  },
  {
    realm: 'lifeFlourishing',
    materials: [
      {
        name: firmamentSeed.name,
        stacks: 5,
      },
      {
        name: heartwoodPulp.name,
        stacks: 5,
      },
      {
        name: spiritCoreMap.lifeFlourishing.name,
        stacks: 5,
      },
    ],
    spiritStones: getNumericReward(60000, 'lifeFlourishing', 'Late'),
  },
];

// Helper function to get upgrade requirements for a specific level
export const getUpgradeRequirements = (
  currentLevel: number,
): HerbGardenUpgradeRequirement | undefined => {
  // Level 0 is the initial state, so upgrade to level 1 is at index 0
  return herbGardenUpgradeLevels[currentLevel];
};
