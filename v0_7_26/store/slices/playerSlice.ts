import { pillarExpanded } from '../pillarBoardAction';
import { flameEquipment, getEquippedFlames } from '../../util/equippedFlames';
import { attunementGemChanged } from '../attunementGemAction';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import {
  PlayerEntity,
  StoredCraftingLoadout,
  StoredEquipmentLoadout,
  StoredGardenLayout,
  StoredPillarLayout,
  StoredStance,
  StoredStyle,
  KnownTechnique,
  KnownTechniqueMastery,
  KnownCraftingTechnique,
  ItemDesc,
  ManualItem,
  AutoUseLoadout,
} from '../../types';
import { baseStatNumber, PhysicalStatistic, SocialStatistic } from '../../types/stat';
import { getCraftingLoadoutLength } from '../../util/getCraftingLoadoutLength';
import {
  generateCraftingLoadoutName,
  generateEquipmentLoadoutName,
  generateAutoUseLoadoutName,
} from '../../util/generateLoadoutName';
import { generateStanceName, generateStyleName } from '../../util/generateTechniqueName';
import uuid from 'v4-uuid';
import { PlayerState } from '../../types/reduxState';
import { equipItemAction, replaceItemInEquipmentLoadoutsAction } from '../equipAction';
import { Buff } from '../../types/buff';
import { getOutOfCombatMaxHp } from '../../util/resetPlayerHp';
import { rehydratePersistentBuff } from '../../util/persistentBuffRegistry';
import { reorderById } from '../../util/reorderById';
import { itemsMatch } from '../../util/itemMatching';
import type { RecipeHarmonyType } from '../../types/crafting';

const initialState: PlayerState = {
  player: {
    imageIndex: 0,
    destiny: [],
    realm: 'mundane',
    realmProgress: 'Early',
    qi: 500,
    hp: 5000,
    vitalityHealthScaled: true,
    sex: 'male',
    forename: '',
    surname: '',
    physicalStats: {
      flesh: baseStatNumber,
      digestion: baseStatNumber,
      muscles: baseStatNumber,
      dantian: baseStatNumber,
      meridians: baseStatNumber,
      eyes: baseStatNumber,
    },
    socialStats: {
      charisma: baseStatNumber,
      lifespan: 90,
      age: 18,
      battlesense: 0,
      craftskill: 0,
      artefactslots: 1,
      talismanslots: 1,
      condenseEfficiency: 0,
      pillsPerRound: 1,
      pillReplication: 0,
    },
    affinities: {
      weapon: 0,
      blood: 0,
      celestial: 0,
      cloud: 0,
      blossom: 0,
      none: 0,
      fist: 0,
    },
    autoUseEnabled: true,
    craftingAutoUseEnabled: true,
    reputation: {},
    stances: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    craftingLoadout: [],
    craftingTechniques: [{ technique: 'Wait' }],
    mount: undefined,
    knownTechniques: [],
    background: [],
  },
  knownManuals: [],
  numStancesSeen: 2,
};

const doUpdateCraftingLoadout = (state: PlayerState, loadout: StoredCraftingLoadout) => {
  state.player = { ...state.player };
  state.player.craftingLoadout = loadout.loadout;

  if (loadout.autoName) {
    loadout.name = generateCraftingLoadoutName(loadout.loadout);
  }

  state.player.currentCraftingLoadout = loadout;
  state.player.storedCraftingLoadouts = [...(state.player.storedCraftingLoadouts ?? [])];

  const selectedIndex = state.player.storedCraftingLoadouts.findIndex((e) => e.id === loadout.id);
  if (selectedIndex === -1) {
    state.player.storedCraftingLoadouts.push(loadout);
  } else {
    state.player.storedCraftingLoadouts[selectedIndex] = loadout;
  }
};

/**
 * Bind a crafting auto-use loadout id to a crafting loadout so swapping one
 * swaps the other. Mirrors the combat side's autoUseLoadoutId binding on
 * StoredStyle. Updates the entry in storedCraftingLoadouts (so the binding
 * survives reloads) and the live currentCraftingLoadout reference.
 */
const setCraftingLoadoutAutoUseBinding = (
  state: PlayerState,
  craftingLoadoutId: string,
  autoUseLoadoutId: string | undefined,
): void => {
  state.player = { ...state.player };
  state.player.storedCraftingLoadouts = [...(state.player.storedCraftingLoadouts ?? [])];
  const idx = state.player.storedCraftingLoadouts.findIndex((e) => e.id === craftingLoadoutId);
  if (idx === -1) return;
  const updated: StoredCraftingLoadout = {
    ...state.player.storedCraftingLoadouts[idx],
    craftingAutoUseLoadoutId: autoUseLoadoutId,
  };
  state.player.storedCraftingLoadouts[idx] = updated;
  if (state.player.currentCraftingLoadout?.id === craftingLoadoutId) {
    state.player.currentCraftingLoadout = updated;
  }
};

const doUpdateStyle = (state: PlayerState, style: StoredStyle) => {
  state.player = { ...state.player };
  state.player.currentStyle = style;

  if (style.autoName) {
    style.name = generateStyleName(style);
  }

  state.player.stances = style.stances;
  state.player.storedStyles = [...(state.player.storedStyles ?? [])];

  const selectedIndex = state.player.storedStyles.findIndex((e) => e.id === style.id);
  if (selectedIndex === -1) {
    state.player.storedStyles.push(style);
  } else {
    state.player.storedStyles[selectedIndex] = style;
  }
};

const doUpdateAutoUseLoadout = (state: PlayerState, loadout: AutoUseLoadout) => {
  state.player = { ...state.player };

  if (loadout.autoName) {
    loadout.name = generateAutoUseLoadoutName(loadout.slots);
  }

  state.player.currentAutoUseLoadout = loadout;
  state.player.storedAutoUseLoadouts = [...(state.player.storedAutoUseLoadouts ?? [])];

  const selectedIndex = state.player.storedAutoUseLoadouts.findIndex((e) => e.id === loadout.id);
  if (selectedIndex === -1) {
    state.player.storedAutoUseLoadouts.push(loadout);
  } else {
    state.player.storedAutoUseLoadouts[selectedIndex] = loadout;
  }
};

const doUpdateCraftingAutoUseLoadout = (state: PlayerState, loadout: AutoUseLoadout) => {
  state.player = { ...state.player };

  if (loadout.autoName) {
    loadout.name = generateAutoUseLoadoutName(loadout.slots);
  }

  state.player.currentCraftingAutoUseLoadout = loadout;
  state.player.storedCraftingAutoUseLoadouts = [
    ...(state.player.storedCraftingAutoUseLoadouts ?? []),
  ];

  const selectedIndex = state.player.storedCraftingAutoUseLoadouts.findIndex(
    (e) => e.id === loadout.id,
  );
  if (selectedIndex === -1) {
    state.player.storedCraftingAutoUseLoadouts.push(loadout);
  } else {
    state.player.storedCraftingAutoUseLoadouts[selectedIndex] = loadout;
  }
};

// Sync a single loadout slot with the player's current equipment. Items match
// when their identifying properties (name, enchantment, quality tier, hidden
// potential) are all equal, so two enchanted copies of the same base item are
// treated as different. Otherwise, loadouts that intentionally store distinct
// enchantments would be clobbered to whichever copy is currently equipped.
const updateItemIfMatch = (
  loadoutItem: ItemDesc | undefined,
  currentItem: ItemDesc | undefined,
): ItemDesc | undefined => {
  if (!loadoutItem || !currentItem) return loadoutItem;
  if (itemsMatch(loadoutItem, currentItem)) {
    return currentItem;
  }
  return loadoutItem;
};

const doUpdatePlayer = (state: PlayerState, player: PlayerEntity) => {
  state.player = { ...player };

  if (state.player.currentEquipmentLoadout) {
    state.player.currentEquipmentLoadout = {
      ...state.player.currentEquipmentLoadout,
      equipment: {
        clothing: state.player.clothing,
        talismans: [...state.player.talismans],
        artefacts: [...state.player.artefacts],
        mount: state.player.mount,
        cauldron: state.player.cauldron,
        ...flameEquipment(getEquippedFlames(state.player)),
      },
    };

    if (state.player.currentEquipmentLoadout.autoName) {
      state.player.currentEquipmentLoadout.name = generateEquipmentLoadoutName(
        state.player.currentEquipmentLoadout.equipment,
      );
    }

    state.player.storedEquipmentLoadouts = (state.player.storedEquipmentLoadouts ?? []).map(
      (loadout) => {
        if (loadout.id === state.player.currentEquipmentLoadout?.id) {
          return state.player.currentEquipmentLoadout;
        }

        const newClothing = updateItemIfMatch(loadout.equipment.clothing, state.player.clothing);
        const newTalismans = loadout.equipment.talismans.map((talisman) => {
          if (!talisman) return talisman;
          const match = state.player.talismans.find((t) => t && itemsMatch(t, talisman));
          return match ?? talisman;
        });
        const newArtefacts = loadout.equipment.artefacts.map((artefact) => {
          if (!artefact) return artefact;
          const match = state.player.artefacts.find((a) => a && itemsMatch(a, artefact));
          return match ?? artefact;
        });
        const newMount = updateItemIfMatch(loadout.equipment.mount, state.player.mount);
        const newCauldron = updateItemIfMatch(loadout.equipment.cauldron, state.player.cauldron);
        const savedFlames = getEquippedFlames(loadout.equipment);
        const equippedFlames = getEquippedFlames(state.player);
        const newFlames = savedFlames.map((saved) =>
          equippedFlames.find((item) => itemsMatch(item, saved)) ?? saved,
        );

        const equipmentChanged =
          newClothing !== loadout.equipment.clothing ||
          newTalismans !== loadout.equipment.talismans ||
          newArtefacts !== loadout.equipment.artefacts ||
          newMount !== loadout.equipment.mount ||
          newCauldron !== loadout.equipment.cauldron ||
          newFlames.some((item, index) => item !== savedFlames[index]);

        if (!equipmentChanged) {
          return loadout;
        }

        const updatedLoadout = {
          ...loadout,
          equipment: {
            clothing: newClothing,
            talismans: newTalismans,
            artefacts: newArtefacts,
            mount: newMount,
            cauldron: newCauldron,
            ...flameEquipment(newFlames),
          },
        };

        if (updatedLoadout.autoName) {
          updatedLoadout.name = generateEquipmentLoadoutName(updatedLoadout.equipment);
        }

        return updatedLoadout;
      },
    );
    const current = state.player.currentEquipmentLoadout;
    if (!state.player.storedEquipmentLoadouts.some((loadout) => loadout.id === current.id)) {
      state.player.storedEquipmentLoadouts.push(current);
    }
  }

  // Sync currentStyle.stances with player.stances so stance reordering is reflected in exports
  if (state.player.currentStyle) {
    doUpdateStyle(state, { ...state.player.currentStyle, stances: state.player.stances });
  }
};

const playerSlice = createSlice({
  name: 'player',
  initialState: initialState,
  reducers: {
    modifyStance: (state, payload: PayloadAction<{ index: number; stance: StoredStance }>) => {
      state.player = { ...state.player };
      state.player.stances = [...state.player.stances];

      while (state.player.stances.length <= payload.payload.index) {
        state.player.stances.push({
          name: '',
          techniques: [],
        });
      }

      state.player.stances[payload.payload.index] = payload.payload.stance;

      if (payload.payload.stance.autoName) {
        payload.payload.stance.name = generateStanceName(payload.payload.stance);
      }

      state.player.currentStyle = {
        ...state.player.currentStyle,
        name: state.player.currentStyle?.name ?? '',
        id: state.player.currentStyle?.id ?? uuid(),
        autoName: state.player.currentStyle?.autoName ?? true,
        stances: state.player.stances,
      };

      doUpdateStyle(state, state.player.currentStyle);
    },
    deleteStance: (state, payload: PayloadAction<number>) => {
      state.player = { ...state.player };
      state.player.stances = [...state.player.stances];

      if (state.player.stances.length > payload.payload) {
        state.player.stances.splice(payload.payload, 1);
      }

      state.player.currentStyle = {
        ...state.player.currentStyle,
        name: state.player.currentStyle?.name ?? '',
        id: state.player.currentStyle?.id ?? uuid(),
        autoName: state.player.currentStyle?.autoName ?? true,
        stances: state.player.stances,
      };

      doUpdateStyle(state, state.player.currentStyle);
    },
    updateCurrentStyle: (state, payload: PayloadAction<StoredStyle>) => {
      state.player = { ...state.player };
      state.player.currentStyle = payload.payload;

      doUpdateStyle(state, payload.payload);
    },
    deleteStoredStyle: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedStyles = [...(state.player.storedStyles ?? [])].filter(
        (e) => e.id !== payload.payload,
      );
    },
    changeStyle: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedStyles = [...(state.player.storedStyles ?? [])];

      for (const style of state.player.storedStyles) {
        if (!style.id) {
          style.id = uuid();
        }
      }

      const newStyle = state.player.storedStyles.find((e) => e.id === payload.payload);
      if (!newStyle) {
        return;
      }

      if (!newStyle.name || newStyle.autoName) {
        newStyle.name = generateStyleName(newStyle);
      }
      state.player.currentStyle = newStyle;
      state.player.stances = newStyle.stances;

      if (newStyle.autoUseLoadoutId) {
        const loadout = state.player.storedAutoUseLoadouts?.find(
          (e) => e.id === newStyle.autoUseLoadoutId,
        );
        if (loadout) {
          state.player.currentAutoUseLoadout = loadout;
        }
      }
    },
    reorderStyle: (state, payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedStyles,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedStyles = reordered;
      }
    },
    addNewStyle: (state, payload: PayloadAction<StoredStyle>) => {
      state.player = { ...state.player };
      state.player.storedStyles = [...(state.player.storedStyles ?? [])];
      const previous = state.player.currentStyle;
      if (previous && !state.player.storedStyles.some((style) => style.id === previous.id)) {
        state.player.storedStyles.push({ ...previous, stances: state.player.stances });
      }

      const newStyle = payload.payload;

      if (!newStyle.id) {
        newStyle.id = uuid();
      }

      if (state.player.currentAutoUseLoadout && !newStyle.autoUseLoadoutId) {
        newStyle.autoUseLoadoutId = state.player.currentAutoUseLoadout.id;
      }

      state.player.currentStyle = newStyle;
      state.player.stances = newStyle.stances;

      state.player.storedStyles.push(newStyle);
    },
    addTechnique: (state, payload: PayloadAction<KnownTechnique>) => {
      state.player = { ...state.player };
      if (state.player.knownTechniques.find((e) => e.name === payload.payload.name)) {
        return;
      }

      state.player.knownTechniques = [...state.player.knownTechniques];
      state.player.knownTechniques.push(payload.payload);
    },
    addTechniqueBatch: (state, { payload }: PayloadAction<KnownTechnique[]>) => {
      const known = new Set(state.player.knownTechniques.map((technique) => technique.name));
      for (const technique of payload) {
        if (known.has(technique.name)) continue;
        known.add(technique.name);
        state.player.knownTechniques.push(technique);
      }
    },
    removeTechnique: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.knownTechniques = state.player.knownTechniques.filter(
        (e) => e.name !== payload.payload,
      );
      // Also strip it from any stance so a stashed reference does not crash
      // combat resolution.
      if (state.player.stances.length > 0) {
        state.player.stances = state.player.stances.map((stance) => ({
          ...stance,
          techniques: stance.techniques.filter((t) => t !== payload.payload),
        }));
      }
      if (state.player.currentStyle) {
        state.player.currentStyle = {
          ...state.player.currentStyle,
          stances: state.player.currentStyle.stances.map((stance) => ({
            ...stance,
            techniques: stance.techniques.filter((t) => t !== payload.payload),
          })),
        };
        if (state.player.storedStyles) {
          state.player.storedStyles = state.player.storedStyles.map((style) => ({
            ...style,
            stances: style.stances.map((stance) => ({
              ...stance,
              techniques: stance.techniques.filter((t) => t !== payload.payload),
            })),
          }));
        }
      }
    },
    increasePhysicalStat: (
      state,
      payload: PayloadAction<{ stat: PhysicalStatistic; amount: number }>,
    ) => {
      state.player = { ...state.player };
      state.player.physicalStats = { ...state.player.physicalStats };
      state.player.physicalStats[payload.payload.stat] += payload.payload.amount;
    },
    increaseSocialStat: (
      state,
      payload: PayloadAction<{ stat: SocialStatistic; amount: number }>,
    ) => {
      state.player = { ...state.player };
      state.player.socialStats = { ...state.player.socialStats };
      // Treat missing/null/NaN as 0 so the first reward on a legacy save
      // (e.g. pillReplication on a save predating the Domain of the Accord
      // reward) lands as a real number instead of NaN.
      const current = state.player.socialStats[payload.payload.stat] ?? 0;
      state.player.socialStats[payload.payload.stat] = current + payload.payload.amount;
    },
    addCraftingTechnique: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      if (state.player.craftingTechniques.find((e) => e.technique === payload.payload)) {
        return;
      }

      state.player.craftingTechniques = [...state.player.craftingTechniques];
      state.player.craftingTechniques.push({ technique: payload.payload });

      if (
        state.player.craftingLoadout.length <
        getCraftingLoadoutLength(state.player.realm, state.player.socialStats.craftskill)
      ) {
        state.player.craftingLoadout = [...state.player.craftingLoadout, payload.payload];
      }
    },
    addCraftingTechniqueBatch: (state, { payload }: PayloadAction<string[]>) => {
      const known = new Set(state.player.craftingTechniques.map((entry) => entry.technique));
      const loadoutLength = getCraftingLoadoutLength(
        state.player.realm,
        state.player.socialStats.craftskill,
      );
      for (const technique of payload) {
        if (known.has(technique)) continue;
        known.add(technique);
        state.player.craftingTechniques.push({ technique });
        if (state.player.craftingLoadout.length < loadoutLength) {
          state.player.craftingLoadout.push(technique);
        }
      }
    },
    removeCraftingTechnique: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.craftingTechniques = state.player.craftingTechniques.filter(
        (e) => e.technique !== payload.payload,
      );
      // Strip it from the active crafting loadout and any stored loadouts so
      // a stale reference does not get selected into a recipe.
      state.player.craftingLoadout = state.player.craftingLoadout.filter(
        (t) => t !== payload.payload,
      );
      if (state.player.storedCraftingLoadouts) {
        state.player.storedCraftingLoadouts = state.player.storedCraftingLoadouts.map(
          (loadout) => ({ ...loadout, loadout: loadout.loadout.filter((t) => t !== payload.payload) }),
        );
      }
      if (state.player.currentCraftingLoadout) {
        state.player.currentCraftingLoadout = {
          ...state.player.currentCraftingLoadout,
          loadout: state.player.currentCraftingLoadout.loadout.filter(
            (t) => t !== payload.payload,
          ),
        };
      }
    },
    updateTechnique: (state, payload: PayloadAction<KnownTechnique>) => {
      state.player = { ...state.player };
      state.player.knownTechniques = state.player.knownTechniques.map((e) =>
        e.name === payload.payload.name ? payload.payload : e,
      );
    },
    updateCraftingTechnique: (state, payload: PayloadAction<KnownCraftingTechnique>) => {
      state.player = { ...state.player };
      state.player.craftingTechniques = state.player.craftingTechniques.map((e) =>
        e.technique === payload.payload.technique ? payload.payload : e,
      );
    },
    setActivityMasteries: (
      state,
      {
        payload,
      }: PayloadAction<{ key: string; masteries: KnownTechniqueMastery[] }>,
    ) => {
      state.player.activityMasteries ??= {};
      state.player.activityMasteries[payload.key] = payload.masteries;
    },
    toggleMasteryLock: (
      state,
      payload: PayloadAction<{ techniqueName: string; index: number }>,
    ) => {
      state.player = { ...state.player };
      const existing = state.player.lockedMasteries ?? {};
      const current = existing[payload.payload.techniqueName] ?? [];
      const updated = [...current];
      updated[payload.payload.index] = !updated[payload.payload.index];
      state.player.lockedMasteries = {
        ...existing,
        [payload.payload.techniqueName]: updated,
      };
    },
    toggleTechniqueFavourite: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      const existing = state.player.favouriteTechniques ?? [];
      const name = payload.payload;
      if (existing.includes(name)) {
        state.player.favouriteTechniques = existing.filter((e) => e !== name);
      } else {
        state.player.favouriteTechniques = [...existing, name];
      }
    },
    toggleHarmonyFavourite: (state, payload: PayloadAction<RecipeHarmonyType>) => {
      state.player = { ...state.player };
      const existing = state.player.favouriteHarmonies ?? [];
      const harmony = payload.payload;
      state.player.favouriteHarmonies = existing.includes(harmony)
        ? existing.filter((e) => e !== harmony)
        : [...existing, harmony];
    },
    toggleBasicCraftFavourite: (state) => {
      state.player = { ...state.player };
      state.player.favouriteBasicCraft = !state.player.favouriteBasicCraft;
    },
    learnManual: (state, payload: PayloadAction<ManualItem>) => {
      state.player = { ...state.player };
      if (!state.knownManuals?.some((manual) => manual.name === payload.payload.name)) {
        state.knownManuals = [...(state.knownManuals ?? []), { name: payload.payload.name }];
      }
      state.player.knownTechniques = [...state.player.knownTechniques];

      const stances = payload.payload.style.stances;
      const techniques: string[] = [];
      for (const stance of stances) {
        const techniquesToAdd = stance.stance;
        for (const technique of techniquesToAdd) {
          if (!techniques.includes(technique)) {
            techniques.push(technique);
          }
        }
      }

      for (const technique of techniques) {
        if (state.player.knownTechniques.find((e) => e.name === technique)) {
          continue;
        }
        state.player.knownTechniques.push({
          name: technique,
        });
      }
    },
    updatePlayerState: (state, payload: PayloadAction<PlayerState>) => {
      const playerEntity: PlayerEntity = { ...payload.payload.player };
      state.knownManuals = [...payload.payload.knownManuals];
      state.numStancesSeen = payload.payload.numStancesSeen;
      state.learnedNpcManuals = payload.payload.learnedNpcManuals;
      state.learnedFormationGlyphs = payload.payload.learnedFormationGlyphs;
      state.player = playerEntity;
    },
    learnFormationGlyph: (state, payload: PayloadAction<string>) => {
      const glyphs = state.learnedFormationGlyphs ?? [];
      if (!glyphs.includes(payload.payload)) {
        state.learnedFormationGlyphs = [...glyphs, payload.payload];
      }
    },
    updatePlayer: (state, payload: PayloadAction<PlayerEntity>) => {
      doUpdatePlayer(state, payload.payload);
    },
    updateCraftingLoadout: (state, payload: PayloadAction<string[]>) => {
      doUpdateCraftingLoadout(state, {
        ...(state.player.currentCraftingLoadout ?? {
          name: '',
          id: uuid(),
          autoName: true,
          loadout: [],
        }),
        loadout: payload.payload,
      });
    },
    updateCurrentStoredCraftingLoadout: (state, payload: PayloadAction<StoredCraftingLoadout>) => {
      doUpdateCraftingLoadout(state, payload.payload);
    },
    changeCraftingLoadout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.craftingLoadout = [...state.player.craftingLoadout];

      const newLoadout = state.player.storedCraftingLoadouts?.find((e) => e.id === payload.payload);
      if (!newLoadout) {
        return;
      }

      state.player.craftingLoadout = newLoadout.loadout;
      state.player.currentCraftingLoadout = newLoadout;

      // Swap the paired crafting auto-use loadout in tandem, if one is bound.
      // Avoids the very common case where the player swaps crafting techniques
      // for a different recipe and forgets to swap the matching pills/reagents.
      if (newLoadout.craftingAutoUseLoadoutId) {
        const pairedAutoUse = state.player.storedCraftingAutoUseLoadouts?.find(
          (e) => e.id === newLoadout.craftingAutoUseLoadoutId,
        );
        if (pairedAutoUse) {
          state.player.currentCraftingAutoUseLoadout = pairedAutoUse;
        }
      }
    },
    reorderCraftingLoadout: (
      state,
      payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>,
    ) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedCraftingLoadouts,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedCraftingLoadouts = reordered;
      }
    },
    addNewCraftingLoadout: (state, payload: PayloadAction<StoredCraftingLoadout>) => {
      state.player = { ...state.player };
      state.player.storedCraftingLoadouts = [...(state.player.storedCraftingLoadouts ?? [])];

      if (state.player.storedCraftingLoadouts.length === 0) {
        if (!state.player.currentCraftingLoadout) {
          state.player.currentCraftingLoadout = {
            name: '',
            id: uuid(),
            autoName: true,
            loadout: state.player.craftingLoadout,
          };
        }

        state.player.storedCraftingLoadouts.push(state.player.currentCraftingLoadout);
      }

      // Default the crafting auto-use pairing from the currently active one.
      // Mirrors addNewStyle which seeds autoUseLoadoutId from the current style.
      // Explicit overrides (the payload already carrying a binding) win.
      const newLoadout = { ...payload.payload };
      if (newLoadout.autoName) {
        newLoadout.name = generateCraftingLoadoutName(newLoadout.loadout);
      }
      if (
        !newLoadout.craftingAutoUseLoadoutId &&
        state.player.currentCraftingAutoUseLoadout
      ) {
        newLoadout.craftingAutoUseLoadoutId = state.player.currentCraftingAutoUseLoadout.id;
      }

      state.player.storedCraftingLoadouts.push(newLoadout);

      state.player.craftingLoadout = newLoadout.loadout;
      state.player.currentCraftingLoadout = newLoadout;
    },
    deleteCraftingLoadout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedCraftingLoadouts = [...(state.player.storedCraftingLoadouts ?? [])].filter(
        (e) => e.id !== payload.payload,
      );
    },
    updateCurrentAutoUseLoadout: (state, payload: PayloadAction<AutoUseLoadout>) => {
      doUpdateAutoUseLoadout(state, payload.payload);
    },
    changeAutoUseLoadout: (state, payload: PayloadAction<string>) => {
      const newLoadout = state.player.storedAutoUseLoadouts?.find((e) => e.id === payload.payload);
      if (!newLoadout) return;
      state.player = { ...state.player };
      state.player.currentAutoUseLoadout = newLoadout;
      if (state.player.currentStyle) {
        const updatedStyle = { ...state.player.currentStyle, autoUseLoadoutId: newLoadout.id };
        doUpdateStyle(state, updatedStyle);
      }
    },
    addNewAutoUseLoadout: (state, payload: PayloadAction<AutoUseLoadout>) => {
      state.player = { ...state.player };
      state.player.storedAutoUseLoadouts = [...(state.player.storedAutoUseLoadouts ?? [])];
      const newLoadout = payload.payload;
      if (!newLoadout.id) {
        newLoadout.id = uuid();
      }
      if (state.player.storedAutoUseLoadouts.length === 0 && state.player.currentAutoUseLoadout) {
        state.player.storedAutoUseLoadouts.push(state.player.currentAutoUseLoadout);
      }
      state.player.currentAutoUseLoadout = newLoadout;
      state.player.storedAutoUseLoadouts.push(newLoadout);
      if (state.player.currentStyle) {
        const updatedStyle = { ...state.player.currentStyle, autoUseLoadoutId: newLoadout.id };
        doUpdateStyle(state, updatedStyle);
      }
    },
    deleteAutoUseLoadout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedAutoUseLoadouts = [...(state.player.storedAutoUseLoadouts ?? [])].filter(
        (e) => e.id !== payload.payload,
      );
    },
    reorderAutoUseLoadout: (
      state,
      payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>,
    ) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedAutoUseLoadouts,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedAutoUseLoadouts = reordered;
      }
    },
    updateCurrentCraftingAutoUseLoadout: (state, payload: PayloadAction<AutoUseLoadout>) => {
      doUpdateCraftingAutoUseLoadout(state, payload.payload);
      // Sync the binding onto the current crafting loadout so swapping the
      // auto-use loadout later (e.g. via `changeCraftingAutoUseLoadout`) is
      // remembered against the current technique loadout.
      if (state.player.currentCraftingLoadout) {
        setCraftingLoadoutAutoUseBinding(
          state,
          state.player.currentCraftingLoadout.id,
          payload.payload.id,
        );
      }
    },
    changeCraftingAutoUseLoadout: (state, payload: PayloadAction<string>) => {
      const newLoadout = state.player.storedCraftingAutoUseLoadouts?.find(
        (e) => e.id === payload.payload,
      );
      if (!newLoadout) return;
      state.player = { ...state.player };
      state.player.currentCraftingAutoUseLoadout = newLoadout;
      // Persist the swap on the current crafting loadout's binding so the next
      // crafting-loadout change carries the new pairing through.
      if (state.player.currentCraftingLoadout) {
        setCraftingLoadoutAutoUseBinding(
          state,
          state.player.currentCraftingLoadout.id,
          newLoadout.id,
        );
      }
    },
    addNewCraftingAutoUseLoadout: (state, payload: PayloadAction<AutoUseLoadout>) => {
      state.player = { ...state.player };
      state.player.storedCraftingAutoUseLoadouts = [
        ...(state.player.storedCraftingAutoUseLoadouts ?? []),
      ];
      const newLoadout = payload.payload;
      if (!newLoadout.id) {
        newLoadout.id = uuid();
      }
      if (
        state.player.storedCraftingAutoUseLoadouts.length === 0 &&
        state.player.currentCraftingAutoUseLoadout
      ) {
        state.player.storedCraftingAutoUseLoadouts.push(state.player.currentCraftingAutoUseLoadout);
      }
      state.player.currentCraftingAutoUseLoadout = newLoadout;
      state.player.storedCraftingAutoUseLoadouts.push(newLoadout);
      // Default the pairing on the active crafting loadout so the newly-created
      // auto-use loadout becomes the swapped-together default going forward.
      if (state.player.currentCraftingLoadout) {
        setCraftingLoadoutAutoUseBinding(
          state,
          state.player.currentCraftingLoadout.id,
          newLoadout.id,
        );
      }
    },
    deleteCraftingAutoUseLoadout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedCraftingAutoUseLoadouts = [
        ...(state.player.storedCraftingAutoUseLoadouts ?? []),
      ].filter((e) => e.id !== payload.payload);
    },
    reorderCraftingAutoUseLoadout: (
      state,
      payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>,
    ) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedCraftingAutoUseLoadouts,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedCraftingAutoUseLoadouts = reordered;
      }
    },
    updateStanceNumSeen: (state, payload: PayloadAction<number>) => {
      state.numStancesSeen = payload.payload;
    },
    setAutoUseEnabled: (state, payload: PayloadAction<boolean>) => {
      state.player = { ...state.player };
      state.player.autoUseEnabled = payload.payload;
    },
    setCraftingAutoUseEnabled: (state, payload: PayloadAction<boolean>) => {
      state.player = { ...state.player };
      state.player.craftingAutoUseEnabled = payload.payload;
    },
    setLastSeenCraftingLoadoutLength: (state, payload: PayloadAction<number>) => {
      state.lastSeenCraftingLoadoutLength = payload.payload;
    },
    updateCurrentEquipmentLoadout: (state, payload: PayloadAction<StoredEquipmentLoadout>) => {
      state.player = { ...state.player };
      state.player.currentEquipmentLoadout = payload.payload;

      if (payload.payload.autoName) {
        payload.payload.name = generateEquipmentLoadoutName(payload.payload.equipment);
      }

      state.player.storedEquipmentLoadouts = [...(state.player.storedEquipmentLoadouts ?? [])];
      const selectedIndex = state.player.storedEquipmentLoadouts.findIndex(
        (e) => e.id === payload.payload.id,
      );
      if (selectedIndex === -1) {
        state.player.storedEquipmentLoadouts.push(payload.payload);
      } else {
        state.player.storedEquipmentLoadouts[selectedIndex] = payload.payload;
      }
    },
    reorderEquipmentLoadout: (
      state,
      payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>,
    ) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedEquipmentLoadouts,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedEquipmentLoadouts = reordered;
      }
    },
    addNewEquipmentLoadout: (state, payload: PayloadAction<StoredEquipmentLoadout>) => {
      state.player = { ...state.player };
      state.player.storedEquipmentLoadouts = [...(state.player.storedEquipmentLoadouts ?? [])];

      const newLoadout = payload.payload;

      if (!newLoadout.id) {
        newLoadout.id = uuid();
      }

      if (state.player.storedEquipmentLoadouts.length === 0) {
        if (!state.player.currentEquipmentLoadout) {
          state.player.currentEquipmentLoadout = {
            name: '',
            id: uuid(),
            autoName: true,
            equipment: {
              clothing: state.player.clothing,
              talismans: state.player.talismans,
              artefacts: state.player.artefacts,
              mount: state.player.mount,
              cauldron: state.player.cauldron,
              ...flameEquipment(getEquippedFlames(state.player)),
            },
          };
        }

        state.player.storedEquipmentLoadouts.push(state.player.currentEquipmentLoadout);
      }

      state.player.currentEquipmentLoadout = newLoadout;
      state.player.clothing = newLoadout.equipment.clothing;
      state.player.talismans = newLoadout.equipment.talismans;
      state.player.artefacts = newLoadout.equipment.artefacts;
      state.player.mount = newLoadout.equipment.mount;
      state.player.cauldron = newLoadout.equipment.cauldron;
      Object.assign(state.player, flameEquipment(getEquippedFlames(newLoadout.equipment)));

      state.player.storedEquipmentLoadouts.push(newLoadout);
    },
    deleteEquipmentLoadout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedEquipmentLoadouts = [
        ...(state.player.storedEquipmentLoadouts ?? []),
      ].filter((e) => e.id !== payload.payload);
    },
    updateCurrentGardenLayout: (state, payload: PayloadAction<StoredGardenLayout>) => {
      state.player = { ...state.player };
      state.player.currentGardenLayout = payload.payload;

      state.player.storedGardenLayouts = [...(state.player.storedGardenLayouts ?? [])];
      const selectedIndex = state.player.storedGardenLayouts.findIndex(
        (e) => e.id === payload.payload.id,
      );
      if (selectedIndex === -1) {
        state.player.storedGardenLayouts.push(payload.payload);
      } else {
        state.player.storedGardenLayouts[selectedIndex] = payload.payload;
      }
    },
    addNewGardenLayout: (state, payload: PayloadAction<StoredGardenLayout>) => {
      state.player = { ...state.player };
      state.player.storedGardenLayouts = [...(state.player.storedGardenLayouts ?? [])];

      const newLayout = payload.payload;

      if (!newLayout.id) {
        newLayout.id = uuid();
      }

      if (state.player.storedGardenLayouts.length === 0) {
        if (!state.player.currentGardenLayout) {
          state.player.currentGardenLayout = {
            name: '',
            id: uuid(),
            autoName: true,
            layout: [],
          };
          state.player.storedGardenLayouts.push(state.player.currentGardenLayout);
        }
      }

      state.player.currentGardenLayout = newLayout;
      state.player.storedGardenLayouts.push(newLayout);
    },
    changeGardenLayout: (state, payload: PayloadAction<string>) => {
      const newLayout = state.player.storedGardenLayouts?.find((e) => e.id === payload.payload);
      if (newLayout) {
        state.player = { ...state.player };
        state.player.currentGardenLayout = newLayout;
      }
    },
    reorderGardenLayout: (
      state,
      payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>,
    ) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedGardenLayouts,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedGardenLayouts = reordered;
      }
    },
    deleteGardenLayout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedGardenLayouts = [...(state.player.storedGardenLayouts ?? [])].filter(
        (e) => e.id !== payload.payload,
      );
    },
    updateCurrentPillarLayout: (state, payload: PayloadAction<StoredPillarLayout>) => {
      state.player = { ...state.player };
      state.player.currentPillarLayout = payload.payload;

      state.player.storedPillarLayouts = [...(state.player.storedPillarLayouts ?? [])];
      const selectedIndex = state.player.storedPillarLayouts.findIndex(
        (e) => e.id === payload.payload.id,
      );
      if (selectedIndex === -1) {
        state.player.storedPillarLayouts.push(payload.payload);
      } else {
        state.player.storedPillarLayouts[selectedIndex] = payload.payload;
      }
    },
    addNewPillarLayout: (state, payload: PayloadAction<StoredPillarLayout>) => {
      state.player = { ...state.player };
      state.player.storedPillarLayouts = [...(state.player.storedPillarLayouts ?? [])];

      const newLayout = payload.payload;

      if (!newLayout.id) {
        newLayout.id = uuid();
      }

      if (state.player.storedPillarLayouts.length === 0) {
        if (!state.player.currentPillarLayout) {
          state.player.currentPillarLayout = {
            name: '',
            id: uuid(),
            autoName: true,
            layout: {
              grid: [],
              shards: [],
            },
          };
          state.player.storedPillarLayouts.push(state.player.currentPillarLayout);
        }
      }

      state.player.currentPillarLayout = newLayout;
      state.player.storedPillarLayouts.push(newLayout);
    },
    changePillarLayout: (state, payload: PayloadAction<string>) => {
      const newLayout = state.player.storedPillarLayouts?.find((e) => e.id === payload.payload);
      if (newLayout) {
        state.player = { ...state.player };
        state.player.currentPillarLayout = newLayout;
      }
    },
    reorderPillarLayout: (
      state,
      payload: PayloadAction<{ id: string; direction: 'up' | 'down' }>,
    ) => {
      state.player = { ...state.player };
      const reordered = reorderById(
        state.player.storedPillarLayouts,
        payload.payload.id,
        payload.payload.direction,
      );
      if (reordered) {
        state.player.storedPillarLayouts = reordered;
      }
    },
    deletePillarLayout: (state, payload: PayloadAction<string>) => {
      state.player = { ...state.player };
      state.player.storedPillarLayouts = [...(state.player.storedPillarLayouts ?? [])].filter(
        (e) => e.id !== payload.payload,
      );
    },
    updatePlayerImage: (state, payload: PayloadAction<number>) => {
      state.player = { ...state.player };
      state.player.imageIndex = payload.payload;
      state.player.imageId = undefined;
    },
    updatePlayerCustomImagePath: (state, payload: PayloadAction<string | undefined>) => {
      state.player = { ...state.player };
      state.player.customImagePath = payload.payload;
      // Also update customImages.idle for consistency
      if (payload.payload) {
        state.player.customImages = {
          ...state.player.customImages,
          idle: payload.payload,
        };
      } else {
        // Clear customImages if customImagePath is cleared
        state.player.customImages = undefined;
      }
    },
    updatePlayerCustomImages: (state, payload: PayloadAction<PlayerEntity['customImages']>) => {
      state.player = { ...state.player };

      // Legacy index-based saves still need their original position restored.
      // ID-based characters keep their stable ID beneath the custom image.
      if (
        payload.payload &&
        state.player.imageId === undefined &&
        state.player.originalImageIndex === undefined
      ) {
        state.player.originalImageIndex = state.player.imageIndex;
        state.player.imageIndex = 0;
      }

      // When clearing custom images on a legacy save, restore its original index.
      if (!payload.payload && state.player.originalImageIndex !== undefined) {
        state.player.imageIndex = state.player.originalImageIndex;
        state.player.originalImageIndex = undefined;
      }

      state.player.customImages = payload.payload;
      // Update customImagePath for backwards compatibility
      state.player.customImagePath = payload.payload?.idle;
    },
    /**
     * Additively merge stacks of a persistent buff onto `player.monthBuffs`.
     * Used by systems (e.g. mine delves) that want to grant or top up a
     * persistent buff outside of an event step.
     */
    addMonthBuffStacks: (state, payload: PayloadAction<{ buff: Buff; amount: number }>) => {
      const { buff, amount } = payload.payload;
      if (amount <= 0) return;
      state.player = { ...state.player };
      const list = state.player.monthBuffs ? [...state.player.monthBuffs] : [];
      const idx = list.findIndex((b) => b.name === buff.name);
      if (idx === -1) {
        list.push(rehydratePersistentBuff({ ...buff, stacks: amount }, state.player.realm));
      } else if (list[idx].canStack) {
        const merged = { ...list[idx], stacks: list[idx].stacks + amount };
        list[idx] = rehydratePersistentBuff(merged, state.player.realm);
      }
      state.player.monthBuffs = list;
    },
    /**
     * Apply the per-month decay step to all monthBuffs that declare a
     * `persistence.decayPerMonth`. Buffs whose stacks fall to zero or below
     * are removed.
     */
    decayPersistentBuffs: (state) => {
      if (!state.player.monthBuffs || state.player.monthBuffs.length === 0) return;
      const next: Buff[] = [];
      for (const buff of state.player.monthBuffs) {
        // Rehydrate first so the decay rule (and saved entry) reflects the
        // latest canonical config, not whatever was cached on disk.
        const rehydrated = rehydratePersistentBuff(buff, state.player.realm);
        const decay = rehydrated.persistence?.decayPerMonth ?? 0;
        if (decay <= 0) {
          next.push(rehydrated);
          continue;
        }
        const remaining = rehydrated.stacks - decay;
        if (remaining > 0) {
          next.push({ ...rehydrated, stacks: remaining });
        }
      }
      state.player = { ...state.player, monthBuffs: next };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(pillarExpanded, (state, { payload }) => {
      state.player.qi -= payload;
    });
    builder.addCase(attunementGemChanged, (state, { payload }) => {
      const slot = payload.slot;
      if (!slot) return;
      if (slot.kind === 'artefact') state.player.artefacts[slot.index ?? 0] = payload.next;
      else if (slot.kind === 'talisman') state.player.talismans[slot.index ?? 0] = payload.next;
      else if (slot.kind === 'flame') {
        const flames = getEquippedFlames(state.player);
        flames[slot.index ?? 0] = payload.next;
        Object.assign(state.player, flameEquipment(flames));
      } else state.player[slot.kind] = payload.next;
    });
    builder.addCase(replaceItemInEquipmentLoadoutsAction, (state, action) => {
      const { oldItem, newItem } = action.payload;
      const replaceIfMatch = (item: ItemDesc | undefined): ItemDesc | undefined =>
        item && itemsMatch(item, oldItem) ? newItem : item;

      const updatedLoadouts = (state.player.storedEquipmentLoadouts ?? []).map((loadout) => {
        const clothing = replaceIfMatch(loadout.equipment.clothing);
        const talismans = loadout.equipment.talismans.map(replaceIfMatch);
        const artefacts = loadout.equipment.artefacts.map(replaceIfMatch);
        const mount = replaceIfMatch(loadout.equipment.mount);
        const cauldron = replaceIfMatch(loadout.equipment.cauldron);
        const savedFlames = getEquippedFlames(loadout.equipment);
        const flames = savedFlames.map((item) => replaceIfMatch(item) ?? item);
        const equipmentChanged =
          clothing !== loadout.equipment.clothing ||
          talismans.some((item, index) => item !== loadout.equipment.talismans[index]) ||
          artefacts.some((item, index) => item !== loadout.equipment.artefacts[index]) ||
          mount !== loadout.equipment.mount ||
          cauldron !== loadout.equipment.cauldron ||
          flames.some((item, index) => item !== savedFlames[index]);

        if (!equipmentChanged) return loadout;

        const updatedLoadout: StoredEquipmentLoadout = {
          ...loadout,
          equipment: { clothing, talismans, artefacts, mount, cauldron, ...flameEquipment(flames) },
        };
        if (updatedLoadout.autoName) {
          updatedLoadout.name = generateEquipmentLoadoutName(updatedLoadout.equipment);
        }
        return updatedLoadout;
      });

      state.player.storedEquipmentLoadouts = updatedLoadouts;
      const currentLoadoutId = state.player.currentEquipmentLoadout?.id;
      if (currentLoadoutId) {
        const updatedCurrentLoadout = updatedLoadouts.find(
          (loadout) => loadout.id === currentLoadoutId,
        );
        if (updatedCurrentLoadout) {
          state.player.currentEquipmentLoadout = updatedCurrentLoadout;
        }
      }
    });
    builder.addCase(equipItemAction, (state, action) => {
      doUpdatePlayer(state, action.payload.player);

      // Re-clamp current HP against the new out-of-combat max HP after the
      // equipment swap. Without this, swapping from armor with a higher max
      // HP to armor with a lower max HP leaves `player.hp` above the new max
      // for one render frame, which used to make the HP bar visually overflow
      // (issue #7352). The HealthBar now clamps its visual fill percent too,
      // but the underlying stat should also stay consistent so downstream
      // consumers (events, combat start, etc.) see a valid HP value.
      // The clamp runs only when the caller supplied both required state
      // slices (the user-facing inventory/equipment flows do); programmatic
      // equip helpers that lack them leave the HP untouched and rely on the
      // HealthBar visual clamp.
      if (action.payload.breakthrough && action.payload.characters) {
        const newMaxHp = getOutOfCombatMaxHp(
          state.player,
          action.payload.characters,
          action.payload.breakthrough,
        );
        if (newMaxHp > 0 && state.player.hp > newMaxHp) {
          state.player.hp = newMaxHp;
        }
      }
    });
  },
});

export const {
  modifyStance,
  deleteStance,
  addTechnique,
  addTechniqueBatch,
  removeTechnique,
  increasePhysicalStat,
  increaseSocialStat,
  updateTechnique,
  updateCraftingTechnique,
  setActivityMasteries,
  toggleMasteryLock,
  toggleTechniqueFavourite,
  toggleHarmonyFavourite,
  toggleBasicCraftFavourite,
  updatePlayerState,
  updatePlayer,
  learnFormationGlyph,
  learnManual,
  addCraftingTechnique,
  addCraftingTechniqueBatch,
  removeCraftingTechnique,
  updateCraftingLoadout,
  updateCurrentStoredCraftingLoadout,
  changeCraftingLoadout,
  reorderCraftingLoadout,
  addNewCraftingLoadout,
  deleteCraftingLoadout,
  updateStanceNumSeen,
  setLastSeenCraftingLoadoutLength,
  updateCurrentStyle,
  deleteStoredStyle,
  changeStyle,
  reorderStyle,
  addNewStyle,
  updateCurrentAutoUseLoadout,
  changeAutoUseLoadout,
  addNewAutoUseLoadout,
  deleteAutoUseLoadout,
  reorderAutoUseLoadout,
  setAutoUseEnabled,
  updateCurrentCraftingAutoUseLoadout,
  changeCraftingAutoUseLoadout,
  addNewCraftingAutoUseLoadout,
  deleteCraftingAutoUseLoadout,
  reorderCraftingAutoUseLoadout,
  setCraftingAutoUseEnabled,
  updateCurrentEquipmentLoadout,
  reorderEquipmentLoadout,
  addNewEquipmentLoadout,
  deleteEquipmentLoadout,
  updateCurrentGardenLayout,
  addNewGardenLayout,
  changeGardenLayout,
  reorderGardenLayout,
  deleteGardenLayout,
  updateCurrentPillarLayout,
  addNewPillarLayout,
  changePillarLayout,
  reorderPillarLayout,
  deletePillarLayout,
  updatePlayerImage,
  updatePlayerCustomImagePath,
  updatePlayerCustomImages,
  addMonthBuffStacks,
  decayPersistentBuffs,
} = playerSlice.actions;

export default playerSlice.reducer;
