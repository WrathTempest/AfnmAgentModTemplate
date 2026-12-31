import { pillarBoardEdited } from '../pillarBoardAction';
import { getCorruptionName } from '../../util/itemCorruption';
import { attunementGemChanged } from '../attunementGemAction';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { itemMap } from '../../data/items/items';
import { unknownItem } from '../../data/items/unknownItem';
import { InventoryState, InventoryItemState } from '../../types/reduxState';
import { getGardenDeviceItemKey, getItemKey } from '../../util/itemMatching';
import { resolveDropHarmonyAugment } from '../../util/harmonyAugment';
import { equipItemAction } from '../equipAction';
import { battleArtLearned, battleSettled } from '../../battle/actions';

const initialState: InventoryState = {
  items: [],
  storage: [],
  recipes: [],
  money: 0,
  favour: 0,
  favoritedItems: [],
  favoritedSellItems: [],
  lockedCrystalKeys: [],
};

const getInventoryItemKey = (item: InventoryItemState): string =>
  itemMap[item.name]?.kind === 'device' ? getGardenDeviceItemKey(item) : getItemKey(item);

const favoriteItemOnAcquire = (
  state: InventoryState,
  item: InventoryItemState,
  itemKey: string,
) => {
  if (item.stacks <= 0 || !itemMap[item.name]?.autoFavoriteOnAcquire) return;
  state.favoritedItems ??= [];
  if (!state.favoritedItems.includes(itemKey)) state.favoritedItems.push(itemKey);
};

const mergeGardenDeviceStacks = (items: InventoryItemState[]): InventoryItemState[] => {
  const merged: InventoryItemState[] = [];
  const deviceStacks = new Map<string, InventoryItemState>();

  for (const item of items) {
    if (itemMap[item.name]?.kind !== 'device') {
      merged.push(item);
      continue;
    }

    const key = getInventoryItemKey(item);
    const existing = deviceStacks.get(key);
    if (existing) {
      existing.stacks += item.stacks;
    } else {
      const stack = { ...item };
      deviceStacks.set(key, stack);
      merged.push(stack);
    }
  }

  return merged;
};

export const doAddItem = (state: InventoryState, item: InventoryItemState) => {
  // Resolve the harmony augment first so the merge key reflects the item's final
  // form. A dropped item arrives with no augment (only dropQuality), so keying it
  // before resolution would never match an existing resolved stack and would push
  // a duplicate.
  const augment = resolveDropHarmonyAugment(item);
  const itemKey = getInventoryItemKey({ ...item, harmonyAugment: augment });
  const existing = state.items.find((e) => getInventoryItemKey(e) === itemKey);
  if (existing) {
    existing.stacks += item.stacks;
  } else {
    state.items.push({
      name: item.name,
      stacks: item.stacks,
      enchantment: item.enchantment
        ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
        : undefined,
      hiddenPotential: item.hiddenPotential,
      harmonyAugment: augment,
      attunements: item.attunements,
      corruption: getCorruptionName(item.corruption),
    });
  }
  favoriteItemOnAcquire(state, item, itemKey);
};

export const doAddItemBatch = (state: InventoryState, items: InventoryItemState[]) => {
  const map = new Map<string, InventoryItemState>();
  for (const item of state.items) {
    map.set(getInventoryItemKey(item), item);
  }

  for (const item of items) {
    const augment = resolveDropHarmonyAugment(item);
    const existing = map.get(getInventoryItemKey({ ...item, harmonyAugment: augment }));
    if (existing) {
      existing.stacks += item.stacks;
    } else {
      const itemState = {
        name: item.name,
        stacks: item.stacks,
        enchantment: item.enchantment
          ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
          : undefined,
        hiddenPotential: item.hiddenPotential,
        harmonyAugment: augment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
      };
      state.items.push(itemState);
      map.set(getInventoryItemKey(itemState), itemState);
    }
    favoriteItemOnAcquire(state, item, getInventoryItemKey({ ...item, harmonyAugment: augment }));
  }
};

export const doAddStorageItemBatch = (state: InventoryState, items: InventoryItemState[]) => {
  if (!state.storage) {
    state.storage = [];
  }

  const map = new Map<string, InventoryItemState>();
  for (const item of state.storage) {
    map.set(getInventoryItemKey(item), item);
  }

  for (const item of items) {
    const augment = resolveDropHarmonyAugment(item);
    const existing = map.get(getInventoryItemKey({ ...item, harmonyAugment: augment }));
    if (existing) {
      existing.stacks += item.stacks;
    } else {
      const itemState = {
        name: item.name,
        stacks: item.stacks,
        enchantment: item.enchantment
          ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
          : undefined,
        hiddenPotential: item.hiddenPotential,
        harmonyAugment: augment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
      };
      state.storage.push(itemState);
      map.set(getInventoryItemKey(itemState), itemState);
    }
  }
};

export const doRemoveItem = (state: InventoryState, item: InventoryItemState) => {
  const itemKey = getInventoryItemKey(item);
  const existing = state.items.find((e) => getInventoryItemKey(e) === itemKey);
  if (existing) {
    existing.stacks -= item.stacks;
    if (existing.stacks <= 0) {
      const idx = state.items.indexOf(existing);
      if (idx !== -1) {
        state.items.splice(idx, 1);
      }
    }
  }
};

export const doRemoveItemBatch = (state: InventoryState, items: InventoryItemState[]) => {
  const map = new Map<string, InventoryItemState>();
  for (const item of state.items) {
    map.set(getInventoryItemKey(item), item);
  }

  for (const item of items) {
    const existing = map.get(getInventoryItemKey(item));
    if (existing) {
      existing.stacks -= item.stacks;
    }
  }

  // Remove depleted stacks in-place (reverse iteration avoids index shifting)
  for (let i = state.items.length - 1; i >= 0; i--) {
    if (state.items[i].stacks <= 0) {
      state.items.splice(i, 1);
    }
  }
};

export const doRemoveStorageItemBatch = (state: InventoryState, items: InventoryItemState[]) => {
  if (!state.storage) {
    state.storage = [];
  }

  const map = new Map<string, InventoryItemState>();
  for (const item of state.storage) {
    map.set(getInventoryItemKey(item), item);
  }

  for (const item of items) {
    const existing = map.get(getInventoryItemKey(item));
    if (existing) {
      existing.stacks -= item.stacks;
    }
  }

  for (let i = state.storage.length - 1; i >= 0; i--) {
    if (state.storage[i].stacks <= 0) {
      state.storage.splice(i, 1);
    }
  }
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: initialState,
  reducers: {
    identifyRelicItem: (
      state,
      { payload }: PayloadAction<{
        changes: { previous: InventoryItemState; next: InventoryItemState }[];
        cost: number;
      }>,
    ) => {
      if (!Number.isSafeInteger(payload.cost) || payload.cost < 0 || state.money < payload.cost ||
        !payload.changes.length) return;
      const required = new Map<string, { item: InventoryItemState; count: number; results: Set<string> }>();
      for (const { previous, next } of payload.changes) {
        const key = getItemKey(previous);
        const entry = required.get(key) ?? { item: previous, count: 0, results: new Set<string>() };
        entry.count++;
        entry.results.add(getItemKey({ ...next, stacks: 1 }));
        required.set(key, entry);
      }
      for (const [key, entry] of required) {
        const held = state.items.find((item) => getItemKey(item) === key);
        if (!held || held.stacks < entry.count) return;
      }
      state.money -= payload.cost;
      for (const entry of required.values()) doRemoveItem(state, { ...entry.item, stacks: entry.count });
      doAddItemBatch(state, payload.changes.map(({ next }) => ({ ...next, stacks: 1 })));
      const transfer = (keys: string[]) => [...new Set(keys.flatMap((key) => {
        const entry = required.get(key);
        if (!entry) return [key];
        const stillHeld = state.items.some((item) => item.stacks > 0 && getItemKey(item) === key);
        return [...(stillHeld ? [key] : []), ...entry.results];
      }))];
      state.favoritedItems = transfer(state.favoritedItems ?? []);
      state.favoritedSellItems = transfer(state.favoritedSellItems ?? []);
    },
    addItem: (state, payload: PayloadAction<InventoryItemState>) => {
      doAddItem(state, payload.payload);
    },
    addItemBatch: (state, payload: PayloadAction<InventoryItemState[]>) => {
      doAddItemBatch(state, payload.payload);
    },
    addStorageItemBatch: (state, payload: PayloadAction<InventoryItemState[]>) => {
      doAddStorageItemBatch(state, payload.payload);
    },
    removeItem: (state, payload: PayloadAction<InventoryItemState>) => {
      doRemoveItem(state, payload.payload);
    },
    removeItemBatch: (state, payload: PayloadAction<InventoryItemState[]>) => {
      doRemoveItemBatch(state, payload.payload);
    },
    removeStorageItemBatch: (state, payload: PayloadAction<InventoryItemState[]>) => {
      doRemoveStorageItemBatch(state, payload.payload);
    },
    clearInventory: (state) => {
      state.items = [];
      state.storage = [];
      state.money = 0;
      state.favour = 0;
      state.recipes = [];
      state.favoritedItems = [];
      state.favoritedSellItems = [];
      state.lockedCrystalKeys = [];
    },
    clearInvalidItems: (state) => {
      state.items = state.items.filter((e) => itemMap[e.name] && e.name !== unknownItem.name);
    },
    addMoney: (state, payload: PayloadAction<number>) => {
      const newVal = state.money + payload.payload;
      if (!isNaN(newVal)) {
        state.money = newVal;
      }

      if (state.money < 0) {
        state.money = 0;
      }
    },
    removeMoney: (state, payload: PayloadAction<number>) => {
      const newVal = state.money - payload.payload;
      if (!isNaN(newVal)) {
        state.money = newVal;
      }

      if (state.money < 0) {
        state.money = 0;
      }
    },
    // Generic atomic inventory edit: applies any combination of item adds/removes
    // (inventory and storage) plus money/favour deltas in a single dispatch, so a
    // multi-part transaction lands as one state change instead of several. All
    // fields are optional; `money`/`favour` are deltas (negative to spend). Used
    // by anything that needs to commit a bundle of changes at once (e.g. the jade
    // cutter committing its whole cut when the results show).
    batchEditInventory: (
      state,
      payload: PayloadAction<{
        addItems?: InventoryItemState[];
        removeItems?: InventoryItemState[];
        addStorageItems?: InventoryItemState[];
        removeStorageItems?: InventoryItemState[];
        money?: number;
        favour?: number;
      }>,
    ) => {
      const { addItems, removeItems, addStorageItems, removeStorageItems, money, favour } =
        payload.payload;
      if (removeItems?.length) {
        doRemoveItemBatch(state, removeItems);
      }
      if (addItems?.length) {
        doAddItemBatch(state, addItems);
      }
      if (removeStorageItems?.length) {
        doRemoveStorageItemBatch(state, removeStorageItems);
      }
      if (addStorageItems?.length) {
        doAddStorageItemBatch(state, addStorageItems);
      }
      if (money !== undefined) {
        const newVal = state.money + money;
        if (!isNaN(newVal)) {
          state.money = newVal;
        }
        if (state.money < 0) {
          state.money = 0;
        }
      }
      if (favour !== undefined) {
        const newVal = state.favour + favour;
        if (!isNaN(newVal)) {
          state.favour = newVal;
        }
        if (state.favour < 0) {
          state.favour = 0;
        }
      }
    },
    addFavour: (state, payload: PayloadAction<number>) => {
      const newVal = state.favour + payload.payload;
      if (!isNaN(newVal)) {
        state.favour = newVal;
      }

      if (state.favour < 0) {
        state.favour = 0;
      }
    },
    removeFavour: (state, payload: PayloadAction<number>) => {
      const newVal = state.favour - payload.payload;
      if (!isNaN(newVal)) {
        state.favour = newVal;
      }

      if (state.favour < 0) {
        state.favour = 0;
      }
    },
    updateInventory: (state, payload: PayloadAction<InventoryState>) => {
      state.favour = payload.payload.favour;
      state.money = payload.payload.money;
      state.items = mergeGardenDeviceStacks(payload.payload.items);
      state.storage = mergeGardenDeviceStacks(payload.payload.storage ?? []);
      state.recipes = payload.payload.recipes;
      state.favoritedItems = payload.payload.favoritedItems ?? [];
      state.favoritedSellItems = payload.payload.favoritedSellItems ?? [];
      state.lockedCrystalKeys = payload.payload.lockedCrystalKeys ?? [];
    },
    addRecipe: (state, payload: PayloadAction<string>) => {
      if (state.recipes.find((e) => e.name === payload.payload)) {
        return;
      }

      state.recipes = [
        ...state.recipes,
        {
          name: payload.payload,
          basicDone: false,
          perfectDone: false,
          sublimeDone: false,
          basicCount: 0,
          perfectCount: 0,
          sublimeCount: 0,
        },
      ];
    },
    addRecipeBatch: (state, { payload }: PayloadAction<string[]>) => {
      const known = new Set(state.recipes.map((recipe) => recipe.name));
      for (const name of payload) {
        if (known.has(name)) continue;
        known.add(name);
        state.recipes.push({
          name,
          basicDone: false,
          perfectDone: false,
          sublimeDone: false,
          basicCount: 0,
          perfectCount: 0,
          sublimeCount: 0,
        });
      }
    },
    markRecipeBasicCompleted: (state, payload: PayloadAction<string>) => {
      state.recipes = state.recipes.map((e) =>
        e.name === payload.payload ? { ...e, basicDone: true } : e,
      );
    },
    markRecipePerfectCompleted: (state, payload: PayloadAction<string>) => {
      state.recipes = state.recipes.map((e) =>
        e.name === payload.payload ? { ...e, perfectDone: true } : e,
      );
    },
    markRecipeSublimeCompleted: (state, payload: PayloadAction<string>) => {
      state.recipes = state.recipes.map((e) =>
        e.name === payload.payload ? { ...e, sublimeDone: true } : e,
      );
    },
    markRecipeMade: (state, payload: PayloadAction<string>) => {
      state.recipes = state.recipes.map((e) =>
        e.name === payload.payload ? { ...e, basicCount: (e.basicCount ?? 0) + 1 } : e,
      );
    },
    markRecipePerfectMade: (state, payload: PayloadAction<string>) => {
      state.recipes = state.recipes.map((e) =>
        e.name === payload.payload ? { ...e, perfectCount: (e.perfectCount ?? 0) + 1 } : e,
      );
    },
    markRecipeSublimeMade: (state, payload: PayloadAction<string>) => {
      state.recipes = state.recipes.map((e) =>
        e.name === payload.payload ? { ...e, sublimeCount: (e.sublimeCount ?? 0) + 1 } : e,
      );
    },
    markRecipeBestResult: (
      state,
      payload: PayloadAction<{
        recipe: string;
        state: 'basic' | 'perfect' | 'sublime';
        result: number;
        completion?: number;
        production?: number;
      }>,
    ) => {
      const recipeIndex = state.recipes.findIndex((e) => e.name === payload.payload.recipe);
      if (recipeIndex === -1) {
        return;
      }

      const recipe = { ...state.recipes[recipeIndex] };
      const bestResult =
        (payload.payload.state === 'basic'
          ? recipe.basicBestResult
          : payload.payload.state === 'perfect'
            ? recipe.perfectBestResult
            : recipe.sublimeBestResult) || 0;

      const bestCompletion =
        (payload.payload.state === 'basic'
          ? recipe.basicBestCompletion
          : payload.payload.state === 'perfect'
            ? recipe.perfectBestCompletion
            : recipe.sublimeBestCompletion) || 0;

      const newPerfection = payload.payload.result;
      const newCompletion = payload.payload.completion ?? 0;
      recipe.savedProduction = Math.max(
        recipe.savedProduction ?? 0,
        payload.payload.production ?? 0,
      );

      const newBestPerfection = Math.max(bestResult, newPerfection);
      // Only update completion record when new perfection meets or exceeds the previous best
      const newBestCompletion =
        newPerfection >= bestResult ? Math.max(bestCompletion, newCompletion) : bestCompletion;

      if (payload.payload.state === 'basic') {
        recipe.basicBestResult = newBestPerfection;
        if (newBestCompletion > 0) recipe.basicBestCompletion = newBestCompletion;
      } else if (payload.payload.state === 'perfect') {
        recipe.perfectBestResult = newBestPerfection;
        if (newBestCompletion > 0) recipe.perfectBestCompletion = newBestCompletion;
      } else {
        recipe.sublimeBestResult = newBestPerfection;
        if (newBestCompletion > 0) recipe.sublimeBestCompletion = newBestCompletion;
      }

      state.recipes = state.recipes.map((e) => (e.name === payload.payload.recipe ? recipe : e));
    },
    toggleFavoriteItem: (state, payload: PayloadAction<string>) => {
      if (!state.favoritedItems) {
        state.favoritedItems = [];
      }
      const index = state.favoritedItems.indexOf(payload.payload);
      if (index === -1) {
        state.favoritedItems.push(payload.payload);
      } else {
        state.favoritedItems.splice(index, 1);
      }
    },
    setCrystalDustLock: (state, { payload }: PayloadAction<{ keys: string[]; locked: boolean }>) => {
      const keys = new Set(state.lockedCrystalKeys);
      for (const key of payload.keys) {
        if (payload.locked) keys.add(key);
        else keys.delete(key);
      }
      state.lockedCrystalKeys = [...keys];
    },
    toggleFavoriteSellItem: (state, payload: PayloadAction<string>) => {
      if (!state.favoritedSellItems) {
        state.favoritedSellItems = [];
      }
      const index = state.favoritedSellItems.indexOf(payload.payload);
      if (index === -1) {
        state.favoritedSellItems.push(payload.payload);
      } else {
        state.favoritedSellItems.splice(index, 1);
      }
    },
    setFavoriteItems: (state, payload: PayloadAction<string[]>) => {
      state.favoritedItems = [...new Set([...(state.favoritedItems ?? []), ...payload.payload])];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(pillarBoardEdited, (state, { payload }) => {
      if (payload.consumed.length) doRemoveItemBatch(state, payload.consumed);
      if (payload.returned.length) doAddItemBatch(state, payload.returned);
    });
    builder.addCase(attunementGemChanged, (state, { payload }) => {
      if (payload.consumed) doRemoveItem(state, payload.consumed);
      if (!payload.slot) {
        doRemoveItem(state, payload.previous);
        doAddItem(state, payload.next);
      }
      if (payload.extracted) doAddItem(state, payload.extracted);
      const previousKey = getItemKey(payload.previous);
      const nextKey = getItemKey(payload.next);
      const previousStillHeld = state.items.some((item) => item.stacks > 0 && getItemKey(item) === previousKey);
      const transferFavorite = (keys: string[]) => [...new Set(keys.flatMap((key) =>
        key !== previousKey ? [key] : previousStillHeld ? [previousKey, nextKey] : [nextKey],
      ))];
      state.favoritedItems = transferFavorite(state.favoritedItems ?? []);
      state.favoritedSellItems = transferFavorite(state.favoritedSellItems ?? []);
    });
    builder.addCase(battleArtLearned, (state, { payload }) => {
      doRemoveItem(state, { name: payload.crystal, stacks: payload.cost });
    });
    builder.addCase(battleSettled, (state, { payload }) => {
      doAddItemBatch(
        state,
        payload.rewards.items.map((item) => ({ ...item, stacks: item.stacks ?? 1 })),
      );
      state.money += payload.rewards.money ?? 0;
      state.favour += payload.rewards.favour ?? 0;
    });
    builder.addCase(equipItemAction, (state, action) => {
      if (action.payload.additionalUnequipped?.length) {
        doAddItemBatch(state, action.payload.additionalUnequipped);
      }
      if (action.payload.addToInventory) {
        doAddItem(state, action.payload.addToInventory);
      }
      if (action.payload.removeFromInventory) {
        doRemoveItem(state, action.payload.removeFromInventory);
      }
    });
  },
});

export const {
  identifyRelicItem,
  addItem,
  addItemBatch,
  clearInventory,
  clearInvalidItems,
  removeItem,
  addMoney,
  removeMoney,
  batchEditInventory,
  addFavour,
  removeFavour,
  updateInventory,
  addRecipe,
  addRecipeBatch,
  markRecipeBasicCompleted,
  markRecipePerfectCompleted,
  markRecipeMade,
  markRecipePerfectMade,
  addStorageItemBatch,
  removeItemBatch,
  removeStorageItemBatch,
  markRecipeSublimeCompleted,
  markRecipeSublimeMade,
  markRecipeBestResult,
  toggleFavoriteItem,
  toggleFavoriteSellItem,
  setCrystalDustLock,
  setFavoriteItems,
} = inventorySlice.actions;

export default inventorySlice.reducer;
