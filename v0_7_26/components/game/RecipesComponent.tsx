import { addMetric, maxMetric } from '../../util/playerMetrics';
import { getEquippedFlames } from '../../util/equippedFlames';
import { applyProduction } from '../../util/craftingUtils';
import { cssVariableStyle } from '../../util/inlineStyles';
import { CallMade, Close, LockOutlined } from '@mui/icons-material';
import { Box, Chip, IconButton, Typography, Tab } from '@mui/material';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GroupedVirtuosoHandle } from 'react-virtuoso';
import { itemMap } from '../../data/items/items';
import { recipeListItem } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { batch } from '../../store/batch';
import { initCrafting } from '../../store/slices/crafting/craftingSlice';
import { setManifestationEmpathyCompanionCooldown } from '../../store/slices/breakthroughSlice';
import {
  buildEmpathyPresenceCrafting,
  getManifestationVisuals,
} from '../../data/manifestation/manifestationBuffs';
import {
  ASPECT_MAX,
  EMPATHY_COMPANION_COOLDOWN_MONTHS,
  EMPATHY_COMPANION_TRIGGER_CHANCE,
} from '../../data/life/manifestationAspects';
import {
  getBonusAndChance,
  calcPerfectionStacks,
  calcPerfectionStacksRange,
  getCraftDaysForCompletion,
  getBulkCraftDaysForCompletion,
} from '../../util/craftingUtils';
import {
  batchEditInventory,
  removeItem,
  removeMoney,
  removeStorageItemBatch,
} from '../../store/slices/inventorySlice';
import {
  countIngredientAcrossVariants,
  countIngredientAcrossVariantsDetailed,
  removeIngredientAcrossVariants,
} from '../../util/ingredientVariants';
import { formatNumber } from '../../util/formatNumber';
import { Item, ItemDesc, RecipeItem, itemKinds } from '../../types/item';
import { RecipeHarmonyType } from '../../types/crafting';
import { z } from 'zod';
import { useGameFlow } from '../../mcp/useGameFlow';
import { defineGameFlow } from '../../mcp/gameFlows';
import { getUnlockedHarmonies } from '../../harmony';
import {
  filterEffectiveHarmonies,
  itemKindHasHarmonyStat,
  rollDropHarmony,
} from '../../util/harmonyAugment';
import { HarmonySelectDialog } from './recipes/HarmonySelectDialog';
import { Realm, realmScaling, realmToName, realms } from '../../types/realm';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { deriveRecipeDifficulty } from '../../util/deriveRecipeDifficulty';
import { RealmGroupHeader } from './RealmGroupHeader';
import { usePlaySfx } from '../audio/usePlaySfx';
import {
  setRecipeFilter,
  setPinnedRecipes,
  removePinnedReforgeItem,
} from '../../store/slices/characterUiPreferencesSlice';
import { groupRecipes } from '../../util/groupItems';
import { advanceDays } from '../../store/slices/calendarSlice';
import { recordManifestationConsumption } from '../../store/slices/manifestation/recordManifestationConsumption';
import { getRealmQi, attemptAddQi } from '../../util/getMaxQi';
import { getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import { updatePlayer } from '../../store/slices/playerSlice';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import { fuzzyMatch } from '../../util/fuzzyMatch';
import { limitedStringify, realmFilterSkipKeys } from '../../util/limitedStringify';
import {
  collectPassiveSearchText,
  collectRecipeOutputPassiveSearchText,
} from '../../util/passiveSearchText';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { GameDialogDepthContext } from './GameDialogDepthContext';
import { useGameFlags } from '../hooks/useGameFlags';
import GestureGroupedVirtuoso from '../mui/GestureGroupedVirtuoso';
import {
  recipePerfectionEffect,
  supportsInstantSublimeCraft,
  supportsSublimeCraft,
} from '../../util/recipePerfectionEffect';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { pathOfSublimeCraftingComplete } from '../../data/quests/pathOfSublimeCrafting';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { isAtOrAboveCraftSkillCap, isRecipeUnderCap } from '../../util/getCraftSkillCap';
import { questMap } from '../../data/quests/quests';
import { getQuestRecipeNames } from '../../util/questRecipeNames';
import { useControllerActions } from '../controller/useControllerActions';
import { controllerTargets } from '../controller/controllerDom';

import RecipeDetails from './recipes/RecipeDetails';
import RecipeRow from './recipes/RecipeRow';
import RecipeFilters from './recipes/RecipeFilters';
import InstantCraftDialog from './recipes/InstantCraftDialog';
import BulkInstantCraftDialog, { BulkInstantCraftType } from './recipes/BulkInstantCraftDialog';
import RecipeCraftButtons from './recipes/RecipeCraftButtons';
import { t } from '../../util/translation';
import { CRAFT_QI_MULTIPLIERS } from '../../util/craftQiMultipliers';
import { itemKindPluralToName } from '../../types/item';
import {
  buildUpgradeResultItem,
  buildReforgeResultItem,
  deriveUpgradeRequirements,
  deriveReforgeRequirements,
  getUpgradeMap,
} from '../../screens/reforge/equipmentUpgradeUtils';
import {
  isPinnedReforgeItemObsolete,
  shouldShowPinnedUpgradeRow,
} from '../../screens/reforge/reforgePinUtils';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { TooltipLine } from '../tooltip/TooltipLine';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { GameIconButton } from '../mui/GameIconButton';

import ItemComponent from './ItemComponent';
import { getFullItem } from '../../util/getFullItem';
import { getRecipeDisplayItem } from '../../util/recipeDisplayItem';
import type { RecipesComponentProps } from '../../types/components';

export const RecipesComponent: React.FC<RecipesComponentProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  // Inherit the enclosing GameDialog's effective keybinding priority so the
  // arrow-key scope shares the dialog's priority, including explicit overrides.
  // Outside of any GameDialog, fall back to the historical 0.1 priority.
  const dialogKeybindingPriority = useContext(GameDialogDepthContext)?.priority;

  const virtuosoRef = useRef<GroupedVirtuosoHandle>(null);
  const navigationRef = useRef<HTMLDivElement>(null);
  useControllerActions(navigationRef, {
    move: (direction) => {
      const root = navigationRef.current;
      const current = root?.querySelector<HTMLElement>('[data-controller-focus="true"]');
      if (!root || !current) return false;
      const result = current.closest<HTMLElement>('[data-controller-recipe-result]');
      const fromList =
        direction === 'right' && current.closest('[data-controller-region="recipe-list"]');
      const fromOutput = direction === 'down' && result && current.matches('.virtuoso-item');
      const toList = direction === 'left' && current.dataset.controllerKey === 'recipe-begin-craft';
      if (!fromList && !fromOutput && !toList) return false;
      const targets = controllerTargets(root);
      const target = toList
        ? (targets.find((element) => element.dataset.controllerSelected === 'true') ??
          targets.find((element) => element.closest('[data-controller-region="recipe-list"]')))
        : ((fromOutput
            ? targets.find(
                (element) =>
                  element.dataset.controllerKey ===
                  `recipe-instant-${result?.dataset.controllerRecipeResult}`,
              )
            : undefined) ??
          targets.find((element) => element.dataset.controllerKey === 'recipe-begin-craft'));
      return target ?? false;
    },
  });

  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const characters = useSelector((state: RootState) => state.characters);
  const { flags } = useGameFlags();
  const questsState = useSelector((state: RootState) => state.quests);
  const recipeFilters = useSelector(
    (state: RootState) => state.characterUiPreferences.recipeFilters,
  );

  const hideCompleted = recipeFilters.hideCompleted;
  const hideLowerRealm = recipeFilters.hideLowerRealm;
  const showOnlyCraftable = recipeFilters.showOnlyCraftable;
  const hideNoCraftSkill = recipeFilters.hideNoCraftSkill;
  const recipeFilter = recipeFilters.recipeFilter;
  const storedSelected = recipeFilters.selectedRecipe;
  const storedBreadcrumb = recipeFilters.recipeBreadcrumb ?? [];
  const pinnedRecipes = recipeFilters.pinnedRecipes;
  const category = recipeFilters.category;
  const quickAccessItemNames = useMemo(
    () =>
      new Set(
        [
          ...(player.quickAccess ?? []),
          ...(player.currentAutoUseLoadout?.slots ?? []).map((slot) => slot.item),
          ...(player.craftingQuickAccess ?? []),
          ...(player.currentCraftingAutoUseLoadout?.slots ?? []).map((slot) => slot.item),
        ].filter((itemName): itemName is string => itemName !== undefined),
      ),
    [
      player.quickAccess,
      player.currentAutoUseLoadout,
      player.craftingQuickAccess,
      player.currentCraftingAutoUseLoadout,
    ],
  );
  const recipeMatchesQuickAccess = (recipe: RecipeItem) =>
    [recipe.baseItem, recipe.perfectItem, recipe.sublimeItem].some(
      (item) => item && quickAccessItemNames.has(item.name),
    );
  const realmFilter = recipeFilters.realmFilter ?? 'all';
  const pinnedReforgeItems =
    useSelector((state: RootState) => state.characterUiPreferences.pinnedReforgeItems) ?? [];

  // Auto-remove pins whose item has been taken to the max: a reforge pin whose
  // matching item is fully reforged (no hidden potential left), or an upgrade pin
  // whose item can no longer be upgraded. Otherwise the pin lingers forever,
  // still highlighting its materials in shops.
  useEffect(() => {
    const candidates = [
      ...inventory.items,
      player.cauldron,
      player.clothing,
      player.mount,
      ...getEquippedFlames(player),
      ...player.artefacts,
      ...player.talismans,
    ];
    const upgradeMap = getUpgradeMap();
    for (const pin of pinnedReforgeItems) {
      if (isPinnedReforgeItemObsolete(pin, candidates, upgradeMap)) {
        dispatch(removePinnedReforgeItem(pin));
      }
    }
  }, [pinnedReforgeItems, inventory.items, player, dispatch]);

  const [selected, setSelectedInternal] = useState<RecipeItem | undefined>(undefined);

  const allRecipes: RecipeItem[] = inventory.recipes
    .map((e): RecipeItem | undefined => {
      const recipe = itemMap[e.name];
      if (!recipe || recipe.kind !== 'recipe') {
        return undefined;
      }

      return {
        ...recipe,
        disableInstantCraft:
          recipe.disableInstantCraft &&
          (!recipe.instantCraftUnlockFlag || flags[recipe.instantCraftUnlockFlag] !== 1),
        craftComplete: e.basicDone,
        perfectCraftComplete: e.perfectDone,
        sublimeCraftComplete: e.sublimeDone,
        craftNum: e.basicCount,
        perfectNum: e.perfectCount,
        sublimeNum: e.sublimeCount,
        basicBestResult: e.basicBestResult,
        perfectBestResult: e.perfectBestResult,
        sublimeBestResult: e.sublimeBestResult,
        basicBestCompletion: e.basicBestCompletion,
        perfectBestCompletion: e.perfectBestCompletion,
        sublimeBestCompletion: e.sublimeBestCompletion,
        savedProduction: e.savedProduction,
      };
    })
    .filter((e): e is RecipeItem => Boolean(e?.baseItem));

  const hasQuickAccessRecipes = allRecipes.some(recipeMatchesQuickAccess);

  const availableRealmOptions = useMemo(() => {
    const recipeRealms = new Set<Realm>();
    for (const recipe of allRecipes) {
      recipeRealms.add(recipe.realm as Realm);
    }

    return realms.filter((realm) => recipeRealms.has(realm));
  }, [allRecipes]);

  const recipes = allRecipes.filter((e) => {
    if (
      hideCompleted &&
      e.craftComplete &&
      e.perfectCraftComplete &&
      (!e.sublimeItem || e.sublimeCraftComplete || flags[pathOfSublimeCraftingComplete] !== 1)
    ) {
      return false;
    }

    if (hideLowerRealm && e.realm !== player.realm) {
      return false;
    }

    if (realmFilter !== 'all' && e.realm !== realmFilter) {
      return false;
    }

    if (showOnlyCraftable) {
      const hasAllIngredients = e.ingredients.every((ingredient) => {
        // Count across the base + + + S variants so the "craftable" filter
        // shows recipes whose only missing ingredient is the base form of an
        // item the player actually has a higher tier of (issue #8014).
        const total = countIngredientAcrossVariants(inventory, ingredient.item.name);
        return total >= ingredient.quantity;
      });

      if (!hasAllIngredients) {
        return false;
      }
    }

    if (hideNoCraftSkill) {
      const recipeUnderCap = isRecipeUnderCap(
        e.realm as Realm,
        e.realmProgress,
        player.socialStats.craftskill,
      );

      if (!recipeUnderCap) {
        return false;
      }
    }

    if (
      recipeFilter &&
      !fuzzyMatch(
        (
          limitedStringify(e, 4, realmFilterSkipKeys) +
          ' ' +
          collectPassiveSearchText(e) +
          ' ' +
          collectRecipeOutputPassiveSearchText(e)
        ).toLowerCase(),
        recipeFilter.toLowerCase(),
      )
    ) {
      return false;
    }

    return true;
  });

  const questRecipeNames = useMemo(
    () => getQuestRecipeNames(questsState.quests, flags, questMap),
    [questsState.quests, flags],
  );

  const groupRecipesForCategory = (categoryFilter: typeof category) =>
    categoryFilter === 'quick-access'
      ? groupRecipes(recipes.filter(recipeMatchesQuickAccess), player.realm, 'all', pinnedRecipes)
      : groupRecipes(recipes, player.realm, categoryFilter, pinnedRecipes);

  const groupedRecipes = groupRecipesForCategory(category);

  const breadcrumb = useMemo(
    () =>
      storedBreadcrumb
        .map((name) => allRecipes.find((r) => r.name === name))
        .filter((r): r is RecipeItem => !!r),
    [storedBreadcrumb, allRecipes],
  );

  const setSelected = (recipe: RecipeItem | undefined, extendBreadcrumb = false) => {
    if (extendBreadcrumb && selected) {
      dispatch(
        setRecipeFilter({
          filterKey: 'recipeBreadcrumb',
          value: [...storedBreadcrumb, selected.name],
        }),
      );
    }
    setSelectedInternal(recipe);
    dispatch(
      setRecipeFilter({
        filterKey: 'selectedRecipe',
        value: recipe ? recipe.name : '',
      }),
    );
  };

  const clearBreadcrumb = () => {
    if (storedBreadcrumb.length > 0) {
      dispatch(setRecipeFilter({ filterKey: 'recipeBreadcrumb', value: [] }));
    }
  };

  const navigateBreadcrumb = (index: number) => {
    if (index < 0 || index >= storedBreadcrumb.length) return;
    const targetName = storedBreadcrumb[index];
    const targetRecipe = allRecipes.find((r) => r.name === targetName);
    dispatch(
      setRecipeFilter({
        filterKey: 'recipeBreadcrumb',
        value: storedBreadcrumb.slice(0, index),
      }),
    );
    setSelectedInternal(targetRecipe);
    dispatch(
      setRecipeFilter({
        filterKey: 'selectedRecipe',
        value: targetName,
      }),
    );
    const listIndex = groupedRecipes.items.findIndex((r) => r.name === targetName);
    if (listIndex >= 0) {
      virtuosoRef.current?.scrollToIndex({
        index: listIndex,
        align: 'center',
        behavior: 'smooth',
      });
    }
    playSfx('Learn');
  };

  // Result of an instant craft run. Time only advances once the result dialog
  // is closed (`daysToAdvance`), so the craft results are shown before any
  // month-end popups triggered by the passing days.
  const [instantCraft, setInstantCraft] = useState<
    | {
        items: Item[];
        qiChangeResult: { added: number; lost: number };
        refundedMaterials?: ItemDesc[];
        daysToAdvance: number;
      }
    | undefined
  >(undefined);

  // State for the bulk instant craft confirmation dialog. When set, the dialog
  // is open and lets the player pick a count up to `maxCount` (auto-limited by
  // the available ingredients and any per-craft spirit stone cost).
  const [bulkCraft, setBulkCraft] = useState<
    | {
        craftType: BulkInstantCraftType;
        maxCount: number;
        item: Item;
        tierTitle: string;
        previewItems?: Item[];
        harmony?: RecipeHarmonyType;
        producesRange?: { min: number; max: number };
        getDaysForCount: (count: number) => number;
      }
    | undefined
  >(undefined);

  const [harmonySelectOpen, setHarmonySelectOpen] = useState(false);

  useEffect(() => {
    setSelectedInternal(allRecipes.find((e) => e.name === storedSelected));
  }, []);

  const categories = new Set<string>();
  for (const recipe of recipes) {
    // Use baseItem when perfectItem is missing (defensive against broken/modded
    // recipe data so we don't crash while populating the category tabs).
    const categoryItem = getRecipeDisplayItem(recipe);
    if (categoryItem) {
      categories.add(categoryItem.kind);
    }
  }

  const getCraftSettings = (selected: RecipeItem | undefined) => {
    // Calculate shared variables that are needed in multiple places
    let days = 0;
    let baseDays = 0;
    let perfectionEffect: 'stacks' | 'quality' | 'none' = 'none';
    let canSublime = false;

    if (selected) {
      const recipeDaysOverride = selected.baseDaysOverrideAfterFlag;
      const daysAfterFlag =
        recipeDaysOverride && flags[recipeDaysOverride.flag] === 1
          ? recipeDaysOverride.value
          : undefined;
      baseDays =
        daysAfterFlag ?? props.baseDaysOverride ?? Math.floor(realmScaling[selected.realm]);
      if (props.roomName) {
        baseDays = Math.ceil(baseDays * 0.5);
      }

      // The day advance moves from Begin Craft to Craft Completion so the
      // speedup reflects what the player actually achieves in this craft.
      // `days` (below) is what the Begin Craft button shows and what the
      // instant-craft dialog advances when the player closes it; `baseDays`
      // is what gets captured by `initCrafting` and re-priced against this
      // craft's completion percentage when the player returns.
      const recipeStats = deriveRecipeDifficulty(selected, flags);
      const bestCompletion = Math.max(
        selected.basicBestCompletion ?? 0,
        selected.perfectBestCompletion ?? 0,
        selected.sublimeBestCompletion ?? 0,
      );
      days = getCraftDaysForCompletion(baseDays, bestCompletion, recipeStats.completion);

      const recipeItem = selected.perfectItem;
      perfectionEffect =
        selected.perfectionEffectOverride ??
        (recipeItem?.kind ? recipePerfectionEffect[recipeItem.kind] : 'none');
      if (perfectionEffect === 'stacks' && recipeItem?.stacks === 1) {
        perfectionEffect = 'none';
      }

      canSublime =
        selected.forceSublimeCrafting === true ||
        (flags[pathOfSublimeCraftingComplete] === 1 && supportsSublimeCraft(selected));
    }

    return { days, baseDays, perfectionEffect, canSublime };
  };
  const { days, baseDays, perfectionEffect, canSublime } = getCraftSettings(selected);

  // Shared logic for begin craft buttons. For sublime crafts, `harmony` is the
  // player's chosen harmony (see handleBeginCraft, which opens the picker first).
  const doBeginCraft = (isSublime: boolean, harmony?: RecipeHarmonyType, recipe = selected) => {
    const selected = recipe;
    if (!selected) return;
    const { baseDays, perfectionEffect } = getCraftSettings(selected);
    const selectedHarmony = isSublime ? (selected?.harmonyTypeOverride ?? harmony) : undefined;
    // Day advance moves to Craft Completion (issue #8867): the speedup is now
    // priced against the completion percentage the player achieves in this
    // craft, not their previous best. We capture `baseDays` (the pre-speedup
    // day cost) here and `CraftCompleteDialog` re-prices it on the way out.
    if (props.craftingCost) {
      dispatch(removeMoney(props.craftingCost));
    }

    const craftingEntity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      undefined,
      flags,
    );
    if (props.craftingBuffs) {
      craftingEntity.buffs.push(...props.craftingBuffs);
    }

    // Manifestation empathy companion. When the linked lifeform's empathy is
    // filled it has a chance to lend its presence to a craft in the Furnace
    // Pavilion, applying a cooldown once it joins so it does not assist every
    // craft. Distance to the wandering manifestation is intentionally ignored.
    const manifestation = breakthrough.lifeFlourishing?.manifestation;
    if (
      manifestation &&
      manifestation.empathy >= ASPECT_MAX &&
      manifestation.empathyCompanionCooldown <= 0 &&
      Math.random() < EMPATHY_COMPANION_TRIGGER_CHANCE
    ) {
      const visuals = getManifestationVisuals(breakthrough.lifeFlourishing);
      if (visuals) {
        craftingEntity.buffs.push(buildEmpathyPresenceCrafting(visuals));
        dispatch(setManifestationEmpathyCompanionCooldown(EMPATHY_COMPANION_COOLDOWN_MONTHS));
      }
    }

    dispatch(
      initCrafting({
        player: craftingEntity,
        recipe: {
          ...selected!,
          sublimeItem: isSublime ? selected?.sublimeItem : undefined,
          isSublimeCraft: isSublime,
          canOvercraft: isSublime && perfectionEffect !== 'none',
        },
        gameFlags: flags,
        recipeStatsOverride: selectedHarmony ? { harmonyType: selectedHarmony } : undefined,
        baseDays,
        inCraftingRoom: props.roomName !== undefined,
      }),
    );

    for (const ingredient of selected!.ingredients) {
      // Use the variant-aware helper so the player can satisfy a requirement
      // using the + or S variant of the ingredient when the base is missing.
      const itemsToRemove = removeIngredientAcrossVariants(
        inventory,
        ingredient.item.name,
        ingredient.quantity,
      );

      // Process removals
      for (const removal of itemsToRemove) {
        if (removal.source === 'inventory') {
          dispatch(removeItem(removal.item));
        } else if (removal.source === 'storage') {
          dispatch(removeStorageItemBatch([removal.item]));
        }
      }
      dispatch(recordManifestationConsumption(ingredient.item.name, ingredient.quantity));
    }

    playSfx('Confirm');
  };

  // Once harmony crafting is unlocked every craft goes through the picker,
  // which lists the available harmonies plus a basic craft option at the end.
  // Recipes with a hardcoded harmony (e.g. sublime tutorial recipes) list only
  // that harmony. Before it is unlocked the craft runs immediately.
  const handleBeginCraft = (isSublime: boolean) => {
    if (isSublime) {
      setHarmonySelectOpen(true);
      return;
    }
    doBeginCraft(false);
  };

  // Variant-aware ingredient count split by inventory and storage (issue #11036).
  const getTotalItemCount = (itemName: string) =>
    countIngredientAcrossVariantsDetailed(inventory, itemName);

  // Shared disabled state for buttons. Tracks the specific reason so the
  // recipe view can communicate to the player why the Begin Craft buttons
  // are unavailable (missing ingredients, empty crafting loadout, or not
  // enough spirit stones to pay for the room cost).
  // `reason` is the full tooltip sentence, `label` the short parenthetical the
  // craft button appends so the player sees why it is disabled without hovering.
  const disabledState: { reason: string; label: string } | undefined = (() => {
    if (selected?.ingredients.find((e) => getTotalItemCount(e.item.name).totalCount < e.quantity)) {
      return {
        reason: t('You do not have enough ingredients to begin this craft.'),
        label: t('Missing Ingredients'),
      };
    }
    if (player.craftingLoadout.length === 0) {
      return {
        reason: t('You have no crafting actions in your loadout.'),
        label: t('No Crafting Actions Set'),
      };
    }
    if (props.craftingCost && inventory.money < props.craftingCost) {
      return {
        reason: t(
          'You do not have enough spirit stones. This craft costs <num>{cost}</num> spirit stones (held: <num>{held}</num>).',
          {
            cost: formatNumber(props.craftingCost),
            held: formatNumber(inventory.money),
          },
        ),
        label: t('Not Enough Spirit Stones'),
      };
    }
    return undefined;
  })();
  const disabledReason = disabledState?.reason;
  const disabledLabel = disabledState?.label;
  const isButtonDisabled = disabledState !== undefined;

  // Shared logic for instant craft buttons. Runs the craft `count` times,
  // re-reading player/inventory from the store on each iteration so subsequent
  // crafts see the updated state. The full result dialog is only shown for a
  // single craft; bulk runs stay quiet so the player is not spammed with
  // repeat dialogs.
  const handleInstantCraft = (
    craftType: 'basic' | 'perfect' | 'sublime',
    count: number = 1,
    previewHarmony?: RecipeHarmonyType,
    getDaysForCount?: (count: number) => number,
    recipe = selected,
  ) => {
    const selected = recipe;
    const { days, perfectionEffect, canSublime } = getCraftSettings(selected);
    if (!selected || selected.disableInstantCraft) return;
    if (craftType === 'sublime' && !supportsInstantSublimeCraft(selected)) return;
    if (count <= 0) return;

    let baseResult: Item;
    let qiMultiplier: number;
    let canInstantCraft: boolean;
    let perfectionBonus = 0;

    // Check if player's craft skill is at or above the cap for THIS RECIPE's realm
    const atOrAboveRecipeCap = isAtOrAboveCraftSkillCap(
      player.socialStats.craftskill,
      selected.realm as Realm,
      selected.realmProgress,
    );

    switch (craftType) {
      case 'basic':
        baseResult = selected.baseItem;
        qiMultiplier = CRAFT_QI_MULTIPLIERS.basic;
        // Can instant craft if completed at least once, OR if player's craft skill is at/above this recipe's cap
        canInstantCraft =
          (selected.craftNum ? selected.craftNum >= 1 : false) || atOrAboveRecipeCap;
        break;
      case 'perfect':
        baseResult = selected.perfectItem;
        qiMultiplier = CRAFT_QI_MULTIPLIERS.perfect;
        // Can instant craft if completed at least once, OR if player's craft skill is at/above this recipe's cap
        canInstantCraft =
          (selected.perfectNum ? selected.perfectNum >= 1 : false) || atOrAboveRecipeCap;
        perfectionBonus = 1;
        break;
      case 'sublime':
        baseResult = selected.sublimeItem!;
        qiMultiplier = CRAFT_QI_MULTIPLIERS.sublime;
        // Sublime always requires manual completion first
        canInstantCraft = selected.sublimeNum ? selected.sublimeNum >= 1 : false;
        perfectionBonus = 2;
        break;
    }

    if (!canInstantCraft || !baseResult) return;

    const hasPreviousCompletion =
      craftType === 'basic'
        ? (selected.craftNum ?? 0) >= 1
        : craftType === 'perfect'
          ? (selected.perfectNum ?? 0) >= 1
          : (selected.sublimeNum ?? 0) >= 1;

    // Simulate every craft up front (pure computation, no dispatches),
    // accumulating the produced items (merged per quality tier) and material
    // refunds, then apply the totals to the store in a single pass below.
    const recipeStats = deriveRecipeDifficulty(selected, flags);
    const craftedItems: Item[] = [];
    let craftedStars = 0;
    const refundedMaterials: ItemDesc[] = [];

    const bestCompletion =
      craftType === 'basic'
        ? (selected.basicBestCompletion ?? 0)
        : craftType === 'perfect'
          ? (selected.perfectBestCompletion ?? 0)
          : (selected.sublimeBestCompletion ?? 0);

    const production = Math.max(
      getPlayerCraftingEntity().stats.production ?? 0,
      selected.savedProduction ?? 0,
    );

    // Instant/bulk crafts don't prompt for a harmony, so pick one for the batch.
    // When only one harmony grants this item anything, the manual craft would
    // only ever offer that one, so use it rather than rolling at random.
    const harmonyOptions = filterEffectiveHarmonies(
      baseResult,
      selected.harmonyTypeOverride ? [selected.harmonyTypeOverride] : getUnlockedHarmonies(flags),
    );
    const instantHarmony =
      previewHarmony ??
      (harmonyOptions.length === 1 ? harmonyOptions[0] : rollDropHarmony(baseResult));
    for (let iteration = 0; iteration < count; iteration++) {
      const newItem = { ...baseResult };

      // Apply perfection effects for non-basic crafts
      // BUT ONLY if the player has completed this craft type before (has best result data)
      // If unlocked via skill cap only (no completions), produce default version with no bonuses
      if (craftType !== 'basic' && hasPreviousCompletion) {
        const averageBestScore = getBonusAndChance(
          craftType === 'perfect'
            ? (selected.perfectBestResult ?? 0)
            : (selected.sublimeBestResult ?? 0),
          recipeStats.perfection,
        );

        const perfectionRoll = (Math.random() + Math.random()) * 0.5;
        const perfectionSuccess =
          averageBestScore.guaranteed + (perfectionRoll < averageBestScore.bonusChance ? 1 : 0);

        if (perfectionEffect === 'stacks') {
          newItem.stacks = calcPerfectionStacks(newItem.stacks, perfectionSuccess, perfectionBonus);
        } else if (perfectionEffect === 'quality' && craftType === 'sublime') {
          const quality = perfectionSuccess - perfectionBonus;
          craftedStars += Math.max(0, quality);
          newItem.harmonyAugment = quality > 0 ? { type: instantHarmony, quality } : undefined;
        }
      }

      newItem.stacks = applyProduction(baseResult.stacks, production, newItem.stacks);

      const existingResult = craftedItems.find(
        (e) =>
          e.harmonyAugment?.quality === newItem.harmonyAugment?.quality &&
          e.harmonyAugment?.type === newItem.harmonyAugment?.type,
      );
      if (existingResult) {
        existingResult.stacks += newItem.stacks;
      } else {
        craftedItems.push(newItem);
      }

      // Calculate material refunds for instant crafts using saved best completion
      // Only applies if the recipe can be sublimed (isSublimeCraft)
      if (hasPreviousCompletion && canSublime && perfectionEffect !== 'none') {
        const averageBestCompletionScore = getBonusAndChance(
          bestCompletion,
          recipeStats.completion,
        );

        const completionRoll = (Math.random() + Math.random()) * 0.5;
        const completionSuccess =
          averageBestCompletionScore.guaranteed +
          (completionRoll < averageBestCompletionScore.bonusChance ? 1 : 0);

        if (completionSuccess > 1) {
          const refundPercentage = Math.max(0, Math.min((completionSuccess - 1) * 20, 80));

          const totalIngredients = selected.ingredients.reduce((sum, ingredient) => {
            return sum + ingredient.quantity;
          }, 0);

          const refundStacks = Math.floor((totalIngredients * refundPercentage) / 100);
          const ingredients: ItemDesc[] = [];
          selected.ingredients.forEach((ingredient) => {
            for (let i = 0; i < ingredient.quantity; i++) {
              ingredients.push({ ...ingredient.item, stacks: 1 });
            }
          });

          for (let i = 0; i < refundStacks; i++) {
            const randomIndex = Math.floor(Math.random() * ingredients.length);
            const item = ingredients[randomIndex];
            ingredients.splice(randomIndex, 1);

            if (!item) continue;

            const existingRefund = refundedMaterials.find((e) => e.name === item.name);
            if (existingRefund) {
              existingRefund.stacks = (existingRefund.stacks ?? 1) + (item.stacks ?? 1);
              continue;
            }

            refundedMaterials.push({ ...item });
          }
        }
      }
    }

    // Apply the simulated results. Qi is granted as one lump sum so the cap
    // is respected across the whole batch; the absorption multiplier is read
    // once from the pre-craft player.
    const qiReward = Math.floor(
      getRealmQi(selected.realm as Realm, 'Early') *
        qiMultiplier *
        getQiAbsorptionMultiplier(player, breakthrough),
    );

    const newPlayer = { ...player };
    const qiChangeResult = attemptAddQi(qiReward * count, newPlayer);

    const inventoryItemsToRemove: { name: string; stacks: number }[] = [];
    const storageItemsToRemove: { name: string; stacks: number }[] = [];
    const manifestationConsumption: { itemName: string; amount: number }[] = [];
    for (const ingredient of selected.ingredients) {
      // Use the variant-aware helper so bulk instant crafts also accept the +
      // and S variants of an ingredient when the base is insufficient.
      const itemsToRemove = removeIngredientAcrossVariants(
        inventory,
        ingredient.item.name,
        ingredient.quantity * count,
      );

      for (const removal of itemsToRemove) {
        if (removal.source === 'inventory') {
          inventoryItemsToRemove.push(removal.item);
        } else if (removal.source === 'storage') {
          storageItemsToRemove.push(removal.item);
        }
      }
      manifestationConsumption.push({
        itemName: ingredient.item.name,
        amount: ingredient.quantity * count,
      });
    }

    dispatch(
      batch((batchDispatch) => {
        batchDispatch(updatePlayer(newPlayer));
        batchDispatch(
          batchEditInventory({
            addItems: [
              ...craftedItems,
              ...refundedMaterials.map((refund) => ({
                name: refund.name,
                stacks: refund.stacks ?? 1,
              })),
            ],
            removeItems: inventoryItemsToRemove,
            removeStorageItems: storageItemsToRemove,
          }),
        );
        for (const consumption of manifestationConsumption) {
          batchDispatch(recordManifestationConsumption(consumption.itemName, consumption.amount));
        }
      }),
    );

    addMetric(`craftOutcomes/${craftType}`, count);
    addMetric('instantCraftsByRecipe/' + selected.name, count);
    maxMetric('largestInstantCraftBatch', count);
    maxMetric('largestInstantCraftYield', craftedItems.reduce((total, item) => total + item.stacks, 0));
    addMetric('craftingStars', craftedStars);
    addMetric('qiOverflowed', qiChangeResult.lost);
    for (const item of craftedItems) addMetric(`itemsCrafted/${item.name}`, item.stacks);

    // Show the result dialog; the days pass once the player closes it.
    setInstantCraft({
      items: craftedItems,
      qiChangeResult,
      refundedMaterials: refundedMaterials.length > 0 ? refundedMaterials : undefined,
      daysToAdvance: getDaysForCount ? getDaysForCount(count) : days * count,
    });

    playSfx('Confirm');
  };

  // Calculate the maximum number of times the player can run this instant craft
  // right now, limited by the available ingredients.
  const calculateMaxInstantCraftCount = (): number => {
    if (!selected) return 0;

    let max = Number.POSITIVE_INFINITY;
    for (const ingredient of selected.ingredients) {
      const held = getTotalItemCount(ingredient.item.name).totalCount;
      const possible = Math.floor(held / ingredient.quantity);
      if (possible < max) {
        max = possible;
      }
    }

    if (!Number.isFinite(max)) {
      return 0;
    }
    return Math.max(0, max);
  };

  // Open the bulk confirmation dialog when more than one craft is feasible, or
  // fall through to a single instant craft when only one is possible.
  const openBulkCraft = (craftType: 'basic' | 'perfect' | 'sublime') => {
    if (!selected || selected.disableInstantCraft) return;
    if (craftType === 'sublime' && !supportsInstantSublimeCraft(selected)) return;

    const max = calculateMaxInstantCraftCount();
    const recipeStats = deriveRecipeDifficulty(selected, flags);
    const bestCompletion = Math.max(
      selected.basicBestCompletion ?? 0,
      selected.perfectBestCompletion ?? 0,
      selected.sublimeBestCompletion ?? 0,
    );
    const getDaysForCount = (count: number) =>
      getBulkCraftDaysForCompletion(
        baseDays,
        count,
        bestCompletion,
        recipeStats.completion,
        props.roomName !== undefined,
      );

    let item: Item;
    let tierTitle: string;
    switch (craftType) {
      case 'basic':
        item = selected.baseItem;
        tierTitle = t('Normal', {}, 'recipeCraftTier');
        break;
      case 'perfect':
        item = selected.perfectItem;
        tierTitle = t('Perfect');
        break;
      case 'sublime':
        item = selected.sublimeItem!;
        tierTitle = t('Sublime');
        break;
    }

    // Compute a stack count range for tiers whose perfection effect adds stacks.
    let producesRange: { min: number; max: number } | undefined;
    const recipeItem = selected.perfectItem;
    const baseEffect =
      selected.perfectionEffectOverride ??
      (recipeItem?.kind ? recipePerfectionEffect[recipeItem.kind] : 'none');
    const stackEffect = baseEffect === 'stacks' && recipeItem?.stacks === 1 ? 'none' : baseEffect;
    const production = Math.max(
      getPlayerCraftingEntity().stats.production ?? 0,
      selected.savedProduction ?? 0,
    );
    if (craftType === 'perfect' && stackEffect === 'stacks') {
      const recipeStats = deriveRecipeDifficulty(selected, flags);
      producesRange = calcPerfectionStacksRange(
        selected.perfectItem.stacks,
        selected.perfectBestResult,
        (selected.perfectNum ?? 0) >= 1,
        recipeStats.perfection,
        1,
        production,
      );
    } else if (craftType === 'sublime' && stackEffect === 'stacks' && selected.sublimeItem) {
      const recipeStats = deriveRecipeDifficulty(selected, flags);
      producesRange = calcPerfectionStacksRange(
        selected.sublimeItem.stacks,
        selected.sublimeBestResult,
        (selected.sublimeNum ?? 0) >= 1,
        recipeStats.perfection,
        2,
        production,
      );
    }

    let previewItems: Item[] | undefined;
    let harmony: RecipeHarmonyType | undefined;
    if (
      craftType === 'sublime' &&
      perfectionEffect === 'quality' &&
      (selected.sublimeNum ?? 0) >= 1
    ) {
      const score = getBonusAndChance(
        selected.sublimeBestResult ?? 0,
        deriveRecipeDifficulty(selected, flags).perfection,
      );
      const harmonyOptions = filterEffectiveHarmonies(
        item,
        selected.harmonyTypeOverride ? [selected.harmonyTypeOverride] : getUnlockedHarmonies(flags),
      );
      const previewHarmony =
        harmonyOptions.length === 1 ? harmonyOptions[0] : rollDropHarmony(item);
      harmony = previewHarmony;
      const minQuality = Math.max(0, score.guaranteed - 2);
      const maxQuality = Math.max(0, score.guaranteed + (score.bonusChance > 0 ? 1 : 0) - 2);
      // Show both possible quality tiers when the saved score has a fractional bonus.
      previewItems = (minQuality === maxQuality ? [minQuality] : [minQuality, maxQuality]).map(
        (quality) => ({
          ...item,
          harmonyAugment: quality > 0 ? { type: previewHarmony, quality } : undefined,
        }),
      );
    }

    setBulkCraft({
      craftType,
      maxCount: max,
      item,
      tierTitle,
      previewItems,
      harmony,
      getDaysForCount,
      producesRange: producesRange ?? {
        min: applyProduction(item.stacks, production),
        max: applyProduction(item.stacks, production),
      },
    });
  };

  // Shared disabled state for instant craft buttons
  const getInstantCraftDisabled = (craftType: 'basic' | 'perfect' | 'sublime') => {
    if (!selected) return true;
    if (craftType === 'sublime' && !supportsInstantSublimeCraft(selected)) return true;

    // Check if player's craft skill is at or above the cap for THIS RECIPE's realm
    const atOrAboveRecipeCap = isAtOrAboveCraftSkillCap(
      player.socialStats.craftskill,
      selected.realm as Realm,
      selected.realmProgress,
    );

    let canInstantCraft: boolean;
    switch (craftType) {
      case 'basic':
        // Can instant craft if completed at least once, OR if player's craft skill is at/above this recipe's cap
        canInstantCraft =
          (selected.craftNum ? selected.craftNum >= 1 : false) || atOrAboveRecipeCap;
        break;
      case 'perfect':
        // Can instant craft if completed at least once, OR if player's craft skill is at/above this recipe's cap
        canInstantCraft =
          (selected.perfectNum ? selected.perfectNum >= 1 : false) || atOrAboveRecipeCap;
        break;
      case 'sublime':
        // Sublime always requires manual completion first
        canInstantCraft = selected.sublimeNum ? selected.sublimeNum >= 1 : false;
        break;
    }

    return Boolean(
      selected.ingredients.find((e) => getTotalItemCount(e.item.name).totalCount < e.quantity) ||
      !canInstantCraft,
    );
  };

  // Shared instant craft button content
  const getInstantCraftButtonContent = (craftType: 'basic' | 'perfect' | 'sublime') => {
    if (!selected) return null;

    // Check if player's craft skill is at or above the cap for THIS RECIPE's realm
    const atOrAboveRecipeCap = isAtOrAboveCraftSkillCap(
      player.socialStats.craftskill,
      selected.realm as Realm,
      selected.realmProgress,
    );

    let canInstantCraft: boolean;
    let craftCount: number;

    switch (craftType) {
      case 'basic':
        // Can instant craft if completed at least once, OR if player's craft skill is at/above this recipe's cap
        canInstantCraft =
          (selected.craftNum ? selected.craftNum >= 1 : false) || atOrAboveRecipeCap;
        craftCount = selected.craftNum ?? 0;
        break;
      case 'perfect':
        // Can instant craft if completed at least once, OR if player's craft skill is at/above this recipe's cap
        canInstantCraft =
          (selected.perfectNum ? selected.perfectNum >= 1 : false) || atOrAboveRecipeCap;
        craftCount = selected.perfectNum ?? 0;
        break;
      case 'sublime':
        // Sublime always requires manual completion first
        canInstantCraft = selected.sublimeNum ? selected.sublimeNum >= 1 : false;
        craftCount = selected.sublimeNum ?? 0;
        break;
    }

    return canInstantCraft ? (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography sx={{ mx: 1 }}>{t('Instant Craft')}</Typography>
        <Typography
          sx={{
            fontSize: '60%',
            lineHeight: '5px',
            mx: 1,
            opacity: 0.7,
          }}
        >
          {t('{days} [[{days} | 1 : day | days]]', { days })}
        </Typography>
      </Box>
    ) : (
      <>
        <LockOutlined sx={{ opacity: 0.6, mr: 1, transform: 'scale(0.6)' }} />
        <Typography
          sx={{
            alignSelf: 'center',
          }}
        >
          {t('{count} / {max}', { count: Math.min(craftCount, 1), max: 1 })}
        </Typography>
        <LockOutlined sx={{ opacity: 0.6, ml: 1, transform: 'scale(0.6)' }} />
      </>
    );
  };

  const [pendingJumpTo, setPendingJumpTo] = useState<RecipeItem | undefined>(undefined);

  const findRecipeForMaterial = (itemName: string) =>
    allRecipes.find((recipe) =>
      [recipe.baseItem, recipe.perfectItem, recipe.sublimeItem].some(
        (result) => result?.name === itemName,
      ),
    );

  const handleOpenMaterialRecipe = (recipe: RecipeItem) => {
    clearBreadcrumb();
    setSelected(recipe);
    if (category !== 'all') {
      if (recipes.some((visibleRecipe) => visibleRecipe.name === recipe.name)) {
        setPendingJumpTo(recipe);
      }
      dispatch(setRecipeFilter({ filterKey: 'category', value: 'all' }));
    } else {
      const listIndex = groupedRecipes.items.findIndex(
        (visibleRecipe) => visibleRecipe.name === recipe.name,
      );
      if (listIndex >= 0) {
        virtuosoRef.current?.scrollToIndex({
          index: listIndex,
          align: 'center',
          behavior: 'smooth',
        });
      }
    }
    playSfx('Learn');
  };

  const handleJumpToOutsideFilter = (recipe: RecipeItem) => {
    if (category === 'all') {
      const listIndex = groupedRecipes.items.findIndex((r) => r.name === recipe.name);
      if (listIndex >= 0) {
        virtuosoRef.current?.scrollToIndex({
          index: listIndex,
          align: 'center',
          behavior: 'smooth',
        });
      }
      return;
    }
    setPendingJumpTo(recipe);
    dispatch(setRecipeFilter({ filterKey: 'category', value: 'all' }));
    playSfx('ChangeTab');
  };

  useEffect(() => {
    if (!pendingJumpTo) return;
    const listIndex = groupedRecipes.items.findIndex((r) => r.name === pendingJumpTo.name);
    if (listIndex < 0) return;
    virtuosoRef.current?.scrollToIndex({
      index: listIndex,
      align: 'center',
      behavior: 'smooth',
    });
    setPendingJumpTo(undefined);
  }, [groupedRecipes.items, pendingJumpTo]);

  const renderRecipeDetails = () => {
    return (
      <>
        <RecipeDetails
          selected={selected}
          pinnedRecipes={pinnedRecipes}
          setPinnedRecipes={(recipes) => dispatch(setPinnedRecipes(recipes))}
          setSelected={setSelected}
          virtuosoRef={virtuosoRef}
          groupedRecipes={groupedRecipes}
          recipesForLookup={allRecipes}
          onJumpToOutsideFilter={handleJumpToOutsideFilter}
          craftingBuffs={props.craftingBuffs}
          roomName={props.roomName}
          craftingCost={props.craftingCost}
          openBulkCraft={openBulkCraft}
          getInstantCraftDisabled={getInstantCraftDisabled}
          getInstantCraftButtonContent={getInstantCraftButtonContent}
          days={days}
          breadcrumb={breadcrumb}
          onNavigateBreadcrumb={navigateBreadcrumb}
          allowInstantCraft={props.canStartCraft && !selected?.disableInstantCraft}
        />
        <RecipeCraftButtons
          selected={selected}
          canStartCraft={props.canStartCraft}
          days={days}
          isButtonDisabled={isButtonDisabled}
          disabledReason={disabledReason}
          disabledLabel={disabledLabel}
          handleBeginCraft={handleBeginCraft}
          canSublime={canSublime}
        />
      </>
    );
  };

  let focus: number = groupedRecipes.items.findIndex((e) => e.name === storedSelected);
  if (focus < 0) {
    focus = 0;
  }

  useKeybinding(dialogKeybindingPriority ?? 0.1, {
    ArrowUp: () => {
      if (focus > 0) {
        focus--;
        virtuosoRef.current?.scrollToIndex({
          index: focus,
          align: 'center',
          behavior: 'smooth',
        });
        clearBreadcrumb();
        setSelected(groupedRecipes.items[focus]);
      }
    },
    ArrowDown: () => {
      if (focus < groupedRecipes.items.length - 1) {
        focus++;
        virtuosoRef.current?.scrollToIndex({
          index: focus,
          align: 'center',
          behavior: 'smooth',
        });
        clearBreadcrumb();
        setSelected(groupedRecipes.items[focus]);
      }
    },
  });

  const recipeFlowOption = (recipe: RecipeItem) => {
    const settings = getCraftSettings(recipe);
    const maxCount = Math.max(
      0,
      Math.min(
        1000,
        ...recipe.ingredients.map((ingredient) =>
          Math.floor(getTotalItemCount(ingredient.item.name).totalCount / ingredient.quantity),
        ),
      ),
    );
    const atCap =
      recipe.realm !== 'any' &&
      isAtOrAboveCraftSkillCap(player.socialStats.craftskill, recipe.realm, recipe.realmProgress);
    const harmonies = recipe.harmonyTypeOverride
      ? [recipe.harmonyTypeOverride]
      : getUnlockedHarmonies(flags);
    return {
      id: recipe.name,
      name: t(recipe.displayName ?? recipe.name),
      realm: recipe.realm,
      maxCount,
      manualDaysEstimate: settings.days,
      manualCost: props.craftingCost ?? 0,
      basicAllowed: !recipe.forceSublimeCrafting,
      harmonies: settings.canSublime ? harmonies : [],
      instantTiers: recipe.disableInstantCraft
        ? []
        : [
            ...((recipe.craftNum ?? 0) > 0 || atCap ? ['basic'] : []),
            ...((recipe.perfectNum ?? 0) > 0 || atCap ? ['perfect'] : []),
            ...((recipe.sublimeNum ?? 0) > 0 && supportsInstantSublimeCraft(recipe)
              ? ['sublime']
              : []),
          ],
      missingIngredients: recipe.ingredients
        .filter(
          (ingredient) => getTotalItemCount(ingredient.item.name).totalCount < ingredient.quantity,
        )
        .map((ingredient) => ({
          id: ingredient.item.name,
          needed: ingredient.quantity,
          held: getTotalItemCount(ingredient.item.name).totalCount,
        })),
    };
  };
  useGameFlow(navigationRef, () =>
    props.canStartCraft
      ? defineGameFlow(
          z
            .object({
              recipe: z.string().min(1),
              mode: z.enum(['manual', 'instant']),
              count: z.number().int().min(1).max(1000).default(1),
              tier: z.enum(['basic', 'perfect', 'sublime']).default('basic'),
              harmony: z.string().optional(),
            })
            .strict(),
          {
            name: 'craft_recipe',
            description:
              'Select any known recipe and start a manual craft or an eligible instant batch in one action. Manual crafts have count=1 and tier=basic or sublime. Sublime manual crafts require an available harmony. Instant batches use saved results. Materials include storage and eligible upgraded variants. Results and month-end events remain normal game decisions.',
            priority: 0,
            state: {
              money: inventory.money,
              craftingLoadout: player.craftingLoadout,
              craftSkill: player.socialStats.craftskill,
              room: props.roomName,
            },
            options: allRecipes.map(recipeFlowOption),
            plan: (input) => {
              const recipe = allRecipes.find((entry) => entry.name === input.recipe);
              if (!recipe) throw new Error('Unknown recipe.');
              const option = recipeFlowOption(recipe);
              if (input.count > option.maxCount)
                throw new Error(`Insufficient ingredients. Maximum count: ${option.maxCount}`);
              const settings = getCraftSettings(recipe);
              const harmony = option.harmonies.find((entry) => entry === input.harmony);
              if (input.harmony && !harmony) throw new Error('Harmony unavailable.');
              if (input.mode === 'manual') {
                if (input.count !== 1 || input.tier === 'perfect')
                  throw new Error('Manual crafts require count=1 and tier=basic or sublime.');
                if (!player.craftingLoadout.length)
                  throw new Error('Configure crafting techniques first.');
                if (inventory.money < (props.craftingCost ?? 0))
                  throw new Error('Insufficient spirit stones.');
                if (input.tier === 'basic' && (!option.basicAllowed || input.harmony))
                  throw new Error('Basic craft unavailable or harmony supplied for basic craft.');
                if (input.tier === 'sublime' && !harmony)
                  throw new Error('Choose an available harmony.');
                return {
                  summary: {
                    recipe: recipe.name,
                    count: 1,
                    mode: input.mode,
                    cost: props.craftingCost ?? 0,
                    daysEstimate: settings.days,
                    harmony,
                  },
                  commit: () => {
                    setSelected(recipe);
                    doBeginCraft(input.tier === 'sublime', harmony, recipe);
                  },
                };
              }
              if (!option.instantTiers.includes(input.tier))
                throw new Error('Instant craft tier unavailable.');
              if (input.harmony)
                throw new Error('Instant crafts use the normal saved-result harmony selection.');
              const recipeStats = deriveRecipeDifficulty(recipe, flags);
              const bestCompletion = Math.max(
                recipe.basicBestCompletion ?? 0,
                recipe.perfectBestCompletion ?? 0,
                recipe.sublimeBestCompletion ?? 0,
              );
              const getDays = (count: number) =>
                getBulkCraftDaysForCompletion(
                  settings.baseDays,
                  count,
                  bestCompletion,
                  recipeStats.completion,
                  props.roomName !== undefined,
                );
              return {
                summary: {
                  recipe: recipe.name,
                  mode: input.mode,
                  count: input.count,
                  tier: input.tier,
                  days: getDays(input.count),
                },
                commit: () => {
                  setSelected(recipe);
                  handleInstantCraft(input.tier, input.count, undefined, getDays, recipe);
                },
              };
            },
          },
        )
      : undefined,
  );

  return (
    <Box
      ref={navigationRef}
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        maxWidth: '100%',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            mr: -2,
          }}
        >
          <RecipeFilters
            hideCompleted={hideCompleted}
            setHideCompleted={(value) =>
              dispatch(setRecipeFilter({ filterKey: 'hideCompleted', value }))
            }
            hideLowerRealm={hideLowerRealm}
            setHideLowerRealm={(value) =>
              dispatch(setRecipeFilter({ filterKey: 'hideLowerRealm', value }))
            }
            showOnlyCraftable={showOnlyCraftable}
            setShowOnlyCraftable={(value) =>
              dispatch(setRecipeFilter({ filterKey: 'showOnlyCraftable', value }))
            }
            hideNoCraftSkill={hideNoCraftSkill}
            setHideNoCraftSkill={(value) =>
              dispatch(setRecipeFilter({ filterKey: 'hideNoCraftSkill', value }))
            }
            recipeFilter={recipeFilter}
            setRecipeFilter={(value) =>
              dispatch(setRecipeFilter({ filterKey: 'recipeFilter', value }))
            }
            realmFilter={realmFilter}
            setRealmFilter={(value) =>
              dispatch(setRecipeFilter({ filterKey: 'realmFilter', value }))
            }
            availableRealmOptions={availableRealmOptions}
          />
        </Box>
        <ScrollableTabs
          controllerButtons={props.controllerButtons}
          value={category}
          onChange={(_e, val) => {
            // If a recipe is currently selected, check whether it is in the new tab.
            // If not, deselect it so the details panel does not show a recipe that
            // is not visible in the list.
            if (selected) {
              const newGrouped = groupRecipesForCategory(val);
              if (!newGrouped.items.some((r) => r.name === selected.name)) {
                setSelected(undefined);
              }
            }
            dispatch(setRecipeFilter({ filterKey: 'category', value: val }));
            playSfx('ChangeTab');
          }}
          textColor="secondary"
          indicatorColor="secondary"
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mr: 5 }}
        >
          <Tab
            label={
              <Typography
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('All')}
              </Typography>
            }
            value="all"
          />
          {pinnedRecipes.length > 0 && (
            <Tab
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('Pinned')}
                </Typography>
              }
              value="pinned"
            />
          )}
          {pinnedReforgeItems.length > 0 && (
            <Tab
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('Reforge Realm / Unlock Potential')}
                </Typography>
              }
              value="pinned-upgrades"
            />
          )}
          {hasQuickAccessRecipes && (
            <Tab
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('Quick Access')}
                </Typography>
              }
              value="quick-access"
            />
          )}
          {itemKinds
            .filter((e) => categories.has(e))
            .map((e) => (
              <Tab
                key={e}
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t(itemKindPluralToName[e], {}, 'itemKindPlural')}
                  </Typography>
                }
                value={e}
              />
            ))}
        </ScrollableTabs>
      </Box>
      <Box
        sx={{
          display: 'flex',
          mt: 1,
          gap: 1,
        }}
      >
        {hideCompleted && (
          <Chip
            label={t('Hide fully completed')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              dispatch(setRecipeFilter({ filterKey: 'hideCompleted', value: false }));
              playSfx('ChangeTab');
            }}
          />
        )}
        {hideLowerRealm && (
          <Chip
            label={t('Hide lower realm')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              dispatch(setRecipeFilter({ filterKey: 'hideLowerRealm', value: false }));
              playSfx('ChangeTab');
            }}
          />
        )}
        {showOnlyCraftable && (
          <Chip
            label={t('Only show craftable')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              dispatch(
                setRecipeFilter({
                  filterKey: 'showOnlyCraftable',
                  value: false,
                }),
              );
              playSfx('ChangeTab');
            }}
          />
        )}
        {hideNoCraftSkill && (
          <Chip
            label={t('Hide capped recipes')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              dispatch(
                setRecipeFilter({
                  filterKey: 'hideNoCraftSkill',
                  value: false,
                }),
              );
              playSfx('ChangeTab');
            }}
          />
        )}
        {recipeFilter && (
          <Chip
            label={t('Filter: {recipeFilter}', { recipeFilter })}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              dispatch(setRecipeFilter({ filterKey: 'recipeFilter', value: '' }));
              playSfx('ChangeTab');
            }}
          />
        )}
        {realmFilter !== 'all' && (
          <Chip
            label={t(`Realm: ${realmToName[realmFilter]}`)}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              dispatch(setRecipeFilter({ filterKey: 'realmFilter', value: 'all' }));
              playSfx('ChangeTab');
            }}
          />
        )}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          mb: 1,
          mt: 0.5,
        }}
      >
        <Box
          style={{
            width: category === 'pinned-upgrades' ? '100%' : '50%',
          }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            pr: 1,
            position: 'relative',
          }}
        >
          {category === 'pinned-upgrades' ? (
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                overflowY: 'auto',
                pr: 1,
              }}
            >
              {pinnedReforgeItems.map((pinnedItem, index) => {
                const baseItem = itemMap[pinnedItem.itemName];
                if (!baseItem || !baseItem.realm || baseItem.realm === 'any') return null;
                // Upgrade pins are hidden once their target can no longer be
                // upgraded. Reforge pins are always shown so the player can remove
                // them even after the referenced item has been fully reforged,
                // instead of leaving an unremovable pin that still highlights its
                // materials in shops.
                if (!shouldShowPinnedUpgradeRow(pinnedItem, getUpgradeMap())) return null;
                const baseFullItem = getFullItem({
                  name: pinnedItem.itemName,
                  harmonyAugment: pinnedItem.harmony
                    ? { type: pinnedItem.harmony, quality: pinnedItem.quality }
                    : undefined,
                  stacks: 1,
                });

                let costItems: Item[];
                if (pinnedItem.mode === 'upgrade') {
                  const defaultResult = buildUpgradeResultItem(baseFullItem) ?? baseFullItem;
                  ({ costItems } = deriveUpgradeRequirements(baseFullItem, defaultResult, flags));
                } else {
                  const defaultResult = buildReforgeResultItem(baseFullItem);
                  ({ costItems } = deriveReforgeRequirements(baseFullItem, defaultResult, flags));
                }

                if (costItems.length === 0) return null;
                const costs = costItems.map((c) => ({
                  name: c.name,
                  stacks: c.stacks ?? 1,
                }));
                return (
                  <Box
                    key={JSON.stringify([
                      pinnedItem.itemName,
                      pinnedItem.harmony,
                      pinnedItem.quality,
                      pinnedItem.enchantmentKind,
                      pinnedItem.enchantmentRarity,
                      pinnedItem.mode,
                      index,
                    ])}
                    sx={{
                      background: 'rgba(0,0,0,0.15)',
                      borderRadius: 1,
                      border: '1px solid rgba(255,255,255,0.15)',
                      mb: 1.5,
                      px: 2,
                      py: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        mb: 1.5,
                      }}
                    >
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={getFullItem({
                              name: pinnedItem.itemName,
                              harmonyAugment: pinnedItem.harmony
                                ? {
                                    type: pinnedItem.harmony,
                                    quality: pinnedItem.quality,
                                  }
                                : undefined,
                              stacks: 1,
                            })}
                            equipped={undefined}
                            entity={getPlayerCombatEntity()}
                            craftingEntity={getPlayerCraftingEntity()}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent
                            item={getFullItem({
                              name: pinnedItem.itemName,
                              harmonyAugment: pinnedItem.harmony
                                ? {
                                    type: pinnedItem.harmony,
                                    quality: pinnedItem.quality,
                                  }
                                : undefined,
                              stacks: 0,
                            })}
                            equipped={false}
                            size="52px"
                            borderThickness="2px"
                          />
                        </Box>
                      </GameTooltip>
                      <Box
                        sx={{
                          flexGrow: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: '110%',
                            fontWeight: 600,
                          }}
                        >
                          {t(baseItem.displayName ?? baseItem.name)}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '85%',
                            opacity: 0.6,
                          }}
                        >
                          {pinnedItem.mode === 'upgrade'
                            ? t('Reforge Realm', {}, 'reforge')
                            : t('Unlock Potential', {}, 'reforge')}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => {
                          dispatch(removePinnedReforgeItem(pinnedItem));
                          playSfx('Cancel');
                        }}
                        sx={{
                          p: 0.5,
                          opacity: 0.5,
                          '&:hover': { opacity: 1 },
                          alignSelf: 'flex-start',
                        }}
                      >
                        <Close sx={{ fontSize: '16px' }} />
                      </IconButton>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1,
                      }}
                    >
                      {costs.map((cost) => {
                        const costItem = getFullItem({
                          name: cost.name,
                          stacks: 1,
                        });
                        const materialRecipe = findRecipeForMaterial(cost.name);
                        const held =
                          (inventory.items.find((e) => e.name === cost.name)?.stacks ?? 0) +
                          (inventory.storage.find((e) => e.name === cost.name)?.stacks ?? 0);
                        const needed = cost.stacks ?? 0;
                        const hasEnough = held >= needed;
                        return (
                          <Box
                            key={cost.name}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              position: 'relative',
                              pt: 1,
                            }}
                          >
                            <GameTooltip
                              provider={() => (
                                <ItemTooltip
                                  item={costItem}
                                  equipped={undefined}
                                  entity={getPlayerCombatEntity()}
                                  craftingEntity={getPlayerCraftingEntity()}
                                  player={player}
                                />
                              )}
                            >
                              <Box
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: 0.3,
                                }}
                              >
                                <ItemComponent
                                  item={costItem}
                                  equipped={false}
                                  size="44px"
                                  borderThickness="2px"
                                />
                                <Typography
                                  style={{
                                    color: hasEnough ? 'lime' : 'red',
                                  }}
                                  sx={{
                                    fontSize: '85%',
                                    fontWeight: 700,
                                    textShadow: '0 0 3px rgba(0,0,0,0.9)',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {held}/{needed}
                                </Typography>
                              </Box>
                            </GameTooltip>
                            {materialRecipe && (
                              <GameTooltip
                                provider={() => (
                                  <GameTooltipBox>
                                    <TooltipLine>
                                      {t('Jump to {producingRecipe_name} recipe', {
                                        producingRecipe_name: materialRecipe.name,
                                      })}
                                    </TooltipLine>
                                  </GameTooltipBox>
                                )}
                              >
                                <GameIconButton
                                  aria-label={t('Jump to {producingRecipe_name} recipe', {
                                    producingRecipe_name: materialRecipe.name,
                                  })}
                                  size="small"
                                  sx={{
                                    position: 'absolute',
                                    top: 0,
                                    right: 0,
                                    width: 24,
                                    height: 24,
                                    minWidth: 24,
                                  }}
                                  onClick={() => handleOpenMaterialRecipe(materialRecipe)}
                                  onMouseEnter={() => playSfx('Hover')}
                                >
                                  <CallMade sx={{ width: '16px', height: '16px' }} />
                                </GameIconButton>
                              </GameTooltip>
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          ) : (
            <Box
              data-controller-region="recipe-list"
              data-controller-axis="vertical"
              sx={{
                position: 'relative',
                flexGrow: 1,
              }}
            >
              <GestureGroupedVirtuoso
                controllerRegion="recipe-list"
                controllerAxis="vertical"
                controllerContainHorizontal={false}
                ref={virtuosoRef}
                initialTopMostItemIndex={focus}
                style={{
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                }}
                groupCounts={groupedRecipes.groups.map((e) => e.count)}
                itemContent={(index, groupIndex) => {
                  const e = groupedRecipes.items[index];
                  return (
                    <Box
                      key={groupedRecipes.groups[groupIndex].realm + 'items' + index}
                      style={cssVariableStyle({
                        '--afnm-recipescomponent-50-0':
                          selected?.name === e.name ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)',
                        '--afnm-recipescomponent-50-1':
                          selected?.name === e.name ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.1)',
                      })}
                      sx={{
                        display: 'flex',
                        width: '100%',
                        justifyContent: 'center',
                        gap: 1,
                        mb: 1.5,
                        py: 1,
                        background: 'var(--afnm-recipescomponent-50-0)',
                        cursor: 'pointer',

                        '&:hover': {
                          background: 'var(--afnm-recipescomponent-50-1)',
                        },
                      }}
                    >
                      <TutorialWrapper elementId={recipeListItem}>
                        <Box
                          role="button"
                          data-controller-item
                          data-controller-primary
                          data-controller-key={e.name}
                          data-controller-selected={selected?.name === e.name ? 'true' : undefined}
                          data-controller-default={index === 0 ? 'true' : undefined}
                          aria-label={t(e.displayName ?? e.name)}
                          data-controller-context-label={
                            pinnedRecipes.includes(e.name) ? t('Unpin recipe') : t('Pin recipe')
                          }
                          onContextMenu={(event) => {
                            event.preventDefault();
                            dispatch(
                              setPinnedRecipes(
                                pinnedRecipes.includes(e.name)
                                  ? pinnedRecipes.filter((name) => name !== e.name)
                                  : [...pinnedRecipes, e.name],
                              ),
                            );
                            playSfx('SelectItem');
                          }}
                          tabIndex={0}
                          onClick={() => {
                            dispatch(advanceTutorial(recipeListItem));
                            clearBreadcrumb();
                            setSelected(e);
                            playSfx('Learn');
                          }}
                          onMouseEnter={() => playSfx('Hover')}
                          sx={{
                            flexGrow: 1,
                            display: 'flex',

                            '&.Mui-selected': {
                              background: 'rgba(0,0,0,0.2)',
                              '&:hover': {
                                background: 'rgba(0,0,0,0.2)',
                              },
                            },
                          }}
                        >
                          <RecipeRow
                            key={e.name}
                            recipe={e}
                            isPinned={pinnedRecipes.includes(e.name)}
                            hasQuest={questRecipeNames.has(e.name)}
                          />
                        </Box>
                      </TutorialWrapper>
                    </Box>
                  );
                }}
                groupContent={(i) => (
                  <RealmGroupHeader
                    key={groupedRecipes.groups[i].realm}
                    realm={groupedRecipes.groups[i].realm}
                  />
                )}
              />
            </Box>
          )}
        </Box>
        {category !== 'pinned-upgrades' && (
          <Box
            data-controller-region="recipe-details"
            sx={{
              width: '50%',
              height: '100%',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                pb: 1,
              }}
            >
              {renderRecipeDetails()}
            </Box>
          </Box>
        )}
      </Box>
      <InstantCraftDialog
        instantCraft={instantCraft}
        setInstantCraft={(value) => {
          // Closing the result dialog is what makes the craft time pass, so
          // month-end popups appear after the player has seen the results.
          if (!value && instantCraft) {
            dispatch(advanceDays(instantCraft.daysToAdvance));
            addMetric(props.roomName ? 'craftingDaysInRoom' : 'craftingDaysOutsideRoom', instantCraft.daysToAdvance);
          }
          setInstantCraft(value);
        }}
      />
      {bulkCraft && (
        <BulkInstantCraftDialog
          item={bulkCraft.item}
          previewItems={bulkCraft.previewItems}
          tierTitle={bulkCraft.tierTitle}
          selected={selected!}
          getDaysForCount={bulkCraft.getDaysForCount}
          maxCount={bulkCraft.maxCount}
          producesRange={bulkCraft.producesRange}
          craftType={bulkCraft.craftType}
          onClose={() => setBulkCraft(undefined)}
          onConfirm={(count) =>
            handleInstantCraft(
              bulkCraft.craftType,
              count,
              bulkCraft.harmony,
              bulkCraft.getDaysForCount,
            )
          }
        />
      )}
      {harmonySelectOpen && selected && (
        <HarmonySelectDialog
          unlockedHarmonies={
            selected.harmonyTypeOverride
              ? [selected.harmonyTypeOverride]
              : getUnlockedHarmonies(flags)
          }
          item={selected.sublimeItem ?? selected.perfectItem ?? selected.baseItem}
          recipe={selected}
          days={days}
          craftingCost={props.craftingCost}
          craftingBuffs={props.craftingBuffs}
          roomName={props.roomName}
          noUniqueReward={(() => {
            const kind =
              selected.sublimeItem?.kind ?? selected.perfectItem?.kind ?? selected.baseItem?.kind;
            const result = selected.sublimeItem ?? selected.perfectItem ?? selected.baseItem;
            return !!kind && !itemKindHasHarmonyStat(kind) && !result.upgradeHarmonies;
          })()}
          onSelect={(harmony) => {
            setHarmonySelectOpen(false);
            doBeginCraft(true, harmony);
          }}
          basicItem={
            selected.forceSublimeCrafting ? undefined : (selected.perfectItem ?? selected.baseItem)
          }
          onSelectBasic={
            selected.forceSublimeCrafting
              ? undefined
              : () => {
                  setHarmonySelectOpen(false);
                  doBeginCraft(false);
                }
          }
          onClose={() => setHarmonySelectOpen(false)}
        />
      )}
    </Box>
  );
};
