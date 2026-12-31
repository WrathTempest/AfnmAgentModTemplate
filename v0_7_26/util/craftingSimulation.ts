import {
  CraftingRecipeStats,
  CraftingTechnique,
  CraftingTechniqueMastery,
} from '../types/craftingTechnique';
import { CraftingEntity } from '../types/entity';
import { CraftingState, ProgressState } from '../types/craftingState';
import { doExecuteTechnique } from '../store/slices/crafting/craftingActions';
import { processTurn } from '../store/slices/crafting/turnHandling';

/**
 * Deep clone helper function
 */
const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (Array.isArray(obj)) return obj.map((item) => deepClone(item)) as unknown as T;

  const cloned = {} as T;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
};

/** Keep chance-based mastery procs out of the deterministic action preview. */
const omitChanceBasedMastery = (technique: CraftingTechnique): CraftingTechnique => {
  if (!technique.mastery) {
    return technique;
  }

  const masteryWithoutChanceProcs: CraftingTechniqueMastery[] = [];
  for (const mastery of technique.mastery) {
    if (mastery.condition?.kind === 'chance') {
      continue;
    }

    if (mastery.kind !== 'effect') {
      masteryWithoutChanceProcs.push(mastery);
      continue;
    }

    const effects = mastery.effects.filter((effect) => effect.condition?.kind !== 'chance');
    if (effects.length > 0) {
      masteryWithoutChanceProcs.push({ ...mastery, effects });
    }
  }

  technique.mastery = masteryWithoutChanceProcs;

  return technique;
};

/**
 * Simulates the execution of a crafting technique to preview its effects
 * Uses the actual crafting logic instead of a simplified copy
 */
export const simulateTechniqueExecution = (
  technique: CraftingTechnique,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
) => {
  // Prior log entries and graph snapshots are output only. Copy just the
  // working state for the single turn whose resource totals will be displayed.
  const simulatedState = deepClone({
    ...state,
    player: entity,
    progressState: { ...progress, stepSnapshots: [] },
    recipeStats: recipe,
    craftingLog: [],
    eventStateSnapshot: undefined,
  });
  const { player: simulatedEntity, progressState: simulatedProgress, recipeStats: simulatedRecipe } =
    simulatedState;
  simulatedEntity.stats.critchance = -1000000000;

  const simulatedTechnique = omitChanceBasedMastery(deepClone(technique));

  // Store the initial values
  const initialCompletion = simulatedProgress.completion;
  const initialPerfection = simulatedProgress.perfection;
  const initialStability = simulatedProgress.stability;
  const initialPool = simulatedEntity.stats.pool;

  try {
    // Execute the technique using the actual crafting logic
    const buffsToProcess = new Set(simulatedEntity.buffs.map((e) => e.name));
    const actionResolution = doExecuteTechnique(
      simulatedTechnique,
      simulatedEntity,
      simulatedRecipe,
      simulatedProgress,
      simulatedState,
    );
    simulatedTechnique.currentCooldown++;
    processTurn(
      simulatedEntity,
      simulatedProgress,
      simulatedState,
      simulatedRecipe,
      simulatedTechnique,
      buffsToProcess,
      actionResolution,
    );

    // Return the changes
    return {
      completion: simulatedProgress.completion,
      perfection: simulatedProgress.perfection,
      stability: simulatedProgress.stability,
      pool: simulatedEntity.stats.pool,
      // Also return the deltas for display purposes
      completionDelta: simulatedProgress.completion - initialCompletion,
      perfectionDelta: simulatedProgress.perfection - initialPerfection,
      stabilityDelta: simulatedProgress.stability - initialStability,
      poolDelta: simulatedEntity.stats.pool - initialPool,
    };
  } catch (error) {
    // If simulation fails, return current values (no change)
    console.error('Technique simulation failed:', error);
    return {
      completion: initialCompletion,
      perfection: initialPerfection,
      stability: initialStability,
      pool: initialPool,
      completionDelta: 0,
      perfectionDelta: 0,
      stabilityDelta: 0,
      poolDelta: 0,
    };
  }
};

/**
 * Previews the execution of a crafting technique by running it on a deep copy of the
 * provided crafting state. The original state is never modified and no Redux actions are
 * dispatched — the resulting CraftingState is returned directly.
 *
 * Unlike simulateTechniqueExecution, crits are NOT suppressed, so the result reflects
 * the same probabilities as a real execution.
 */
export const previewCraftingTechnique = (
  technique: CraftingTechnique,
  state: CraftingState,
): CraftingState => {
  if (!state.player || !state.recipeStats || !state.progressState) {
    return state;
  }

  const simulatedEntity = deepClone(state.player);
  const simulatedProgress = deepClone(state.progressState);
  const simulatedRecipe = deepClone(state.recipeStats);

  const simulatedState: CraftingState = {
    ...deepClone(state),
    player: simulatedEntity,
    progressState: simulatedProgress,
    recipeStats: simulatedRecipe,
  };

  const simulatedTechnique = deepClone(technique);

  try {
    const buffsToProcess = new Set(simulatedEntity.buffs.map((buff) => buff.name));
    const actionResolution = doExecuteTechnique(
      simulatedTechnique,
      simulatedEntity,
      simulatedRecipe,
      simulatedProgress,
      simulatedState,
    );
    simulatedTechnique.currentCooldown++;
    processTurn(
      simulatedEntity,
      simulatedProgress,
      simulatedState,
      simulatedRecipe,
      simulatedTechnique,
      buffsToProcess,
      actionResolution,
    );
  } catch (error) {
    console.error('Technique preview failed:', error);
  }

  return simulatedState;
};
