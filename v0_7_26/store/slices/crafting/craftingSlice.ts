import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { CraftingTechnique } from '../../../types/craftingTechnique';
import { CraftingEntity } from '../../../types/entity';
import { CraftingPillItem, CraftingReagentItem, RecipeItem } from '../../../types/item';
import { evaluateScaling } from '../../../util/evaluateScaling';
import { deriveRecipeDifficulty } from '../../../util/deriveRecipeDifficulty';
import { getCraftingVariables } from '../../../util/craftingUtils';
import {
  doExecuteTechnique,
  doConsumePill,
  executeCraftingStartBuffEffects,
} from './craftingActions';
import { createBuff } from './craftingEffects';
import { getNextCondition, processTurn } from './turnHandling';
import { craftingActionsCounter } from '../../../data/crafting/craftingActionsCounter';
import { harmonyConfigs } from '../../../harmony';
import {
  CraftingResult,
  CraftingState,
  CraftingTrainingMode,
  ProgressState,
} from '../../../types/craftingState';
import { GameEventState } from '../../../types/reduxState';
import { CraftingRecipeStats } from '../../../types/craftingTechnique';
import { modHooksRegistry } from '../../../mod/modHooks';
import { applyRecipeIngredientsHook } from '../../../util/deriveRecipeDifficulty';

const craftingSlice = createSlice({
  name: 'crafting',
  initialState: {} as CraftingState,
  reducers: {
    clearCrafting: (state) => {
      state.player = undefined;
      state.progressState = undefined;
      state.recipe = undefined;
      state.recipeStats = undefined;
      state.craftResult = undefined;
      state.craftingLog = []; // Clear the crafting log
      state.trainingMode = undefined;
      state.eventStateSnapshot = undefined;
      state.baseDays = undefined;
      state.inCraftingRoom = undefined;
    },
    initCrafting: (
      state,
      payload: PayloadAction<{
        player: CraftingEntity;
        recipe: RecipeItem;
        gameFlags: Record<string, number>;
        trainingMode?: CraftingTrainingMode;
        recipeStatsOverride?: Partial<CraftingRecipeStats>;
        /**
         * Recipe day cost before the completion-based speedup is applied.
         * Captured at Begin Craft so CraftCompleteDialog can apply the
         * speedup based on what the player achieved in this craft when
         * they return (issue #8867). Omit for training-mode crafts which
         * never advance the in-game calendar.
         */
        baseDays?: number;
        inCraftingRoom?: boolean;
      }>,
    ) => {
      state.player = payload.payload.player;
      state.player.techniques = state.player.techniques.map((e) => ({ ...e, currentCooldown: 0 }));
      state.player.stats.pool = state.player.stats.maxpool;
      state.player.stats.toxicity = 0;

      state.recipe = payload.payload.recipe;
      state.trainingMode = payload.payload.trainingMode;

      // Apply onModifyRecipeIngredients hook to allow mods to modify recipe ingredients
      state.recipe = applyRecipeIngredientsHook(state.recipe, payload.payload.gameFlags);

      // Derive base recipe stats then apply any overrides (for tier scaling)
      const baseStats = deriveRecipeDifficulty(state.recipe, payload.payload.gameFlags);
      state.recipeStats = payload.payload.recipeStatsOverride
        ? { ...baseStats, ...payload.payload.recipeStatsOverride }
        : baseStats;

      // Apply onBeforeCraft mod hooks
      const beforeCraftHooks = modHooksRegistry.getHooks().onBeforeCraft;
      if (beforeCraftHooks.length > 0) {
        for (const interceptor of beforeCraftHooks) {
          const result = interceptor(
            state.player!,
            state.recipe!,
            state.recipeStats!,
            payload.payload.gameFlags,
          );
          if (result) {
            if (result.player) {
              state.player = result.player;
            }
            if (result.recipe) {
              state.recipe = result.recipe;
            }
            if (result.recipeStats) {
              state.recipeStats = result.recipeStats;
            }
          }
        }
      }

      // A selected harmony (or recipe-pinned harmony) is part of the craft
      // choice, so a hook replacing the full stats object must not silently
      // turn it back into the derived default (Formless).
      const selectedHarmony =
        state.recipe.harmonyTypeOverride ?? payload.payload.recipeStatsOverride?.harmonyType;
      if (selectedHarmony !== undefined) {
        state.recipeStats!.harmonyType = selectedHarmony;
      }

      // Sublime crafts scale completion + perfection by the chosen harmony's
      // complexity multiplier, normalising relative difficulty across harmonies
      // (Formless Way being the hardest).
      if (state.recipe.isSublimeCraft) {
        const complexity = harmonyConfigs[state.recipeStats.harmonyType].complexityMultiplier;
        state.recipeStats.completion = Math.round(state.recipeStats.completion * complexity);
        state.recipeStats.perfection = Math.round(state.recipeStats.perfection * complexity);
      }

      let harmony = 25;
      if (state.recipe.isSublimeCraft) {
        harmony = harmonyConfigs[state.recipeStats.harmonyType].startingHarmony ?? 0;
      } else if (state.recipe!.realm === 'bodyForging') {
        harmony = 50;
      }

      state.progressState = {
        completion: 0,
        perfection: 0,
        harmony,
        stability: state.recipeStats.stability,
        stabilityPenalty: 0,
        condition: 'neutral',
        nextConditions: [],
        effectTracking: {},
        actionTracking: {},
        pillTracking: {},
        step: 0,
      };
      state.consumedPills = 0;
      state.craftingLog = []; // Initialize the crafting log array
      state.craftResult = undefined; // Reset craft state

      let variables = getCraftingVariables(
        payload.payload.player,
        state.recipeStats!,
        state.progressState!,
      );
      payload.payload.player.equipment.forEach((e) => {
        if (e.buffs) {
          for (const buff of e.buffs) {
            createBuff(
              buff.buff,
              evaluateScaling(buff.buffStacks, variables, 1),
              payload.payload.player,
              payload.payload.player.animations,
              state,
            );
          }
        }
      });

      variables = getCraftingVariables(state.player, state.recipeStats!, state.progressState!);
      state.player.stats.pool = variables.maxpool;

      // Action counter is placed first so it renders at the leading edge of the
      // avatar buff row, letting the player watch it count down toward the
      // <name>Turbid Qi</name> soft cap without leaving the screen. The buff
      // ships with stacks: 100 (see craftingActionsCounter), so processTurn
      // can decrement it each action without reseeding here.
      state.player.buffs = [{ ...craftingActionsCounter }, ...state.player.buffs];

      // Seeded after the equipment buffs land so a flame that rewrites the
      // condition roll owns the opening window too, not just the rolls made
      // once the craft is already under way.
      while (state.progressState.nextConditions.length < 3) {
        state.progressState.nextConditions.push(
          getNextCondition(state.progressState, state.player),
        );
      }

      state.progressState!.harmonyTypeData = {
        recommendedTechniqueTypes: [],
      };

      executeCraftingStartBuffEffects(state.player, state.recipeStats!, state.progressState!, state);

      // Capture the pre-speedup day cost so the day advance at craft
      // completion (issue #8867) can apply the speedup based on what the
      // player actually achieved in this craft, not their previous best.
      state.baseDays = payload.payload.baseDays;
      state.inCraftingRoom = payload.payload.inCraftingRoom;

      if (state.recipe?.isSublimeCraft) {
        const harmonyType = state.recipeStats!.harmonyType;
        const harmonyConfig = harmonyConfigs[harmonyType];
        harmonyConfig.initEffect(state.progressState!.harmonyTypeData, state.player);
      }
    },
    executeTechnique: (state, payload: PayloadAction<CraftingTechnique>) => {
      state.craftingLog = state.craftingLog ?? []; // Ensure craftingLog is initialized

      state.player = { ...state.player! };
      state.player.stats = { ...state.player.stats };
      state.player.messages = [...state.player.messages];
      state.player.buffs = state.player.buffs.map((e) => ({ ...e }));
      state.player.animations = [];

      const technique = { ...payload.payload };
      state.player.techniques = state.player.techniques.map((e) =>
        e.name === technique.name ? technique : e,
      );

      state.progressState = { ...state.progressState! };

      // Track the last action type for animations
      state.progressState.lastActionType = technique.type;

      const buffsToProcess = new Set(state.player.buffs.map((e) => e.name));
      const actionResolution = doExecuteTechnique(
        technique,
        state.player,
        state.recipeStats!,
        state.progressState,
        state,
      );
      technique.currentCooldown++;
      processTurn(
        state.player,
        state.progressState,
        state,
        state.recipeStats!,
        technique,
        buffsToProcess,
        actionResolution,
      );
    },
    consumedMessages: (state) => {
      state.player = { ...state.player!, messages: [] };
    },
    finishCrafting: (state) => {
      state.player = undefined;
      state.progressState = undefined;
      state.recipe = undefined;
      state.recipeStats = undefined;
      state.craftResult = undefined;
      state.craftingLog = []; // Clear the crafting log
      state.trainingMode = undefined;
      state.eventStateSnapshot = undefined;
      state.baseDays = undefined;
      state.inCraftingRoom = undefined;
    },
    setCraftResult: (state, action: PayloadAction<CraftingResult>) => {
      state.craftResult = action.payload;
    },
    consumePill: (state, payload: PayloadAction<CraftingPillItem | CraftingReagentItem>) => {
      state.player = { ...state.player! };
      state.player.stats = { ...state.player.stats };
      state.player.messages = [...state.player.messages];
      state.player.buffs = state.player.buffs.map((e) => ({ ...e }));
      state.player.animations = [];
      state.progressState = { ...state.progressState! };

      state.consumedPills++;

      doConsumePill(payload.payload, state.player, state.recipeStats!, state.progressState, state);
    },
    clearAnimations: (state) => {
      state.player = { ...state.player! };
      state.player.animations = [];
    },
    clearBuffAnimations: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player! };
      state.player.buffs = state.player.buffs.map((e) =>
        e.name === payload.payload ? { ...e, animations: [] } : e,
      );
      state.player.inactiveBuffs = state.player.inactiveBuffs?.map((e) =>
        e.name === payload.payload ? { ...e, animations: [] } : e,
      );
    },
    setCraftingEventSnapshot: (state, action: PayloadAction<GameEventState | undefined>) => {
      state.eventStateSnapshot = action.payload;
    },
    setCraftingProgress: (state, action: PayloadAction<Partial<ProgressState>>) => {
      if (state.progressState === undefined) {
        return;
      }
      state.progressState = { ...state.progressState, ...action.payload };
    },
  },
});

export const {
  clearCrafting,
  initCrafting,
  executeTechnique,
  consumedMessages,
  finishCrafting,
  consumePill,
  clearAnimations,
  clearBuffAnimations,
  setCraftResult,
  setCraftingEventSnapshot,
  setCraftingProgress,
} = craftingSlice.actions;

export default craftingSlice.reducer;
