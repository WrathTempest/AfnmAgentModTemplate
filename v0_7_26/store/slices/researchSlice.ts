import { addMetric } from '../../util/playerMetrics';
import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import { researchDaysForName, researchSpeedMultiplier } from '../../data/research/researchConfig';
import { RecipeHarmonyType } from '../../types/crafting';
import { ResearchQueueEntry, ResearchState } from '../../types/reduxState';
import type { RootState } from '../index';
import { addItem, addRecipe, removeItem } from './inventorySlice';

const initialState: ResearchState = {
  queue: [],
  glyphs: [],
};

const researchSlice = createSlice({
  name: 'research',
  initialState,
  reducers: {
    updateResearch: (state, payload: PayloadAction<ResearchState>) => {
      state.queue = payload.payload.queue ?? [];
      state.glyphs = payload.payload.glyphs ?? [];
    },
    /** Load a material into the vault at `index`, or at the end when it is
     *  omitted. The caller removes the stack. */
    queueResearchMaterial: (
      state,
      payload: PayloadAction<{ material: string; recipes: string[]; index?: number }>,
    ) => {
      const { material, recipes, index } = payload.payload;
      if (recipes.length === 0 || state.queue.some((e) => e.material === material)) {
        return;
      }
      const entry = {
        material,
        remaining: recipes,
        discovered: [],
        progress: 0,
        materialReturned: false,
      };
      const at = index === undefined ? state.queue.length : Math.max(0, Math.min(index, state.queue.length));
      state.queue.splice(at, 0, entry);
    },
    /** Pull a material back out of the vault. The caller returns the stack. */
    dequeueResearchMaterial: (state, payload: PayloadAction<string>) => {
      state.queue = state.queue.filter((e) => e.material !== payload.payload);
    },
    /** Move a queued material to a new position, sliding the rest along. */
    reorderResearchQueue: (
      state,
      payload: PayloadAction<{ material: string; toIndex: number }>,
    ) => {
      const { material, toIndex } = payload.payload;
      const fromIndex = state.queue.findIndex((e) => e.material === material);
      if (fromIndex < 0 || toIndex < 0 || toIndex >= state.queue.length || fromIndex === toIndex) {
        return;
      }
      const [entry] = state.queue.splice(fromIndex, 1);
      state.queue.splice(toIndex, 0, entry);
    },
    setResearchQueue: (state, payload: PayloadAction<ResearchQueueEntry[]>) => {
      state.queue = payload.payload;
    },
    /** Unveil everything waiting. Entries with nothing left to research leave
     *  the queue at this point; the rest keep their place and keep running. */
    clearPendingDiscoveries: (state) => {
      state.queue = state.queue
        .map((entry) => (entry.discovered?.length ? { ...entry, discovered: [] } : entry))
        .filter((entry) => entry.remaining.length > 0);
    },
    inscribeResearchGlyph: (state, payload: PayloadAction<RecipeHarmonyType>) => {
      if (state.glyphs.includes(payload.payload)) {
        return;
      }
      state.glyphs = [...state.glyphs, payload.payload];
    },
  },
});

const { clearPendingDiscoveries: clearPendingDiscoveriesState } = researchSlice.actions;

export const {
  updateResearch,
  queueResearchMaterial,
  dequeueResearchMaterial,
  reorderResearchQueue,
  setResearchQueue,
  inscribeResearchGlyph,
} = researchSlice.actions;

/** Add every uncovered recipe to the player's recipe list and return finished
 * materials, then clear the discoveries that have been unveiled. */
export const clearPendingDiscoveries = (): ThunkAction<
  void,
  RootState,
  unknown,
  Action<string>
> => {
  return (dispatch, getState) => {
    const entries = getState().research.queue;
    for (const entry of entries) {
      const discovered = entry.discovered ?? [];
      for (const recipe of discovered) {
        const previousCount = getState().inventory.recipes.length;
        dispatch(addRecipe(recipe));
        if (getState().inventory.recipes.length > previousCount) addMetric('recipesUnveiled/' + entry.material);
      }
      const materialReturned = entry.materialReturned ?? entry.remaining.length === 0;
      if (entry.remaining.length === 0 && discovered.length > 0 && !materialReturned) {
        dispatch(addItem({ name: entry.material, stacks: 1 }));
      }
    }
    dispatch(clearPendingDiscoveriesState());
  };
};

/** Insert a material into the vault, holding its stack until the entry leaves.
 *  `index` places it mid-queue; omitting it adds to the end. */
export const startResearch = (
  material: string,
  recipes: string[],
  index?: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    if (recipes.length === 0) {
      return;
    }
    const research = getState().research;
    if (research.queue.some((e) => e.material === material)) {
      return;
    }
    dispatch(removeItem({ name: material, stacks: 1 }));
    dispatch(queueResearchMaterial({ material, recipes, index }));
  };
};

/** Pull a material out of the vault, returning the held stack to the player. */
export const cancelResearch = (
  material: string,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const entry = getState().research.queue.find((e) => e.material === material);
    if (!entry || entry.remaining.length === 0 || (entry.discovered?.length ?? 0) > 0) {
      return;
    }
    // Discoveries must be unveiled before the held material can be withdrawn.
    dispatch(dequeueResearchMaterial(material));
    dispatch(addItem({ name: material, stacks: 1 }));
  };
};

/**
 * Advance the queue. Only the frontmost entry with recipes left accrues
 * progress, and a day of the calendar buys `researchSpeedMultiplier` days of
 * it, so inscribed glyphs compound. Recipes and the material are held on the
 * entry until the player unveils its discoveries.
 */
export const advanceResearchDays = (
  days: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const research = getState().research;
    if (days <= 0 || research.queue.length === 0) {
      return;
    }

    let budget = days * researchSpeedMultiplier(research.glyphs.length);
    // `discovered` defaults here as well as on read: a queue entry saved before
    // the field existed restores without it.
    const queue = research.queue.map((e) => ({
      ...e,
      remaining: [...e.remaining],
      discovered: [...(e.discovered ?? [])],
      // Finished entries from saves written before material returns were gated
      // have already handed the material back; unfinished entries have not.
      materialReturned: e.materialReturned ?? e.remaining.length === 0,
    }));

    while (budget > 0) {
      const entry = queue.find((e) => e.remaining.length > 0);
      if (!entry) break;

      const head = entry.remaining[0];
      const cost = researchDaysForName(head) - entry.progress;
      if (budget < cost) {
        entry.progress += budget;
        budget = 0;
        break;
      }

      budget -= cost;
      entry.progress = 0;
      entry.remaining.shift();
      entry.discovered.push(head);
    }

    dispatch(setResearchQueue(queue));
  };
};

export default researchSlice.reducer;
