import { neutralCondition } from '../../data/crafting/conditions';
import { ProgressState } from '../../types/craftingState';
import { CraftingRecipeStats } from '../../types';
import { CombatEntity, CraftingEntity } from '../../types/entity';
import {
  CombatStatsMap,
  CraftingStatsMap,
  combatStatistics,
  craftingStatistics,
} from '../../types/stat';

// Create default stats maps with all values set to 0
const defaultCombatStats: CombatStatsMap = Object.fromEntries(
  combatStatistics.map((stat) => [stat, 0]),
) as CombatStatsMap;

const defaultCraftingStats: CraftingStatsMap = Object.fromEntries(
  craftingStatistics.map((stat) => [stat, 0]),
) as CraftingStatsMap;

export const defaultCombatEntity: CombatEntity = {
  entityType: 'Player',
  image: '',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  stats: defaultCombatStats,
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],

  buffs: [],
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
};

export const defaultCraftingEntity: CraftingEntity = {
  realm: 'qiCondensation',
  image: '',
  stats: defaultCraftingStats,
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
};

export const defaultRecipeStats: CraftingRecipeStats = {
  completion: 10,
  perfection: 10,
  stability: 10,
  conditionType: neutralCondition,
  harmonyType: 'forge',
};

export const defaultProgressState: ProgressState = {
  completion: 0,
  perfection: 0,
  stability: 10,
  harmony: 0,
  condition: 'neutral',
  nextConditions: ['neutral'],
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
  stabilityPenalty: 0,
};
