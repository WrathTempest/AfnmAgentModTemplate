import { pillarBoardEdited, pillarExpanded } from '../pillarBoardAction';
import { MERIDIAN_NEEDLE_COUNT } from '../../util/meridianOpening';
import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import {
  ActiveIncursion,
  BreakthroughBase,
  IncursionKind,
  LifeFlourishingState,
  ManifestationAspect,
  ManifestationEventRecord,
  ManifestationLogEntry,
  ManifestationQuest,
  ManifestationScene,
  ManifestationState,
  StoredFigment,
} from '../../types/breakthrough';
import type { ItemDesc } from '../../types/item';
import { firmamentLull } from '../../data/items/tokens/firmamentLull';
import { removeItem } from './inventorySlice';
import {
  ASPECT_MAX,
  MANIFESTATION_CONSUMPTION_CAP,
  MANIFESTATION_EVENT_CAP,
  MANIFESTATION_EVENT_LOCKOUT_MONTHS,
  MANIFESTATION_LOG_CAP,
  RANDOM_EVENT_COOLDOWN_MONTHS,
  CREATIVITY_GIFT_COOLDOWN_MONTHS,
} from '../../data/life/manifestationAspects';
import { Realm } from '../../types/realm';
import { BreakthroughSliceState } from '../../types/reduxState';
import { StoredStance, StoredStyle } from '../../types/entity';
import { generateLifeformName } from '../../util/generateName';
import { generateStanceName } from '../../util/generateTechniqueName';
import { lifeformMap } from '../../data/life/forms/forms';
import { worldAspectMap } from '../../data/life/worldAspects';
import { capProgressByGates, getBlockingGate } from '../../util/firmamentGates';
import {
  getLifeformRealmForFigment,
  getLifeformRealmProgressForFigment,
} from '../../util/lifeformRealm';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { createLifeformCombatEntity } from '../../util/createLifeformCombatEntity';
import { createLifeformBaseStats } from '../../util/createLifeformBaseStats';
import { figmentToPartyMember } from '../../util/figmentToPartyMember';
import { createPartyMemberEntity } from '../../util/createPartyMemberEntity';
import {
  applyLifeformStanceRotation,
  getAllLifeformTechniques,
} from '../../util/lifeformToPartyMember';
import { getEvolutionChain, getFigmentCombinedChain } from '../../util/getLifeformEvolutionChain';
import { getFlags } from '../../util/getFlags';
import { getGlobalModFlags } from '../../util/globalModFlags';
import { locationMap } from '../../data/locations/locations';
import { initCombat } from './combatSlice';
import { advanceDays } from './calendarSlice';
import { createFirmamentEnemies } from '../../data/monsters/firmament/createFirmamentEnemy';
import type { RootState } from '..';
import uuid from 'v4-uuid';
import { t } from '../../util/translation';
import type { ManifestationEventId } from '../../types/breakthrough';
import type { EntityImage } from '../../types/entityImage';
import { MANIFESTATION_EVENT_BIRTH } from './manifestation/manifestationFlags';
import { PhysicalStatistic } from '../../types';
import { meridianCleansingNeedle } from '../../data/items/breakthrough/meridianOpening';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';

/** Cost (in essences of the same name) to unlock each tier: 9, 18, 27, 36. */
export const ESSENCE_TIER_COSTS = [9, 18, 27, 36];

/** Default empty life flourishing state */
const createEmptyLifeFlourishingState = (): LifeFlourishingState => ({
  unlockedSpecies: [],
  storedFigments: [],
  evokedFigmentId: undefined,
  worldAspectId: undefined,
  firmamentProgress: 0,
  activeIncursions: [],
  essenceTiersUnlocked: {},
  pendingEssences: [],
  slottedAspectIds: [undefined, undefined, undefined],
  incursionChance: 0,
});

/** Find a figment by ID in the stored figments array */
const findFigmentById = (state: LifeFlourishingState, id: string): StoredFigment | undefined => {
  return state.storedFigments.find((f) => f.id === id);
};

/** Find the index of a figment by ID */
const findFigmentIndexById = (state: LifeFlourishingState, id: string): number => {
  return state.storedFigments.findIndex((f) => f.id === id);
};

/**
 * Recompute a figment's auto-generated name from its current species. A figment
 * with at least one species gets a sensible generated name (e.g. "Inkubi"); one
 * with no species clears back to undefined so the UI falls back to its
 * placeholder.
 */
const applyFigmentAutoName = (figment: StoredFigment): void => {
  if (figment.primarySpecies || figment.secondarySpecies) {
    figment.autoName = generateLifeformName(
      figment.primarySpecies ?? '',
      figment.secondarySpecies ?? '',
    );
  } else {
    figment.autoName = undefined;
  }
};

/**
 * Snapshot the figment's current stances into its `currentStyle` and mirror
 * that snapshot back into `storedStyles` so the prior style is not lost when
 * the player switches away from it (or adds a new style). Called before
 * `figment.stances` is overwritten by `changeFigmentStyle` / `addNewFigmentStyle`.
 *
 * The stances array is cloned defensively so that subsequent in-place
 * `modifyFigmentStance` writes to `figment.stances` do not silently mutate the
 * stored style entry.
 */
const syncCurrentStyleToStored = (figment: StoredFigment): void => {
  if (!figment.currentStyle) return;

  const snapshot: StoredStyle = {
    ...figment.currentStyle,
    stances: figment.stances.map((s) => ({ ...s })),
  };
  figment.currentStyle = snapshot;

  if (!figment.storedStyles) {
    figment.storedStyles = [];
  }
  const idx = figment.storedStyles.findIndex((s) => s.id === snapshot.id);
  if (idx >= 0) {
    figment.storedStyles[idx] = snapshot;
  } else {
    figment.storedStyles.push(snapshot);
  }
};

const initialState: BreakthroughSliceState = {
  previous: {},
};

const breakthroughSlice = createSlice({
  name: 'breakthrough',
  initialState,
  extraReducers: (builder) => {
    builder.addCase(pillarExpanded, (state, { payload }) => {
      const pillar = state.pillarCreation;
      if (pillar) pillar.expansionQiSpent = (pillar.expansionQiSpent ?? 0) + payload;
    });
    builder.addCase(pillarBoardEdited, (state, { payload }) => {
      state.pillarCreation = payload.pillar;
    });
  },
  reducers: {
    setPreviousBreakthrough: (
      state,
      payload: PayloadAction<{ realm: Realm; breakthrough: BreakthroughBase }>,
    ) => {
      state.previous = { ...state.previous };
      state.previous[payload.payload.realm] = { ...payload.payload.breakthrough };
    },

    updateBreakthrough: (state, payload: PayloadAction<BreakthroughSliceState>) => {
      state.migration = payload.payload.migration;
      state.previous = payload.payload.previous;
      state.mundane = payload.payload.mundane;
      state.bodyForging = payload.payload.bodyForging;
      state.meridianOpening = payload.payload.meridianOpening;
      state.greaterMeridianOpening = payload.payload.greaterMeridianOpening;
      state.qiCondensation = payload.payload.qiCondensation;
      state.coreFormation = payload.payload.coreFormation;
      state.pillarCreation = payload.payload.pillarCreation;
      state.lifeFlourishing = payload.payload.lifeFlourishing;
      state.bottleneck = payload.payload.bottleneck;
      state.selectedElixir = payload.payload.selectedElixir;
    },

    /**
     * Slot an elixir for one-shot qi restoration. The picker passes the chosen
     * `ItemDesc` here so the same selection survives navigation between the
     * technique mastery, crafting technique mastery, and pillar expansion
     * screens. Pass `undefined` to clear the slot.
     */
    setSelectedElixir: (state, payload: PayloadAction<ItemDesc | undefined>) => {
      state.selectedElixir = payload.payload;
    },

    forgeStat: (state, payload: PayloadAction<PhysicalStatistic>) => {
      if (!state.bodyForging) return;
      if (!state.bodyForging.forging?.forgedStats) return;
      if (state.bodyForging.forging?.forgedStats[payload.payload]) return;

      state.bodyForging = {
        ...state.bodyForging,
        forging: {
          count: (state.bodyForging.forging?.count ?? 0) + 1,
          forgedStats: { ...state.bodyForging.forging?.forgedStats, [payload.payload]: true },
        },
      };
    },

    shatterForge: (state) => {
      if (!state.bodyForging) return;
      state.bodyForging = {
        forging: {
          count: 0,
          forgedStats: {
            eyes: false,
            meridians: false,
            dantian: false,
            muscles: false,
            digestion: false,
            flesh: false,
          },
        },
      };
    },

    openMeridians: (state) => {
      if (
        !Array.from(
          { length: MERIDIAN_NEEDLE_COUNT },
          (_, i) => state.meridianOpening?.[i] === meridianCleansingNeedle.name,
        ).every(Boolean)
      )
        return;
      if (!state.greaterMeridianOpening) {
        state.greaterMeridianOpening = {
          open: false,
          count: 0,
          opened: {},
        };
      }

      state.greaterMeridianOpening.open = true;
    },

    undoMeridianOpening: (state) => {
      if (state.greaterMeridianOpening) state.greaterMeridianOpening.open = false;
    },

    setMeridianNeedle: (state, { payload }: PayloadAction<number>) => {
      if (
        !Number.isInteger(payload) ||
        payload < 0 ||
        payload >= MERIDIAN_NEEDLE_COUNT ||
        state.meridianOpening?.[payload]
      )
        return;
      state.meridianOpening ??= [];
      state.meridianOpening[payload] = meridianCleansingNeedle.name;
    },

    removeMeridianNeedle: (state, { payload }: PayloadAction<number>) => {
      if (
        state.greaterMeridianOpening?.open ||
        !Number.isInteger(payload) ||
        payload < 0 ||
        payload >= MERIDIAN_NEEDLE_COUNT
      )
        return;
      if (state.meridianOpening?.[payload] === meridianCleansingNeedle.name)
        state.meridianOpening[payload] = undefined;
    },

    setMeridianAwakening: (
      state,
      { payload }: PayloadAction<{ stat: PhysicalStatistic; pathName: string }>,
    ) => {
      const opening = state.greaterMeridianOpening;
      if (
        !opening?.open ||
        !state.bodyForging?.forging?.forgedStats[payload.stat] ||
        !Object.hasOwn(forgedStats[payload.stat].paths, payload.pathName)
      )
        return;
      opening.opened ??= {};
      opening.opened[payload.stat] = payload.pathName;
      opening.count = Object.keys(opening.opened).length;
    },

    /**
     * Shatter the core: wipe every compression and all conquered-altar progress
     * back to zero, returning the core to its raw, unformed state. The lifespan
     * cost is paid by the dispatcher on the player slice.
     */
    shatterCore: (state) => {
      if (!state.coreFormation) return;
      state.coreFormation = {
        ...state.coreFormation,
        compressions: 0,
        beatenAltars: [],
      };
    },

    // ==================== SPECIES UNLOCK ACTIONS ====================

    /** Unlock a species globally */
    unlockSpecies: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.unlockedSpecies.includes(payload.payload)) {
        state.lifeFlourishing.unlockedSpecies.push(payload.payload);
      }
    },

    /** Unlock multiple species at once */
    unlockMultipleSpecies: (state, payload: PayloadAction<string[]>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      payload.payload.forEach((species) => {
        if (!state.lifeFlourishing!.unlockedSpecies.includes(species)) {
          state.lifeFlourishing!.unlockedSpecies.push(species);
        }
      });
    },

    // ==================== FIGMENT MANAGEMENT ACTIONS ====================

    /** Create a new figment and evoke it when it is the player's first figment. */
    createNewFigment: (
      state,
      payload: PayloadAction<{ primary?: string; secondary?: string } | undefined>,
    ) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      // Handle migration from old save data
      if (!state.lifeFlourishing.storedFigments) {
        state.lifeFlourishing.storedFigments = [];
      }
      if (!state.lifeFlourishing.unlockedSpecies) {
        state.lifeFlourishing.unlockedSpecies = [];
      }

      const newFigment: StoredFigment = {
        id: uuid(),
        primarySpecies: payload.payload?.primary,
        secondarySpecies: payload.payload?.secondary,
        stances: [],
      };
      applyFigmentAutoName(newFigment);

      const isFirstFigment = state.lifeFlourishing.storedFigments.length === 0;
      state.lifeFlourishing.storedFigments.push(newFigment);
      if (isFirstFigment) {
        state.lifeFlourishing.evokedFigmentId = newFigment.id;
      }
    },

    /**
     * Add a figment imported from a file. The caller is responsible for
     * assigning a fresh id, validating that referenced species are unlocked,
     * and verifying that required essences and techniques are available.
     * The import confirmation dialog handles all of that before dispatch.
     * The newly imported figment becomes the evoked one.
     */
    addImportedFigment: (state, payload: PayloadAction<StoredFigment>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.storedFigments) {
        state.lifeFlourishing.storedFigments = [];
      }

      const imported = { ...payload.payload };
      // Always re-assign the id so collisions with existing figments are
      // impossible even if the caller forgot to strip it on export.
      imported.id = uuid();

      state.lifeFlourishing.storedFigments.push(imported);
      state.lifeFlourishing.evokedFigmentId = imported.id;
    },

    /** Update a figment's primary and/or secondary species */
    updateFigmentSpecies: (
      state,
      payload: PayloadAction<{ figmentId: string; primary?: string; secondary?: string }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const index = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (index === -1) return;

      const figment = state.lifeFlourishing.storedFigments[index];
      if (payload.payload.primary !== undefined) {
        figment.primarySpecies = payload.payload.primary;
      }
      if (payload.payload.secondary !== undefined) {
        figment.secondarySpecies = payload.payload.secondary;
      }

      // Auto-generate a name whenever at least one species is set.
      // generateLifeformName with one empty arg returns the populated
      // species name, so a one-species figment gets a sensible auto-name
      // (e.g. "Inkubi") instead of falling back to the species role.
      applyFigmentAutoName(figment);
    },

    /** Evoke a stored figment so it fights beside the player */
    evokeFigment: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing) return;

      const figment = findFigmentById(state.lifeFlourishing, payload.payload);
      if (figment) {
        state.lifeFlourishing.evokedFigmentId = payload.payload;
      }
    },

    /** Stop evoking the current figment */
    unevokeFigment: (state) => {
      if (!state.lifeFlourishing) return;
      state.lifeFlourishing.evokedFigmentId = undefined;
    },

    /** Rename a figment */
    renameFigment: (state, payload: PayloadAction<{ figmentId: string; name: string }>) => {
      if (!state.lifeFlourishing) return;

      const index = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (index === -1) return;

      state.lifeFlourishing.storedFigments[index].customName = payload.payload.name || undefined;
    },

    /** Set or clear a figment's uploaded combat image package */
    updateFigmentCustomImages: (
      state,
      payload: PayloadAction<{ figmentId: string; customImages: EntityImage | undefined }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const index = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (index === -1) return;

      state.lifeFlourishing.storedFigments[index].customImages = payload.payload.customImages;
    },

    /** Delete a stored figment */
    deleteStoredFigment: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing) return;

      const index = findFigmentIndexById(state.lifeFlourishing, payload.payload);
      if (index === -1) return;

      // If this was the evoked figment, unevoke it
      if (state.lifeFlourishing.evokedFigmentId === payload.payload) {
        state.lifeFlourishing.evokedFigmentId = undefined;
      }

      state.lifeFlourishing.storedFigments.splice(index, 1);
    },

    /** Move a stored figment from `fromIndex` to `toIndex` within the list.
     *  Fired repeatedly by drag-and-drop hover, so out-of-range and same-slot
     *  cases are simply no-ops rather than errors. */
    reorderStoredFigment: (
      state,
      payload: PayloadAction<{ fromIndex: number; toIndex: number }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const list = state.lifeFlourishing.storedFigments;
      const { fromIndex, toIndex } = payload.payload;
      if (
        fromIndex < 0 ||
        fromIndex >= list.length ||
        toIndex < 0 ||
        toIndex >= list.length ||
        fromIndex === toIndex
      ) {
        return;
      }

      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
    },

    // ==================== FIGMENT STANCE ACTIONS ====================

    /** Modify a stance for a specific figment */
    modifyFigmentStance: (
      state,
      payload: PayloadAction<{ figmentId: string; index: number; stance: StoredStance }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];

      // Ensure the array is long enough
      while (figment.stances.length <= payload.payload.index) {
        figment.stances.push({
          name: '',
          techniques: [],
          autoName: true,
        });
      }

      // Assign the stance
      figment.stances[payload.payload.index] = payload.payload.stance;

      // Generate autoname if needed
      const stance = figment.stances[payload.payload.index];
      if (stance.autoName) {
        stance.name = generateStanceName(stance);
      }

      // Mirror the new stance into the figment's currentStyle (and the matching
      // storedStyles entry) so a StyleManager export/import round-trip never
      // carries a stale copy of an edited rule. Without this, a rule edit on
      // figment.stances leaves currentStyle.stances holding the pre-edit stance,
      // and a subsequent re-import of the style would overwrite figment.stances
      // with that stale copy, making freshly added conditionals appear as
      // "no rule" after the round-trip.
      if (figment.currentStyle) {
        while (figment.currentStyle.stances.length <= payload.payload.index) {
          figment.currentStyle.stances.push({
            name: '',
            techniques: [],
            autoName: true,
          });
        }
        figment.currentStyle.stances[payload.payload.index] = payload.payload.stance;
        if (figment.storedStyles) {
          const sIdx = figment.storedStyles.findIndex((s) => s.id === figment.currentStyle!.id);
          if (sIdx !== -1) {
            // Defensive copy of the snapshot so a future in-place edit to
            // figment.currentStyle.stances does not silently mutate the
            // storedStyles entry.
            figment.storedStyles[sIdx] = {
              ...figment.storedStyles[sIdx],
              stances: figment.currentStyle.stances.map((s) => ({ ...s })),
            };
          }
        }
      }
    },

    /** Delete a stance from a specific figment */
    deleteFigmentStance: (state, payload: PayloadAction<{ figmentId: string; index: number }>) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      state.lifeFlourishing.storedFigments[fIndex].stances.splice(payload.payload.index, 1);
    },

    /** Update all stances for a specific figment (e.g., for reordering) */
    updateFigmentStances: (
      state,
      payload: PayloadAction<{ figmentId: string; stances: StoredStance[] }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];
      figment.stances = payload.payload.stances;

      // Sync currentStyle.stances so stance reordering is reflected in exports
      if (figment.currentStyle) {
        const updatedStyle = { ...figment.currentStyle, stances: payload.payload.stances };
        figment.currentStyle = updatedStyle;
        if (figment.storedStyles) {
          const sIdx = figment.storedStyles.findIndex((s) => s.id === updatedStyle.id);
          if (sIdx !== -1) {
            figment.storedStyles[sIdx] = updatedStyle;
          }
        }
      }
    },

    // ==================== FIGMENT STYLE ACTIONS ====================

    /** Change to a saved style for a specific figment */
    changeFigmentStyle: (state, payload: PayloadAction<{ figmentId: string; styleId: string }>) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];
      if (!figment.storedStyles) return;

      // Preserve any in-flight edits to the prior current style before we
      // overwrite figment.stances below.
      syncCurrentStyleToStored(figment);

      const style = figment.storedStyles.find((s) => s.id === payload.payload.styleId);
      if (style) {
        figment.currentStyle = style;
        // Defensive copy so future edits to figment.stances do not silently
        // mutate the stored style entry.
        figment.stances = style.stances.map((s) => ({ ...s }));
      }
    },

    /** Update the current style for a specific figment */
    updateFigmentCurrentStyle: (
      state,
      payload: PayloadAction<{ figmentId: string; style: StoredStyle }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];
      figment.currentStyle = payload.payload.style;

      // Update or add to stored styles
      if (!figment.storedStyles) {
        figment.storedStyles = [];
      }
      const existingIndex = figment.storedStyles.findIndex(
        (s) => s.id === payload.payload.style.id,
      );
      if (existingIndex >= 0) {
        figment.storedStyles[existingIndex] = payload.payload.style;
      } else {
        figment.storedStyles.push(payload.payload.style);
      }
    },

    /** Add a new style for a specific figment */
    addNewFigmentStyle: (
      state,
      payload: PayloadAction<{ figmentId: string; style: StoredStyle }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];
      if (!figment.storedStyles) {
        figment.storedStyles = [];
      }

      // Figments created in the editor can have stance edits before they have
      // a current style. Preserve those edits as the first auto-named style
      // before the newly created style replaces `figment.stances` below.
      if (!figment.currentStyle && figment.stances.length > 0) {
        figment.storedStyles.push({
          name: '',
          id: uuid(),
          autoName: true,
          stances: figment.stances.map((stance) => ({ ...stance })),
        });
      }

      // Preserve the prior current style (including any stances the player
      // had been editing) before we overwrite figment.stances with the new
      // style's stances, which are `[]` when StyleManager creates a fresh
      // style, wiping the player's work otherwise.
      syncCurrentStyleToStored(figment);

      figment.storedStyles.push(payload.payload.style);
      figment.currentStyle = payload.payload.style;
      // Defensive copy so future edits to figment.stances do not silently
      // mutate the new stored style entry.
      figment.stances = payload.payload.style.stances.map((s) => ({ ...s }));
    },

    /** Delete a stored style from a specific figment */
    deleteFigmentStoredStyle: (
      state,
      payload: PayloadAction<{ figmentId: string; styleId: string }>,
    ) => {
      if (!state.lifeFlourishing) return;

      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];
      if (!figment.storedStyles) return;

      figment.storedStyles = figment.storedStyles.filter((s) => s.id !== payload.payload.styleId);
    },

    // ==================== INNER WORLD ACTIONS ====================

    /** Choose the world aspect for the first time */
    setWorldAspect: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.worldAspectId = payload.payload;
    },

    /** Change the world aspect to a different value (cost is paid by the dispatcher) */
    changeWorldAspect: (state, payload: PayloadAction<{ aspectId: string }>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.worldAspectId = payload.payload.aspectId;
    },

    /** Increment firmament progress, clamped to 0..100 */
    incrementFirmamentProgress: (state, payload: PayloadAction<number>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      const current = state.lifeFlourishing.firmamentProgress ?? 0;
      const desired = Math.max(0, Math.min(100, current + payload.payload));
      state.lifeFlourishing.firmamentProgress = capProgressByGates(state.lifeFlourishing, desired);
    },

    /** Spawn a new firmament incursion */
    spawnIncursion: (
      state,
      payload: PayloadAction<{
        id: string;
        spawnedYear: number;
        spawnedMonth: number;
        kind: IncursionKind;
        effectiveProgress: number;
        upgradeAmount: number;
      }>,
    ) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.activeIncursions) {
        state.lifeFlourishing.activeIncursions = [];
      }
      state.lifeFlourishing.activeIncursions.push({
        id: payload.payload.id,
        spawnedYear: payload.payload.spawnedYear,
        spawnedMonth: payload.payload.spawnedMonth,
        kind: payload.payload.kind,
        effectiveProgress: payload.payload.effectiveProgress,
        upgradeAmount: payload.payload.upgradeAmount,
      });
    },

    /** Resolve an active incursion. On win, remove. On loss, leave it active. */
    resolveIncursion: (state, payload: PayloadAction<{ id: string; won: boolean }>) => {
      if (!state.lifeFlourishing?.activeIncursions) return;
      if (!payload.payload.won) return;
      state.lifeFlourishing.activeIncursions = state.lifeFlourishing.activeIncursions.filter(
        (incursion) => incursion.id !== payload.payload.id,
      );
    },

    /** Remove every active incursion (debug). */
    clearAllIncursions: (state) => {
      if (!state.lifeFlourishing?.activeIncursions) return;
      state.lifeFlourishing.activeIncursions = [];
    },

    /** Refresh the firmament-suppression timer to its full duration. */
    setFirmamentReductionMonths: (state, payload: PayloadAction<number>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.firmamentReductionMonths = Math.max(0, payload.payload);
    },

    /** Tick the firmament-suppression timer down by one month. */
    decrementFirmamentReductionMonths: (state) => {
      if (!state.lifeFlourishing) return;
      const cur = state.lifeFlourishing.firmamentReductionMonths ?? 0;
      if (cur <= 0) return;
      state.lifeFlourishing.firmamentReductionMonths = cur - 1;
    },

    /**
     * Persist whether the Firmament Lull auto-consume toggle is armed. The
     * World tab dispatches this from a single click; the monthly tick reads
     * it back to know whether to rearm the timer on its own. Manual calm
     * flows leave this false.
     */
    setFirmamentLullAuto: (state, payload: PayloadAction<boolean>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.firmamentLullAuto = !!payload.payload;
    },

    /** Reset the per-month lull consumption counter. Called at the top of the
     *  monthly tick so "consumed this month" matches the calendar month. */
    resetFirmamentLullAutoConsumed: (state) => {
      if (!state.lifeFlourishing) return;
      state.lifeFlourishing.firmamentLullAutoConsumedThisMonth = 0;
    },

    /** Record that an auto-rearm consumed one more lull in the current month. */
    incrementFirmamentLullAutoConsumed: (state, payload: PayloadAction<number>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      const cur = state.lifeFlourishing.firmamentLullAutoConsumedThisMonth ?? 0;
      state.lifeFlourishing.firmamentLullAutoConsumedThisMonth = cur + (payload.payload || 1);
    },

    /** Set the accumulated incursion-spawn chance (0..100). */
    setIncursionChance: (state, payload: PayloadAction<number>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.incursionChance = Math.max(0, Math.min(100, payload.payload));
    },

    /** Mark that the player has entered the soul world for the first time. */
    markSoulWorldEntered: (state) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.hasEnteredSoulWorld = true;
    },

    /** Increment one figment upgrade kind by `amount` (default 1). The five
     *  percent fields cap at 30 even after a multi-point increment. */
    incrementFigmentUpgrade: (
      state,
      payload: PayloadAction<{
        kind: 'hp' | 'power' | 'protection' | 'barrierMit' | 'critMult' | 'enhancement';
        amount?: number;
      }>,
    ) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.figmentUpgrades) {
        state.lifeFlourishing.figmentUpgrades = {
          hp: 0,
          power: 0,
          protection: 0,
          barrierMit: 0,
          critMult: 0,
          enhancement: 0,
        };
      }
      const ups = state.lifeFlourishing.figmentUpgrades;
      const { kind, amount = 1 } = payload.payload;
      if (kind === 'enhancement') {
        ups.enhancement += amount;
      } else {
        ups[kind] = Math.min(30, ups[kind] + amount);
      }
    },

    /** Set or clear the pending-upgrade payload from an incursion victory. */
    setPendingFigmentUpgrade: (
      state,
      payload: PayloadAction<{ upgradeAmount: number; baseExpansion: number } | undefined>,
    ) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      state.lifeFlourishing.pendingFigmentUpgrade = payload.payload;
      state.lifeFlourishing.pendingFigmentUpgradeQueue = undefined;
    },

    /** Queue a sequence of incursion-victory reward picks. The first is shown
     *  immediately; the rest are drained one at a time by
     *  `advancePendingFigmentUpgrade` as each pick is made. */
    queueIncursionRewards: (
      state,
      payload: PayloadAction<{ upgradeAmount: number; baseExpansion: number }[]>,
    ) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      const [first, ...rest] = payload.payload;
      state.lifeFlourishing.pendingFigmentUpgrade = first;
      state.lifeFlourishing.pendingFigmentUpgradeQueue = rest.length > 0 ? rest : undefined;
    },

    /** Advance to the next queued incursion reward, or clear the picker once the
     *  queue is empty. Called after each reward pick. */
    advancePendingFigmentUpgrade: (state) => {
      if (!state.lifeFlourishing) return;
      const queue = state.lifeFlourishing.pendingFigmentUpgradeQueue ?? [];
      if (queue.length > 0) {
        state.lifeFlourishing.pendingFigmentUpgrade = queue[0];
        state.lifeFlourishing.pendingFigmentUpgradeQueue =
          queue.length > 1 ? queue.slice(1) : undefined;
      } else {
        state.lifeFlourishing.pendingFigmentUpgrade = undefined;
        state.lifeFlourishing.pendingFigmentUpgradeQueue = undefined;
      }
    },

    /** Mark a minor world aspect as permanently unlocked. */
    unlockMinorAspect: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.unlockedMinorAspectIds) {
        state.lifeFlourishing.unlockedMinorAspectIds = [];
      }
      if (!state.lifeFlourishing.unlockedMinorAspectIds.includes(payload.payload)) {
        state.lifeFlourishing.unlockedMinorAspectIds.push(payload.payload);
      }
    },

    /** Place (or clear) an aspect into a specific slot index. */
    setSlottedAspect: (
      state,
      payload: PayloadAction<{ slotIndex: number; aspectId: string | undefined }>,
    ) => {
      if (!state.lifeFlourishing?.slottedAspectIds) return;
      const { slotIndex, aspectId } = payload.payload;
      if (slotIndex < 0 || slotIndex >= state.lifeFlourishing.slottedAspectIds.length) return;
      state.lifeFlourishing.slottedAspectIds[slotIndex] = aspectId;
    },

    /** Permanently bump an essence's globally unlocked tier by 1. Inventory
     *  deduction happens at the call site (we don't reach into the inventory
     *  slice from here); the reducer just enforces tier <= 3 and stores the
     *  new value. */
    unlockEssenceTier: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.essenceTiersUnlocked) {
        state.lifeFlourishing.essenceTiersUnlocked = {};
      }
      const current = state.lifeFlourishing.essenceTiersUnlocked[payload.payload] ?? 0;
      if (current >= ESSENCE_TIER_COSTS.length) return;
      state.lifeFlourishing.essenceTiersUnlocked[payload.payload] = current + 1;
    },

    /** Set this figment's assigned tier on a given essence. The tier is
     *  capped at the globally unlocked tier for that essence, and the total
     *  spent (sum of every essence's assignedTier) cannot exceed 9. Pass 0
     *  to unassign. */
    setAssignedTier: (
      state,
      payload: PayloadAction<{ figmentId: string; essence: string; tier: number }>,
    ) => {
      if (!state.lifeFlourishing) return;
      const fIndex = findFigmentIndexById(state.lifeFlourishing, payload.payload.figmentId);
      if (fIndex === -1) return;

      const figment = state.lifeFlourishing.storedFigments[fIndex];
      if (!figment.assignedTiers) figment.assignedTiers = {};

      const unlockedCap =
        state.lifeFlourishing.essenceTiersUnlocked?.[payload.payload.essence] ?? 0;
      const target = Math.max(0, Math.min(payload.payload.tier, unlockedCap));

      const current = figment.assignedTiers[payload.payload.essence] ?? 0;
      let totalOther = 0;
      for (const [name, tier] of Object.entries(figment.assignedTiers)) {
        if (name !== payload.payload.essence) totalOther += tier;
      }
      const allowed = Math.max(0, Math.min(target, 9 - totalOther));
      if (allowed === current) return;
      if (allowed === 0) {
        delete figment.assignedTiers[payload.payload.essence];
      } else {
        figment.assignedTiers[payload.payload.essence] = allowed;
      }
    },

    /**
     * Accumulate pending essence. amount may be fractional (e.g. 0.5 means every other month
     * yields a full stack). Drains progress >= 1 into count.
     */
    accumulatePendingEssence: (
      state,
      payload: PayloadAction<{ essenceItemName: string; amount: number }>,
    ) => {
      if (!state.lifeFlourishing) {
        state.lifeFlourishing = createEmptyLifeFlourishingState();
      }
      if (!state.lifeFlourishing.pendingEssences) {
        state.lifeFlourishing.pendingEssences = [];
      }
      let entry = state.lifeFlourishing.pendingEssences.find(
        (e) => e.essenceItemName === payload.payload.essenceItemName,
      );
      if (!entry) {
        entry = { essenceItemName: payload.payload.essenceItemName, count: 0, progress: 0 };
        state.lifeFlourishing.pendingEssences.push(entry);
      }
      entry.progress += payload.payload.amount;
      while (entry.progress >= 1) {
        entry.count += 1;
        entry.progress -= 1;
      }
    },

    /** Decrement a pending essence count by 1. Inventory dispatching happens at the call site. */
    decrementPendingEssence: (state, payload: PayloadAction<string>) => {
      if (!state.lifeFlourishing?.pendingEssences) return;
      const entry = state.lifeFlourishing.pendingEssences.find(
        (e) => e.essenceItemName === payload.payload,
      );
      if (!entry) return;
      entry.count = Math.max(0, entry.count - 1);
    },

    /** Zero every pending essence count (fractional progress is kept). Used by
     *  the "collect all" click; inventory dispatching happens at the call site
     *  in one bulk addItem per essence type so huge backlogs stay cheap. */
    collectAllPendingEssences: (state) => {
      if (!state.lifeFlourishing?.pendingEssences) return;
      for (const entry of state.lifeFlourishing.pendingEssences) {
        entry.count = 0;
      }
    },

    // ==================== MANIFESTATION ACTIONS ====================

    /**
     * Create the manifestation OR swap which figment provides its body.
     *
     * First press (no existing manifestation): full create. Qi cost is paid
     * by the dispatcher BEFORE this action; we just initialise the state.
     *
     * Subsequent presses with a different figment: swap `figmentId` and apply
     * the `name` the thunk resolved (a freshly generated one for the new
     * species, or the player's manual name if they overrode it). Aspects,
     * focus, location, log, milestones all persist. No qi charge.
     */
    manifestFigment: (
      state,
      payload: PayloadAction<{
        figmentId: string;
        name: string;
        nameOverridden?: boolean;
        year: number;
        month: number;
        locationName: string;
      }>,
    ) => {
      if (!state.lifeFlourishing) return;
      const existing = state.lifeFlourishing.manifestation;
      if (existing) {
        existing.figmentId = payload.payload.figmentId;
        existing.name = payload.payload.name;
        // Preserve the prior lock state unless the caller explicitly set a
        // new one (e.g. a body swap to a pre-named figment).
        if (payload.payload.nameOverridden !== undefined) {
          existing.nameOverridden = payload.payload.nameOverridden;
        }
        return;
      }
      const fresh: ManifestationState = {
        name: payload.payload.name,
        nameOverridden: payload.payload.nameOverridden,
        figmentId: payload.payload.figmentId,
        birthYear: payload.payload.year,
        birthMonth: payload.payload.month,
        creativity: 0,
        empathy: 0,
        agency: 0,
        focus: 'creativity',
        locationName: payload.payload.locationName,
        monthsAtLocation: 0,
        log: [],
        daysSinceLastLog: 0,
        seenEvents: [],
        pendingEvent: MANIFESTATION_EVENT_BIRTH,
        randomEventCooldown: RANDOM_EVENT_COOLDOWN_MONTHS,
        creativityGiftCooldown: CREATIVITY_GIFT_COOLDOWN_MONTHS,
        empathyCompanionCooldown: 0,
        recentConsumption: [],
      };
      state.lifeFlourishing.manifestation = fresh;
    },

    /** Rename the manifestation. Flags the name as a manual override so it is
     * no longer regenerated on figment swaps. */
    setManifestationName: (state, payload: PayloadAction<string>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      const trimmed = payload.payload.trim();
      if (!trimmed) return;
      m.name = trimmed;
      m.nameOverridden = true;
    },

    /** Set the focused aspect. */
    setManifestationFocus: (state, payload: PayloadAction<ManifestationAspect>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.focus = payload.payload;
    },

    /** Add (or subtract) an integer delta to an aspect, clamped to [0, ASPECT_MAX]. */
    gainManifestationAspect: (
      state,
      payload: PayloadAction<{ aspect: ManifestationAspect; delta: number }>,
    ) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      const current = m[payload.payload.aspect];
      m[payload.payload.aspect] = Math.max(
        0,
        Math.min(ASPECT_MAX, current + payload.payload.delta),
      );
    },

    /** Move the manifestation to a new map location. */
    setManifestationLocation: (state, payload: PayloadAction<string>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      if (m.locationName === payload.payload) {
        m.monthsAtLocation += 1;
        return;
      }
      m.locationName = payload.payload;
      m.monthsAtLocation = 0;
    },

    /** Set or clear the manifestation's travel destination. */
    setManifestationDestination: (state, payload: PayloadAction<string | undefined>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.destinationLocationName = payload.payload;
    },

    /** Set or clear the manifestation's active quest (whole-object replacement). */
    setManifestationActiveQuest: (
      state,
      payload: PayloadAction<ManifestationQuest | undefined>,
    ) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.activeQuest = payload.payload;
    },

    /** Set or clear the manifestation's active scene (whole-object replacement). */
    setManifestationActiveScene: (
      state,
      payload: PayloadAction<ManifestationScene | undefined>,
    ) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.activeScene = payload.payload;
    },

    /**
     * Record a scene or completed quest as recently played so it cannot recur
     * for a year. Drops any prior record of the same key and prunes records
     * older than the lockout window relative to the new entry's date.
     */
    recordManifestationEvent: (state, payload: PayloadAction<ManifestationEventRecord>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      const { key, year, month } = payload.payload;
      const monthsSince = (r: ManifestationEventRecord): number =>
        (year - r.year) * 12 + (month - r.month);
      const kept = (m.recentEvents ?? []).filter(
        (r) => r.key !== key && monthsSince(r) < MANIFESTATION_EVENT_LOCKOUT_MONTHS,
      );
      kept.push({ key, year, month });
      while (kept.length > MANIFESTATION_EVENT_CAP) kept.shift();
      m.recentEvents = kept;
    },

    /** Append a diary entry. Ring-buffered to MANIFESTATION_LOG_CAP. */
    pushManifestationLog: (state, payload: PayloadAction<ManifestationLogEntry>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.log.push(payload.payload);
      while (m.log.length > MANIFESTATION_LOG_CAP) {
        m.log.shift();
      }
    },

    /** Set the days-since-last-log accumulator after generating entries. */
    setManifestationDaysSinceLastLog: (state, payload: PayloadAction<number>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.daysSinceLastLog = Math.max(0, payload.payload);
    },

    /** Mark a milestone as seen and clear any pending pointer. */
    markManifestationEventSeen: (state, payload: PayloadAction<ManifestationEventId>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      if (!m.seenEvents.includes(payload.payload)) {
        m.seenEvents.push(payload.payload);
      }
      if (m.pendingEvent === payload.payload) {
        m.pendingEvent = undefined;
      }
    },

    /** Queue a milestone to play on next player co-located interaction. */
    setManifestationPendingEvent: (
      state,
      payload: PayloadAction<ManifestationEventId | undefined>,
    ) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.pendingEvent = payload.payload;
    },

    /** Set the random-encounter cooldown. */
    setManifestationRandomEventCooldown: (state, payload: PayloadAction<number>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.randomEventCooldown = Math.max(0, payload.payload);
    },

    /** Set the creativity gift cooldown. */
    setManifestationCreativityGiftCooldown: (state, payload: PayloadAction<number>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.creativityGiftCooldown = Math.max(0, payload.payload);
    },

    /** Set the empathy companion cooldown. */
    setManifestationEmpathyCompanionCooldown: (state, payload: PayloadAction<number>) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      m.empathyCompanionCooldown = Math.max(0, payload.payload);
    },

    /** Record an item the player just consumed; bounded ring buffer. */
    trackManifestationConsumption: (
      state,
      payload: PayloadAction<{ item: string; amount: number; day: number }>,
    ) => {
      const m = state.lifeFlourishing?.manifestation;
      if (!m) return;
      const last = m.recentConsumption.find((e) => e.item === payload.payload.item);
      if (last) {
        last.count += payload.payload.amount;
        last.day = payload.payload.day;
      } else {
        m.recentConsumption.push({
          item: payload.payload.item,
          count: payload.payload.amount,
          day: payload.payload.day,
        });
        while (m.recentConsumption.length > MANIFESTATION_CONSUMPTION_CAP) {
          m.recentConsumption.shift();
        }
      }
    },
  },
});

export const {
  setPreviousBreakthrough,
  updateBreakthrough,
  setSelectedElixir,
  forgeStat,
  shatterForge,
  openMeridians,
  undoMeridianOpening,
  setMeridianNeedle,
  removeMeridianNeedle,
  setMeridianAwakening,
  shatterCore,
  // Species unlock actions
  unlockSpecies,
  unlockMultipleSpecies,
  // Figment management actions
  createNewFigment,
  addImportedFigment,
  updateFigmentSpecies,
  evokeFigment,
  unevokeFigment,
  renameFigment,
  updateFigmentCustomImages,
  deleteStoredFigment,
  reorderStoredFigment,
  // Figment stance actions
  modifyFigmentStance,
  deleteFigmentStance,
  updateFigmentStances,
  // Figment style actions
  changeFigmentStyle,
  updateFigmentCurrentStyle,
  addNewFigmentStyle,
  deleteFigmentStoredStyle,
  // Inner world actions
  setWorldAspect,
  changeWorldAspect,
  incrementFirmamentProgress,
  spawnIncursion,
  resolveIncursion,
  clearAllIncursions,
  setFirmamentReductionMonths,
  decrementFirmamentReductionMonths,
  setFirmamentLullAuto,
  resetFirmamentLullAutoConsumed,
  incrementFirmamentLullAutoConsumed,
  setIncursionChance,
  markSoulWorldEntered,
  incrementFigmentUpgrade,
  setPendingFigmentUpgrade,
  queueIncursionRewards,
  advancePendingFigmentUpgrade,
  unlockMinorAspect,
  setSlottedAspect,
  unlockEssenceTier,
  setAssignedTier,
  accumulatePendingEssence,
  decrementPendingEssence,
  collectAllPendingEssences,
  // Manifestation actions
  manifestFigment,
  setManifestationName,
  setManifestationFocus,
  gainManifestationAspect,
  setManifestationLocation,
  setManifestationDestination,
  setManifestationActiveQuest,
  setManifestationActiveScene,
  recordManifestationEvent,
  pushManifestationLog,
  setManifestationDaysSinceLastLog,
  markManifestationEventSeen,
  setManifestationPendingEvent,
  setManifestationRandomEventCooldown,
  setManifestationCreativityGiftCooldown,
  setManifestationEmpathyCompanionCooldown,
  trackManifestationConsumption,
} = breakthroughSlice.actions;

/** Per-kind reward+roster spec. Boss/horde pay more per pick and shape the
 *  enemy lineup differently when the player engages the incursion. Tuned so
 *  normal stays the common case. */
const INCURSION_KIND_TABLE: { kind: IncursionKind; weight: number; upgradeAmount: number }[] = [
  { kind: 'normal', weight: 60, upgradeAmount: 1 },
  { kind: 'horde', weight: 25, upgradeAmount: 2 },
  { kind: 'boss', weight: 15, upgradeAmount: 3 },
];

const rollIncursionKind = (): IncursionKind => {
  const totalWeight = INCURSION_KIND_TABLE.reduce((sum, e) => sum + e.weight, 0);
  let pick = Math.random() * totalWeight;
  for (const entry of INCURSION_KIND_TABLE) {
    pick -= entry.weight;
    if (pick <= 0) return entry.kind;
  }
  return 'normal';
};

const upgradeAmountForKind = (kind: IncursionKind): number =>
  INCURSION_KIND_TABLE.find((e) => e.kind === kind)?.upgradeAmount ?? 1;

/**
 * Sample the persistent difficulty/reward fields for a fresh incursion.
 *
 * effectiveProgress: jittered ±10% around the live firmament progress and
 * softened by -5% per currently-active incursion (so chained incursions
 * become incrementally easier). Clamped to [0, 100].
 */
const rollIncursionFields = (
  lf: LifeFlourishingState,
): { kind: IncursionKind; effectiveProgress: number; upgradeAmount: number } => {
  const base = lf.firmamentProgress ?? 0;
  const activeCount = lf.activeIncursions?.length ?? 0;
  const jitter = Math.random() * 20 - 10;
  const stackRelief = activeCount * 5;
  const effectiveProgress = Math.max(0, Math.min(100, base + jitter - stackRelief));
  const kind = rollIncursionKind();
  return { kind, effectiveProgress, upgradeAmount: upgradeAmountForKind(kind) };
};

/**
 * Monthly tick for the Life Flourishing inner world. Accumulates pending
 * essences per the active aspect's schedule and rolls a firmament incursion.
 *
 * Dispatched from the calendar's month advancement (see calendarSlice).
 * No op when no aspect is set.
 */
export const advanceLifeFlourishingMonth = (): ThunkAction<
  void,
  RootState,
  unknown,
  Action<string>
> => {
  return (dispatch, getState) => {
    const state = getState();
    const lf = state.breakthrough.lifeFlourishing;
    if (!lf?.worldAspectId) return;

    const aspect = worldAspectMap[lf.worldAspectId];
    if (!aspect) return;

    // Reset the per-month auto-consume counter first so the value left in
    // state matches what this month's tick produced (the Month End dialog
    // shows the number; resetting earlier would wipe a number the player may
    // have already seen).
    dispatch(resetFirmamentLullAutoConsumed());

    // 1. Accumulate pending essences. perMonth may be fractional.
    for (const gen of aspect.essenceGeneration) {
      dispatch(accumulatePendingEssence({ essenceItemName: gen.essence, amount: gen.perMonth }));
    }
    // 1b. Slotted aspects generate at full per-month rate alongside the main.
    for (const slotted of lf.slottedAspectIds ?? []) {
      if (!slotted) continue;
      const slottedAspect = worldAspectMap[slotted];
      if (!slottedAspect) continue;
      for (const gen of slottedAspect.essenceGeneration) {
        dispatch(accumulatePendingEssence({ essenceItemName: gen.essence, amount: gen.perMonth }));
      }
    }

    // 2. Accumulate the per-month incursion chance. When the running counter
    //    crosses 100, an incursion spawns and the counter resets to 0. The
    //    per-month delta ramps with firmament progress and time since the
    //    player manifested a lifeform, halves at a bottleneck, and halves again
    //    while the player has an active Calming-item suppression.
    //
    //    Pressure starts building the first time the player enters the soul
    //    world (hasEnteredSoulWorld). Before a lifeform is manifested it builds
    //    VERY slowly (roughly one incursion every two years). Once manifested,
    //    the manifestation defends the soul world and the rate ramps with
    //    firmament progress and time. Pressure only builds while the player is
    //    OUTSIDE the soul world. Engaging an incursion costs an advanceDays(9)
    //    in startLifeformCombat, dispatched while still on the life screen, so
    //    without the soul-world gate a single fight would keep spawning fresh
    //    incursions as its month elapses.
    const inSoulWorld = state.screen.screen === 'lifeScreen';
    const manifestation = lf.manifestation;
    if (!inSoulWorld && (manifestation || lf.hasEnteredSoulWorld)) {
      let perMonth: number;
      if (manifestation) {
        const monthsSinceManifest = Math.max(
          0,
          (state.calendar.year - manifestation.birthYear) * 12 +
            (state.calendar.month - manifestation.birthMonth),
        );
        const progressFactor = Math.max(0, Math.min(1, (lf.firmamentProgress ?? 0) / 100));
        const timeFactor = Math.max(0, Math.min(1, monthsSinceManifest / 60));
        // Monthly progress added: ~8% at the floor, up to ~50% at
        // full saturation (so the bar fills in roughly 2-12 months depending
        // on conditions).
        const floor = 8;
        const ceil = 50;
        perMonth = floor + (ceil - floor) * progressFactor * timeFactor;
      } else {
        // No lifeform yet: a trickle of pressure. 100 / 24 ≈ 4.17% per month
        // fills the bar in roughly two years.
        perMonth = 100 / 24;
      }
      if (getBlockingGate(lf, lf.firmamentProgress ?? 0)) {
        perMonth *= 0.5;
      }
      if ((lf.firmamentReductionMonths ?? 0) > 0) {
        perMonth *= 0.5;
      }

      const next = (lf.incursionChance ?? 0) + perMonth;
      if (next >= 100) {
        dispatch(setIncursionChance(0));
        const rolled = rollIncursionFields(lf);
        dispatch(
          spawnIncursion({
            id: uuid(),
            spawnedYear: state.calendar.year,
            spawnedMonth: state.calendar.month,
            kind: rolled.kind,
            effectiveProgress: rolled.effectiveProgress,
            upgradeAmount: rolled.upgradeAmount,
          }),
        );
      } else {
        dispatch(setIncursionChance(next));
      }

      // Either tick down the lull timer, or attempt to rearm it if the toggle
      // is armed. Auto-rearm happens the same month the timer would otherwise
      // expire so the player never sees a one-month gap in suppression.
      if ((lf.firmamentReductionMonths ?? 0) > 0) {
        dispatch(decrementFirmamentReductionMonths());
      } else if (lf.firmamentLullAuto) {
        const lullCount =
          state.inventory.items.find((i) => i.name === firmamentLull.name)?.stacks ?? 0;
        if (lullCount > 0) {
          dispatch(removeItem({ name: firmamentLull.name, stacks: 1 }));
          dispatch(setFirmamentReductionMonths(9));
          dispatch(incrementFirmamentLullAutoConsumed(1));
        } else {
          // Out of lulls; flip the toggle off so the player can see why the
          // suppression dropped.
          dispatch(setFirmamentLullAuto(false));
        }
      }
    }
  };
};

/**
 * Start a lifeform combat (Expand or Incursion). The MANIFESTED figment leads
 * the fight: its CombatEntity (entityType: 'Lifeform') is placed on the player
 * side, so the player character does not appear on the field. The currently
 * EVOKED figment (when one is set and distinct from the manifested figment)
 * joins as the manifested figment's party member. A manifestation is required;
 * with no manifested figment there is nothing to carry the inner world.
 * VictoryDialog and the event slice gate their player-state writebacks by
 * `entityType === 'Player'`, so the lifeform's HP/qi are not written back
 * onto the player.
 */
/** Reserved for future use; expand fights no longer carry a payload. */
export type ExpandReward = { kind: 'expand' };

export const startLifeformCombat = (args: {
  kind: 'incursion';
  /** One id for a single fight, or every id of a kind for a "fight all" group
   *  battle. The rosters of all listed incursions are chained back-to-back. */
  incursionIds: string[];
}): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const lf = state.breakthrough.lifeFlourishing;
    if (!lf?.worldAspectId) return;

    // Incursions are carried by the manifested figment. No manifestation means
    // there is nothing in the world to defend it, so the fight cannot start.
    const manifestation = lf.manifestation;
    if (!manifestation) return;
    const mainFigment = lf.storedFigments.find((f) => f.id === manifestation.figmentId);
    if (!mainFigment?.primarySpecies) return;

    const aspect = worldAspectMap[lf.worldAspectId];
    if (!aspect) return;

    const flags = getFlags(state, getGlobalModFlags());

    const primaryForm = lifeformMap[mainFigment.primarySpecies];
    if (!primaryForm) return;

    // A manifested figment may carry only a primary species; fall back to the
    // single-species chain when no secondary has been chosen.
    const evolutionChain = mainFigment.secondarySpecies
      ? getFigmentCombinedChain(mainFigment.primarySpecies, mainFigment.secondarySpecies)
      : getEvolutionChain(mainFigment.primarySpecies);
    const assignedTiers = mainFigment.assignedTiers ?? {};
    const baseTechniques = getAllLifeformTechniques(evolutionChain, assignedTiers);
    // Apply global figment enhancement upgrade flatly to every technique.
    const enhancementBoost = lf.figmentUpgrades?.enhancement ?? 0;
    const techniques =
      enhancementBoost > 0
        ? baseTechniques.map((tec) => ({
            ...tec,
            enhancement: (tec.enhancement ?? 0) + enhancementBoost,
          }))
        : baseTechniques;

    // Inner-world combat scales off the manifested figment's LIFEFORM realm,
    // not the player realm.
    const lifeformRealmInfo = getLifeformRealmForFigment(mainFigment);
    const lifeformRealmProgress = getLifeformRealmProgressForFigment(mainFigment);
    const lifeformEntity = createLifeformCombatEntity(
      primaryForm,
      createLifeformBaseStats(lifeformRealmInfo.realm),
      lifeformRealmInfo.realm,
      lifeformRealmProgress,
      evolutionChain,
      assignedTiers,
      lf.figmentUpgrades,
      state.player.player.socialStats.battlesense,
      mainFigment.customImages,
    );
    applyLifeformStanceRotation(lifeformEntity, mainFigment.stances, techniques);
    lifeformEntity.name = mainFigment.customName ?? mainFigment.autoName ?? primaryForm.species;

    // The currently evoked figment fights as the manifested figment's party
    // member, scaled to the same lifeform realm so it matches the main figment.
    // The evoked figment may be the same one that is manifested (it then fights
    // alongside its own manifested self). Skipped only when nothing is evoked or
    // when the evoked figment has no primary species (a primary is enough; the
    // secondary is optional).
    const evokedFigmentId = lf.evokedFigmentId;
    const evokedFigment = evokedFigmentId
      ? lf.storedFigments.find((f) => f.id === evokedFigmentId)
      : undefined;
    if (evokedFigment) {
      const partyConfig = figmentToPartyMember(
        evokedFigment,
        state.player.player,
        lf.figmentUpgrades,
        lifeformRealmInfo.realm,
        lifeformRealmProgress,
      );
      if (partyConfig) {
        lifeformEntity.party = [createPartyMemberEntity(partyConfig, 0, {}, 'player')];
      }
    }

    // Look up the persistent incursion records to drive enemy kind and
    // difficulty. Each engaged incursion contributes its own roster, chained
    // back-to-back into one fight (so a "fight all" group clears every
    // incursion of a kind in a single battle). Legacy incursions that predate
    // these fields fall back to a normal lineup scaled by the live firmament
    // progress. Ids with no matching record (already resolved) are skipped.
    const engaged = args.incursionIds
      .map((id) => lf.activeIncursions?.find((i) => i.id === id))
      .filter((i): i is ActiveIncursion => !!i);
    if (engaged.length === 0) return;
    const enemies = engaged.flatMap((incursion) =>
      createFirmamentEnemies(
        incursion.kind ?? 'normal',
        incursion.effectiveProgress ?? lf.firmamentProgress ?? 0,
      ),
    );
    const enemyEntity = createEnemyCombatEntity(enemies[0], flags);

    const location = locationMap[aspect.location];

    // Swap in the manifested figment's stances and a knownTechniques table
    // covering its lifeform techniques onto the player snapshot the combat
    // slice sees. This is needed so `updatePlayerStanceFromRule` (which reads
    // `player.stances` for the rotation and `player.knownTechniques` to
    // resolve technique names) draws from the figment instead of the
    // player's loadout. Keep this figment's style so its conditional cycles
    // remain available to the player-side stance selector. The real player
    // object in the player slice is not mutated.
    const playerForCombat = {
      ...state.player.player,
      stances: mainFigment.stances,
      knownTechniques: techniques.map((tec) => ({
        name: tec.name,
        enhancement: tec.enhancement,
      })),
      currentStyle: mainFigment.currentStyle,
    };

    dispatch(
      initCombat({
        player: playerForCombat,
        playerState: lifeformEntity,
        breakthrough: state.breakthrough,
        enemies,
        enemyState: enemyEntity,
        background: location?.image ?? '',
        screenEffect: location?.screenEffect ?? 'dust',
        combatTitle: t('Incursion', {}, 'combatTitle'),
        lifeFlourishingCombat: {
          kind: 'incursion',
          incursionIds: engaged.map((i) => i.id),
        },
      }),
    );

    // Engaging an incursion (manual force or active bubble) costs a full
    // in-game month of preparation and confrontation.
    dispatch(advanceDays(9));
  };
};

/**
 * Flip the Firmament Lull auto-consume toggle. When armed with no
 * suppression already running, consume one lull from inventory to seed
 * the timer (matching the legacy "Calm" semantics). When armed but no lull
 * is in inventory the toggle is left off so the player cannot enable an
 * empty toggled suppression.
 */
export const toggleFirmamentLullAuto = (): ThunkAction<
  void,
  RootState,
  unknown,
  Action<string>
> => {
  return (dispatch, getState) => {
    const state = getState();
    const lf = state.breakthrough.lifeFlourishing;
    if (!lf) return;

    const wasArmed = !!lf.firmamentLullAuto;

    if (wasArmed) {
      dispatch(setFirmamentLullAuto(false));
      return;
    }

    const lullCount = state.inventory.items.find((i) => i.name === firmamentLull.name)?.stacks ?? 0;
    if (lullCount <= 0) {
      return;
    }

    if ((lf.firmamentReductionMonths ?? 0) <= 0) {
      // Need a fresh 9-month window. Burn one lull right now.
      dispatch(removeItem({ name: firmamentLull.name, stacks: 1 }));
      dispatch(setFirmamentReductionMonths(9));
      dispatch(incrementFirmamentLullAutoConsumed(1));
    }
    dispatch(setFirmamentLullAuto(true));
  };
};

/**
 * Manual "Expand" action: force an incursion right now. Spawns an
 * ActiveIncursion, resets the accumulating chance counter to 0, and starts
 * the resulting fight immediately.
 */
export const triggerManualIncursion = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const lf = state.breakthrough.lifeFlourishing;
    if (!lf?.worldAspectId) return;

    const id = uuid();
    const rolled = rollIncursionFields(lf);
    dispatch(setIncursionChance(0));
    dispatch(
      spawnIncursion({
        id,
        spawnedYear: state.calendar.year,
        spawnedMonth: state.calendar.month,
        kind: rolled.kind,
        effectiveProgress: rolled.effectiveProgress,
        upgradeAmount: rolled.upgradeAmount,
      }),
    );
    dispatch(startLifeformCombat({ kind: 'incursion', incursionIds: [id] }));
  };
};

/**
 * "Fight all" for a clumped incursion kind: engage every active incursion of
 * that kind at once in a single chained battle. Winning resolves them all and
 * queues one reward pick per incursion.
 */
export const startLifeformIncursionGroupCombat = (
  kind: IncursionKind,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const lf = getState().breakthrough.lifeFlourishing;
    const ids = (lf?.activeIncursions ?? [])
      .filter((i) => (i.kind ?? 'normal') === kind)
      .map((i) => i.id);
    if (ids.length === 0) return;
    dispatch(startLifeformCombat({ kind: 'incursion', incursionIds: ids }));
  };
};

/**
 * Apply the player's chosen post-incursion reward. World expansion always
 * pays 5-15%, regardless of incursion kind; upgrade picks pay +N where N is
 * the amount carried on `pendingFigmentUpgrade` (defaults to 1 for legacy
 * incursions that didn't store it).
 */
export const applyIncursionReward = (
  choice:
    | { kind: 'expand' }
    | {
        kind: 'upgrade';
        upgrade: 'hp' | 'power' | 'protection' | 'barrierMit' | 'critMult' | 'enhancement';
      },
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    if (choice.kind === 'expand') {
      const gain = 5 + Math.floor(Math.random() * 11);
      dispatch(incrementFirmamentProgress(gain));
      return;
    }
    const pending = getState().breakthrough.lifeFlourishing?.pendingFigmentUpgrade;
    const amount = pending?.upgradeAmount ?? 1;
    dispatch(incrementFigmentUpgrade({ kind: choice.upgrade, amount }));
  };
};

export default breakthroughSlice.reducer;
