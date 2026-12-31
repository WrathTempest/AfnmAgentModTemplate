import { neutralCondition } from '../../../data/crafting/conditions';
import { CraftingRecipeStats, ProgressState } from '../../../types';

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
  stabilityPenalty: 0,
  harmony: 0,
  condition: 'neutral',
  nextConditions: ['neutral', 'neutral', 'neutral'],
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
};

let messageCounter = 0;
export const messageDuration = 1000;

export const getNextMessageIndex = () => messageCounter++;
