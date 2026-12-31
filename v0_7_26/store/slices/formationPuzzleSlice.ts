import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import uuid from 'v4-uuid';
import {
  FormationPuzzleActiveState,
  FormationPuzzlePlacementState,
  FormationPuzzleState,
  GameEventState,
} from '../../types/reduxState';
import { FormationPuzzlePlacement, SavedFormationLayout } from '../../types/formation';
import { reorderById } from '../../util/reorderById';

const initialState: FormationPuzzleState = {
  active: undefined,
  placements: [],
  eventStateSnapshot: undefined,
};

// Plain mutation used by event step handlers (operates on Immer-draft state).
export const initFormationPuzzle = (
  state: FormationPuzzleState,
  args: {
    active: FormationPuzzleActiveState;
    prePlaced: FormationPuzzlePlacement[];
    eventStateSnapshot?: GameEventState;
  },
) => {
  state.active = { ...args.active, attemptId: uuid() };
  state.placements = args.prePlaced.map((p) => ({
    nodeId: p.nodeId,
    x: p.x,
    y: p.y,
    rotation: p.rotation,
    locked: p.locked,
  }));
  state.eventStateSnapshot = args.eventStateSnapshot;
};

// Saved layouts and their selection persist across puzzle sessions.
export const clearFormationPuzzle = (state: FormationPuzzleState): void => {
  state.active = undefined;
  state.placements = [];
  state.eventStateSnapshot = undefined;
};

const formationPuzzleSlice = createSlice({
  name: 'formationPuzzle',
  initialState,
  reducers: {
    updateFormationPuzzleState: (state, action: PayloadAction<FormationPuzzleState>) => {
      state.active = action.payload.active;
      state.placements = action.payload.placements;
      state.eventStateSnapshot = action.payload.eventStateSnapshot;
    },
    replaceFormationLayoutsForPuzzle: (
      state,
      action: PayloadAction<{ flagPrefix: string; layouts: SavedFormationLayout[] }>,
    ) => {
      if (!state.savedLayouts) state.savedLayouts = {};
      state.savedLayouts[action.payload.flagPrefix] = action.payload.layouts;
    },
    placeFormationNode: (state, action: PayloadAction<FormationPuzzlePlacementState>) => {
      const existingIdx = state.placements.findIndex(
        (p) => p.x === action.payload.x && p.y === action.payload.y,
      );
      if (existingIdx >= 0 && state.placements[existingIdx].locked) return;
      if (existingIdx >= 0) state.placements.splice(existingIdx, 1);
      state.placements.push(action.payload);
    },
    rotateFormationNode: (state, action: PayloadAction<{ x: number; y: number }>) => {
      const placement = state.placements.find(
        (p) => p.x === action.payload.x && p.y === action.payload.y,
      );
      if (!placement || placement.locked) return;
      placement.rotation = (placement.rotation + 1) % 4;
    },
    removeFormationNode: (state, action: PayloadAction<{ x: number; y: number }>) => {
      state.placements = state.placements.filter(
        (p) => !(p.x === action.payload.x && p.y === action.payload.y && !p.locked),
      );
    },
    cleanupFormationPuzzle: clearFormationPuzzle,

    // ── Saved layouts (persistent, scoped by flagPrefix) ─────────────────────
    /** Add a brand new saved layout and make it the active one for its puzzle. */
    addNewFormationLayout: (state, action: PayloadAction<SavedFormationLayout>) => {
      const layout = action.payload;
      if (!layout.id) layout.id = uuid();
      const { flagPrefix } = layout;
      if (!state.savedLayouts) state.savedLayouts = {};
      if (!state.currentLayoutId) state.currentLayoutId = {};
      const list = state.savedLayouts[flagPrefix] ?? [];
      list.push(layout);
      state.savedLayouts[flagPrefix] = list;
      state.currentLayoutId[flagPrefix] = layout.id;
    },

    /** Upsert a saved layout (used when renaming) and mark it active. */
    updateCurrentFormationLayout: (state, action: PayloadAction<SavedFormationLayout>) => {
      const layout = action.payload;
      const { flagPrefix } = layout;
      if (!state.savedLayouts) state.savedLayouts = {};
      if (!state.currentLayoutId) state.currentLayoutId = {};
      const list = state.savedLayouts[flagPrefix] ?? [];
      const index = list.findIndex((l) => l.id === layout.id);
      if (index === -1) {
        list.push(layout);
      } else {
        list[index] = layout;
      }
      state.savedLayouts[flagPrefix] = list;
      state.currentLayoutId[flagPrefix] = layout.id;
    },

    /** Switch the active layout for a puzzle to the stored entry with the given id.
     *  Swapping also prunes every empty layout for this puzzle: the fresh layout made
     *  on load (and any others) that were never edited into are dropped, so blank
     *  layouts never pile up. Only empty layouts are removed; the target is kept even
     *  if empty, since we are switching to it. */
    changeFormationLayout: (
      state,
      action: PayloadAction<{ flagPrefix: string; id: string }>,
    ) => {
      const { flagPrefix, id } = action.payload;
      const list = state.savedLayouts?.[flagPrefix];
      if (!list?.some((l) => l.id === id)) return;
      if (state.savedLayouts) {
        state.savedLayouts[flagPrefix] = list.filter(
          (l) => l.id === id || l.placements.length > 0,
        );
      }
      if (!state.currentLayoutId) state.currentLayoutId = {};
      state.currentLayoutId[flagPrefix] = id;
    },

    /** Move a saved layout up or down within its puzzle's list. */
    reorderFormationLayout: (
      state,
      action: PayloadAction<{ flagPrefix: string; id: string; direction: 'up' | 'down' }>,
    ) => {
      const { flagPrefix, id, direction } = action.payload;
      const reordered = reorderById(state.savedLayouts?.[flagPrefix], id, direction);
      if (reordered && state.savedLayouts) state.savedLayouts[flagPrefix] = reordered;
    },

    deleteFormationLayout: (
      state,
      action: PayloadAction<{ flagPrefix: string; id: string }>,
    ) => {
      const { flagPrefix, id } = action.payload;
      const list = state.savedLayouts?.[flagPrefix];
      if (state.savedLayouts && list) {
        state.savedLayouts[flagPrefix] = list.filter((l) => l.id !== id);
      }
      if (state.currentLayoutId?.[flagPrefix] === id) {
        delete state.currentLayoutId[flagPrefix];
      }
    },
  },
});

export const {
  updateFormationPuzzleState,
  replaceFormationLayoutsForPuzzle,
  placeFormationNode,
  rotateFormationNode,
  removeFormationNode,
  cleanupFormationPuzzle,
  addNewFormationLayout,
  updateCurrentFormationLayout,
  changeFormationLayout,
  reorderFormationLayout,
  deleteFormationLayout,
} = formationPuzzleSlice.actions;

export default formationPuzzleSlice.reducer;
