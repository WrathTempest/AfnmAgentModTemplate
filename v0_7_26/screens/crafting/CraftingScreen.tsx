import { applyProduction } from '../../util/craftingUtils';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { useTutorialSurface } from '../../components/tutorial/tutorialContext';
import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import background from '../../assets/screens/furnace/background.png';
import { GameDialog } from '../../components/game/GameDialog';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { completionBar, perfectionBar, stabilityBar } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { setCraftResult, consumePill } from '../../store/slices/crafting/craftingSlice';
import {
  getCraftingVariables,
  getBonusAndChance,
  calcPerfectionStacks,
  calcSublimeQuality,
  getMaxCompletion,
  getMaxPerfection,
  getPerfectionMilestone,
  getMaxQualityTier,
  getCraftDaysForCompletion,
  getCraftTimeReduction,
  getMaxQualityBoost,
  getMaxStepsBoost,
  computeCraftCompletionBonuses,
  shouldAutoCompleteCraft,
  shouldReclaimMaterials,
} from '../../util/craftingUtils';
import { CraftingPillItem, CraftingReagentItem, ItemDesc } from '../../types/item';
import { CraftingTechnique } from '../../types/craftingTechnique';
import { simulateTechniqueExecution } from '../../util/craftingSimulation';

import { List, Settings } from '@mui/icons-material';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { SettingsComponent } from '../../components/game/SettingsComponent';
import PlayerComponent from '../../components/game/PlayerComponent';
import { PlayerButton } from '../../components/mui/PlayerButton';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { recordRecipeComplete } from '../../store/slices/monthSlice';
import { setFlags } from '../../store/slices/gameDataSlice';
import { addMonthBuffStacks } from '../../store/slices/playerSlice';
import { CraftingBuff } from '../../types/craftingBuff';
import { MemoActionList } from './ActionList';
import AvatarComponent from './AvatarComponent';
import BuffArc from './BuffArc';
import CraftingCompanionComponent from './CraftingCompanionComponent';
import BuffList from './BuffList';
import BuffRow from './BuffRow';
import { MemoCauldron } from './Cauldron';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { MemoCompletionMaterials } from './CompletionMaterials';
import { MemoConditionComponent } from './ConditionComponent';
import { craftingLayer } from './craftingLayers';
import { MemoConsumePillButton } from './ConsumePillButton';
import { CraftingMessages } from './CraftingMessages';
import QiPoolBar from './QiPoolBar';
import { MemoTitledBar } from './TitledBar';
import { BindPoint } from './bindPoint';
import { locationMap } from '../../data/locations/locations';
import { GameLocation, HouseBuilding } from '../../types/location';
import { formatNumber } from '../../util/formatNumber';
import { CraftCompleteDialog } from './CraftCompleteDialog';
import { CraftingLog } from './CraftingLog';
import { shouldDisableCraftingQuickAccessItem } from '../../util/shouldDisableCraftingQuickAccessItem';
import { getFullItem } from '../../util/getFullItem';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { removeItem } from '../../store/slices/inventorySlice';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { recipePerfectionEffect } from '../../util/recipePerfectionEffect';
import { determineCraftTier } from '../../util/craftTier';
import { resolveItemHarmony, shouldStampCraftedHarmony } from '../../util/harmonyAugment';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import RecipeDisplay from './RecipeDisplay';
import { HarmonyTypeComponent } from './HarmonyTypeComponent';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { CurrentCraftingStatsDialog } from './CurrentCraftingStatsDialog';
import { AccountCircle } from '@mui/icons-material';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { selectRandomRecovery } from '../../util/selectRandomRecovery';
import { ModUISlot } from '../../mod/ModUISlot';
import { motion } from 'motion/react';
import {
  cauldronEntryMotion,
  leftSideEntryMotion,
  topBarEntryMotion,
  useCraftingEntry,
} from './useCraftingEntry';
import { TournamentCrowd } from '../tournament/TournamentCrowd';
import { CustomThresholdBar } from './CustomThresholdBar';
import { useCraftCommentary } from './useCraftCommentary';
import { computeCraftingEquipmentCorruption } from '../../util/applyEquipmentCorruption';

export const CraftingScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const crafting = useSelector((state: RootState) => state.crafting);
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const keyState = useContext(KeyStateContext);
  const gameSettings = useContext(GameSettings);
  const { hideUI } = useContext(UIVisibilityContext);
  const isMobileLayout = useMobileLayout();

  const tournamentActive = useSelector(
    (state: RootState) => state.tournament.tournamentId !== undefined,
  );
  // The stands watching the player's own bench, answering the live state of the pot.
  const craftCommentary = useCraftCommentary();

  const gameEvent = useSelector((state: RootState) => state.gameEvent);
  const gameFlags = useSelector((state: RootState) => state.gameData.flags ?? {});
  const locationData = useSelector((state: RootState) => state.location);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const location: GameLocation = locationMap[locationData.current];
  const houseBuilding = location.buildings?.find((e) => e.kind === 'house') as HouseBuilding;

  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  // Element refs for mod UI slots
  const [craftingScreenElement, setCraftingScreenElement] = useState<HTMLElement | null>(null);
  const [craftingTopBarElement, setCraftingTopBarElement] = useState<HTMLElement | null>(null);
  const [craftingCompletionBarElement, setCraftingCompletionBarElement] =
    useState<HTMLElement | null>(null);
  const [craftingPerfectionBarElement, setCraftingPerfectionBarElement] =
    useState<HTMLElement | null>(null);
  const [craftingStabilityBarElement, setCraftingStabilityBarElement] =
    useState<HTMLElement | null>(null);
  const [craftingHarmonyElement, setCraftingHarmonyElement] = useState<HTMLElement | null>(null);
  const [craftingQiPoolElement, setCraftingQiPoolElement] = useState<HTMLElement | null>(null);
  const [craftingActionListElement, setCraftingActionListElement] = useState<HTMLElement | null>(
    null,
  );
  const [craftingCauldronElement, setCraftingCauldronElement] = useState<HTMLElement | null>(null);
  const statusBars = useRef<HTMLDivElement>(null);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const equipment = crafting.player?.equipment;
  const flameIcons = React.useMemo(() => {
    if (!equipment || quality === 'off' || accessibilityMode) return [];
    return equipment.filter((item) => item.kind === 'flame').map((item) => item.icon);
  }, [accessibilityMode, equipment, quality]);
  const hasFlames = flameIcons.length > 0;
  const [compactLayout, setCompactLayout] = useState<{
    topGap: number;
    vesselGap: number;
    size: number;
    ingredientScale: number;
  }>();

  // The actions sit on a separate layer and can wrap to multiple rows. Measure
  // the unscaled content so fitting the fire cannot affect the next measurement.
  React.useLayoutEffect(() => {
    const bars = statusBars.current;
    const actions = craftingActionListElement?.querySelector('#action-list');
    if (!hasFlames || !bars || !actions || !craftingTopBarElement) return;
    const fit = () => {
      const normalSize = isMobileLayout ? window.innerWidth * 0.5 : window.innerHeight * 0.35;
      const space =
        actions.getBoundingClientRect().top -
        craftingTopBarElement.getBoundingClientRect().top -
        bars.offsetHeight -
        10;
      // Allow 20% below the vessel for fire. Collapse the two 40px margins
      // before shrinking the vessel and its separately positioned ingredients.
      const gaps = space - normalSize * 1.2;
      if (gaps >= 80) {
        setCompactLayout(undefined);
        return;
      }
      const topGap = Math.max(7, gaps - 40);
      const vesselGap = Math.max(22, gaps - topGap);
      const size = Math.max(140, (space - topGap - vesselGap) / 1.2);
      setCompactLayout({ topGap, vesselGap, size, ingredientScale: size / normalSize });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(actions);
    observer.observe(bars);
    observer.observe(craftingTopBarElement);
    return () => observer.disconnect();
  }, [craftingActionListElement, craftingTopBarElement, hasFlames, isMobileLayout]);

  const layout = hasFlames ? compactLayout : undefined;

  // Pin the entry-sequence mount time and grab the shared UI motion configs.
  // The hook is a near-clone of useCombatEntry so the two screens stay in
  // step. Action entry is keyed off the technique list, which can grow as
  // the player learns new techniques, so it has to be re-derived.
  useCraftingEntry();
  const topBarEntry = React.useMemo(() => topBarEntryMotion(), []);
  const leftSideEntry = React.useMemo(() => leftSideEntryMotion(), []);
  const cauldronEntry = React.useMemo(() => cauldronEntryMotion(), []);
  // Flipped to true once the cauldron is mounted, so the drop-in entry
  // plays on the first frame the player can see the cauldron. The drop
  // start is always directly above the cauldron, so no position state
  // is needed.
  const [animateEntry, setAnimateEntry] = useState(false);

  // Add state for hovering technique preview
  const [hoveredTechnique, setHoveredTechnique] = useState<CraftingTechnique | null>(null);
  // Turns and pill uses update progress. Message and animation cleanup only
  // updates presentation, so it can reuse the preview for the same turn.
  const previewState = useSelector(
    (state: RootState) => state.crafting,
    (previous, next) =>
      previous.progressState === next.progressState &&
      previous.recipeStats === next.recipeStats &&
      previous.recipe === next.recipe &&
      previous.player?.stats === next.player?.stats &&
      previous.player?.techniques === next.player?.techniques,
  );
  const preview = React.useMemo(() => {
    const { player, progressState, recipeStats } = previewState;
    if (!hoveredTechnique || !player || !recipeStats || !progressState) return;
    return simulateTechniqueExecution(
      hoveredTechnique,
      player,
      recipeStats,
      progressState,
      previewState,
    );
  }, [hoveredTechnique, previewState]);
  const previewCompletion = preview?.completion;
  const previewPerfection = preview?.perfection;
  const previewStability = preview?.stability;
  const previewPool = preview?.pool;

  const completionRef = useRef<HTMLElement | undefined>(undefined);
  const poolRef = useRef<HTMLElement | undefined>(undefined);
  const perfectionRef = useRef<HTMLElement | undefined>(undefined);
  const stabilityRef = useRef<HTMLElement | undefined>(undefined);
  const buffRef = useRef<HTMLElement | undefined>(undefined);
  const techniqueRef = useRef<HTMLElement | undefined>(undefined);

  const [showCompleteDialog, setShowCompleteDialog] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showCraftingLog, setShowCraftingLog] = useState<boolean>(false);
  const [showCurrentStats, setShowCurrentStats] = useState<boolean>(false);
  const [craftingLogMode, setCraftingLogMode] = useState<'compact' | 'detailed'>('compact');

  const buffCache = useRef<Map<string, CraftingBuff>>(new Map());
  const [buffs, setBuffs] = useState<CraftingBuff[]>([]);

  useKeybinding(
    0,
    showCompleteDialog || showCraftingLog ? undefined : { Escape: () => setShowSettings(true) },
  );

  useDiscordPresence(
    t('Crafting {name}', {
      name: crafting.recipe?.name ?? '',
    }),
  );

  useEffect(() => {
    if (!crafting.player) {
      return;
    }

    const prevBuffs = new Map(buffCache.current);

    for (const buff of crafting.player.buffs) {
      prevBuffs.delete(buff.name);
      buffCache.current.set(buff.name, buff);
    }

    if (crafting.player.inactiveBuffs) {
      for (const buff of crafting.player.inactiveBuffs) {
        prevBuffs.delete(buff.name);
        buffCache.current.set(buff.name, buff);
      }
    }

    for (const buff of prevBuffs.values()) {
      buffCache.current.set(buff.name, { ...buff, stacks: 0 });
    }

    const remaining = new Map(buffCache.current);
    const newBuffs: CraftingBuff[] = [];

    for (const prev of buffs) {
      newBuffs.push(remaining.get(prev.name)!);
      remaining.delete(prev.name);
    }

    newBuffs.push(...Array.from(remaining.values()));
    setBuffs(newBuffs);
  }, [crafting.player?.buffs, crafting.player?.inactiveBuffs]);

  // Flip the entry flag on once the cauldron is mounted. The drop-in
  // start is always directly above the cauldron, so no position state
  // is needed. useLayoutEffect runs before the browser paints so the
  // animation starts on the first frame the player can see the
  // cauldron, with no "pop" from a placeholder position.
  useTutorialSurface(
    crafting.recipe?.isSublimeCraft ? tutorialContexts.sublimeCrafting : tutorialContexts.crafting,
    0,
  );

  React.useLayoutEffect(() => {
    if (!craftingCauldronElement) {
      return;
    }
    setAnimateEntry(true);
  }, [craftingCauldronElement]);

  // The completion materials and the harmony type both have to live
  // outside the cauldron's overflow:hidden content area (so the spiral
  // entry and the harmony feedback are not clipped) and at a zIndex
  // above the craftingTopBar's stacking context (so they stay visible on
  // top of the top bar). The harmony is rendered at a higher zIndex than
  // the materials so the falling ingredients don't cover the harmony
  // feedback the player needs to follow. See craftingLayers. We track the
  // cauldron's bounds here at the screen level and re-measure on resize
  // so the materials and the harmony type follow the cauldron as the
  // layout shifts.
  const [cauldronScreenBounds, setCauldronScreenBounds] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  React.useLayoutEffect(() => {
    if (!craftingCauldronElement) {
      return;
    }
    const measure = () => {
      const cauldronVessel = craftingCauldronElement.querySelector<HTMLElement>(
        '[data-cauldron-vessel="true"]',
      );
      const r = (cauldronVessel ?? craftingCauldronElement).getBoundingClientRect();
      const { left: x, top: y, width, height } = r;
      setCauldronScreenBounds((previous) =>
        previous?.x === x &&
        previous.y === y &&
        previous.width === width &&
        previous.height === height
          ? previous
          : { x, y, width, height },
      );
    };

    // The cauldron sits inside the entry animation's transformed container.
    // Track that transform while it settles, otherwise the fixed harmony layer
    // can keep the position from the animation's starting frame.
    let animationFrame = 0;
    let framesRemaining = 180;
    const trackEntryPosition = () => {
      measure();
      framesRemaining -= 1;
      if (framesRemaining > 0) {
        animationFrame = window.requestAnimationFrame(trackEntryPosition);
      }
    };

    measure();
    animationFrame = window.requestAnimationFrame(trackEntryPosition);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(craftingCauldronElement);
    // A change in the top margin can move the pot without resizing it.
    if (statusBars.current?.parentElement) resizeObserver.observe(statusBars.current.parentElement);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      resizeObserver.disconnect();
    };
  }, [craftingCauldronElement]);

  const getPosition = useCallback((bindPoint: BindPoint): DOMRect | undefined => {
    switch (bindPoint) {
      case 'pool':
        return poolRef.current?.getBoundingClientRect();
      case 'stability':
        return stabilityRef.current?.getBoundingClientRect();
      case 'perfection':
        return perfectionRef.current?.getBoundingClientRect();
      case 'completion':
        return completionRef.current?.getBoundingClientRect();
      case 'buff':
        return buffRef.current?.getBoundingClientRect();
      case 'technique':
        return techniqueRef.current?.getBoundingClientRect();
    }
  }, []);

  // Sum every held buff's `bonusMaximumQuality` so the perfection/completion
  // caps stretch by the same amount in every calculation downstream (turn
  // clamping, craft-complete detection, and the dialog preview). Falls back to
  // 0 when the crafting entity has not been initialised yet so we don't crash
  // in the brief window between mount and `initCrafting` dispatching.
  const maxStepsBoost = crafting.player ? getMaxStepsBoost(crafting.player) : 0;

  const craftComplete =
    crafting.progressState !== undefined &&
    crafting.recipe !== undefined &&
    crafting.recipeStats !== undefined &&
    shouldAutoCompleteCraft(
      crafting.progressState,
      crafting.recipe,
      crafting.recipeStats,
      player.realm,
      maxStepsBoost,
    );

  useEffect(() => {
    if (!crafting.progressState || !crafting.recipe || !crafting.recipeStats || !crafting.player) {
      return;
    }

    if (!craftComplete) {
      return;
    }

    const corruption = computeCraftingEquipmentCorruption(crafting.player.equipment, gameFlags);
    if (corruption) {
      dispatch(setFlags(corruption.flags));
      for (const grant of corruption.buffs) {
        dispatch(addMonthBuffStacks({ buff: grant.buff, amount: grant.stacks }));
      }
    }

    const completionChance = getBonusAndChance(
      crafting.progressState.completion,
      crafting.recipeStats.completion,
    );
    const perfectionChance = getBonusAndChance(
      crafting.progressState.perfection,
      crafting.recipeStats.perfection,
    );

    const completionRoll = Math.random();
    const perfectionRoll = Math.random();

    const completionSuccess =
      completionChance.guaranteed + (completionRoll < completionChance.bonusChance ? 1 : 0);
    const perfectionSuccess =
      perfectionChance.guaranteed + (perfectionRoll < perfectionChance.bonusChance ? 1 : 0);

    // Quality tiers the piece actually reached, read the same way the custom threshold
    // bar reads them while the pot is worked. Recorded on every result so an event can
    // score the finished craft against its own mark without redoing the perfection maths.
    let qualityTiers =
      completionSuccess === 0
        ? 0
        : Math.max(0, calcSublimeQuality(perfectionSuccess, !!crafting.recipe.sublimeItem));

    const refundedMaterials: ItemDesc[] = [];
    if (shouldReclaimMaterials(crafting.recipe, completionSuccess)) {
      const refundPercentage = Math.max(0, Math.min((completionSuccess - 1) * 20, 80));

      const totalIngredients = crafting.recipe.ingredients.reduce((sum, ingredient) => {
        return sum + ingredient.quantity;
      }, 0);

      const refundStacks = Math.floor((totalIngredients * refundPercentage) / 100);
      // randomise ingredients into single stack copies
      const ingredients: ItemDesc[] = [];
      crafting.recipe.ingredients.forEach((ingredient) => {
        for (let i = 0; i < ingredient.quantity; i++) {
          ingredients.push({ ...ingredient.item, stacks: 1 });
        }
      });

      for (let i = 0; i < refundStacks; i++) {
        const randomIndex = Math.floor(Math.random() * ingredients.length);
        const item = ingredients[randomIndex];
        ingredients.splice(randomIndex, 1);

        if (!item) {
          continue;
        }

        // If item already refunded, increase stacks
        const existingRefund = refundedMaterials.find((e) => e.name === item.name);
        if (existingRefund) {
          existingRefund!.stacks! += item.stacks ?? 1;
          continue;
        }

        // Otherwise add item
        refundedMaterials.push({ ...item });
      }
    }
    // Pill Replication: return up to N random pills consumed during this craft.
    const replicatedPills: ItemDesc[] = [];
    const craftVariables = getCraftingVariables(
      crafting.player,
      crafting.recipeStats,
      crafting.progressState,
    );
    const pillsToReplicate = Math.floor(craftVariables.pillReplication ?? 0);
    if (pillsToReplicate > 0) {
      const consumedPills: { key: string; item: string; count: number }[] = [];
      for (const [pillName, count] of Object.entries(crafting.progressState.pillTracking)) {
        if (getFullItem({ name: pillName }).kind !== 'pill') continue;
        consumedPills.push({ key: pillName, item: pillName, count });
      }
      for (const recoveredPill of selectRandomRecovery(consumedPills, pillsToReplicate)) {
        replicatedPills.push({
          name: recoveredPill.item,
          stacks: recoveredPill.count,
        });
      }
    }

    // Tournament pieces can pass the realm milestone and still earn its equipment bonus.
    const perfectionMaxSteps =
      getPerfectionMilestone(
        crafting.recipe,
        crafting.recipeStats,
        crafting.player.realm,
        maxStepsBoost,
      ).percentage / 100;
    const { quality: qualityBonus, hiddenPotential: hiddenPotentialBonus } =
      computeCraftCompletionBonuses(crafting.player, perfectionSuccess >= perfectionMaxSteps);
    qualityTiers += qualityBonus;
    if (completionSuccess === 0) {
      playSfx('CraftFail');
      dispatch(recordRecipeComplete('failed'));
      dispatch(
        setCraftResult({
          state: 'failed',
          replicatedPills,
          qualityTiers,
        }),
      );
      setTimeout(() => {
        setShowCompleteDialog(true);
      }, 1000);
    } else if (
      determineCraftTier(completionSuccess, perfectionSuccess, crafting.recipe) === 'sublime'
    ) {
      playSfx('CraftSuccess');
      dispatch(recordRecipeComplete('sublime'));

      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          playSfx('PerfectCraft');
        }, i * 100);
      }

      // Recipes without an explicit sublimeItem (e.g. Myriad Core Recipe,
      // Stormlord Raiment III Recipe) still produce a sublime result: the
      // perfect item upgraded with a harmony augment. The harmony picker only
      // appears for such recipes when their perfection effect is 'quality', and
      // isSublimeCraft is set when the player picks one.
      const resultItem = crafting.recipe.sublimeItem ?? crafting.recipe.perfectItem;
      const newItem: ItemDesc = {
        name: resultItem.name,
        stacks: resultItem.stacks,
        hiddenPotential: undefined,
      };

      // In training mode, always use quality instead of stacks.
      // Fall back to 'none' if the result item has no kind (mod/save edge
      // cases) to avoid crashing during a completed-craft dispatch.
      const perfectionEffect = crafting.trainingMode
        ? 'quality'
        : (crafting.recipe.perfectionEffectOverride ??
          (resultItem?.kind ? recipePerfectionEffect[resultItem.kind] : 'none'));

      if (perfectionEffect === 'stacks') {
        newItem.stacks = calcPerfectionStacks(newItem.stacks!, perfectionSuccess, 2);
      } else if (perfectionEffect === 'quality') {
        // When the recipe has no dedicated sublimeItem the sublime branch
        // produces the perfect item, so the perfect to sublime upgrade cannot
        // consume a star and the player keeps the extra quality. See issue
        // #8046 and calcSublimeQuality for the rule.
        newItem.hiddenPotential = hiddenPotentialBonus;
        // Only stamp an augment when the chosen harmony grants the resulting
        // item an effect. Skipping the stamp for no-effect harmonies (e.g.
        // inscription on a device whose perfect tier has no upgradeHarmonies)
        // keeps the manual Sublime result identical to Instant Craft, so the
        // tier stars do not sit on the item as window dressing. See issue
        // #8776.
        if (
          qualityTiers > 0 &&
          shouldStampCraftedHarmony(resultItem, crafting.recipeStats.harmonyType)
        ) {
          newItem.harmonyAugment = {
            type: resolveItemHarmony(resultItem, crafting.recipeStats.harmonyType),
            quality: qualityTiers,
          };
        }
      }

      newItem.stacks = applyProduction(
        resultItem.stacks,
        craftVariables.production ?? 0,
        newItem.stacks,
      );

      dispatch(
        setCraftResult({
          state: 'sublime',
          item: newItem,
          refund: refundedMaterials,
          replicatedPills,
          qualityTiers,
        }),
      );
    } else if (perfectionSuccess > 0) {
      playSfx('CraftSuccess');
      dispatch(recordRecipeComplete('perfect'));

      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          playSfx('PerfectCraft');
        }, i * 100);
      }

      const newItem: ItemDesc = {
        name: crafting.recipe.perfectItem.name,
        stacks: crafting.recipe.perfectItem.stacks,
        hiddenPotential: 0,
      };

      // In training mode, always use quality instead of stacks.
      // Fall back to 'none' if perfectItem or its .kind is missing (mod/save
      // edge cases) to avoid crashing during a completed-craft dispatch.
      const perfectionEffect = crafting.trainingMode
        ? 'quality'
        : (crafting.recipe.perfectionEffectOverride ??
          (crafting.recipe.perfectItem?.kind
            ? recipePerfectionEffect[crafting.recipe.perfectItem.kind]
            : 'none'));

      if (perfectionEffect === 'stacks') {
        newItem.stacks = calcPerfectionStacks(newItem.stacks!, perfectionSuccess, 1);
      } else if (perfectionEffect === 'quality') {
        newItem.hiddenPotential = hiddenPotentialBonus;
      }

      newItem.stacks = applyProduction(
        crafting.recipe.perfectItem.stacks,
        craftVariables.production ?? 0,
        newItem.stacks,
      );

      dispatch(
        setCraftResult({
          state: 'perfect',
          item: newItem,
          refund: refundedMaterials,
          replicatedPills,
          qualityTiers,
        }),
      );
    } else {
      playSfx('CraftSuccess');
      dispatch(recordRecipeComplete('normal'));
      dispatch(
        setCraftResult({
          state: 'basic',
          item: {
            name: crafting.recipe.baseItem.name,
            stacks: applyProduction(
              crafting.recipe.baseItem.stacks,
              craftVariables.production ?? 0,
            ),
          },
          refund: refundedMaterials,
          replicatedPills,
          qualityTiers,
        }),
      );
    }

    setTimeout(() => {
      setShowCompleteDialog(true);
    }, 1000);
  }, [craftComplete]);

  if (!crafting.player || !crafting.recipe || !crafting.recipeStats || !crafting.progressState) {
    return null;
  }

  const variables = getCraftingVariables(
    crafting.player,
    crafting.recipeStats,
    crafting.progressState,
  );

  const getBackground = () => {
    if (inHouse && houseBuilding) {
      return houseBuilding.houseDef.background;
    }

    if (gameEvent.useLocationbg) {
      return location.image;
    }

    return background;
  };

  const completionChance = getBonusAndChance(
    crafting.progressState.completion,
    crafting.recipeStats.completion,
  );
  const perfectChance = getBonusAndChance(
    crafting.progressState.perfection,
    crafting.recipeStats.perfection,
  );

  let previewCompletionChance: number | undefined = undefined;
  let previewPerfectionChance: number | undefined = undefined;

  if (previewCompletion) {
    const chance = getBonusAndChance(previewCompletion, crafting.recipeStats.completion);
    previewCompletionChance = (chance.guaranteed + chance.bonusChance) * 100;
  }

  if (previewPerfection) {
    const chance = getBonusAndChance(previewPerfection, crafting.recipeStats.perfection);
    previewPerfectionChance = (chance.guaranteed + chance.bonusChance) * 100;
  }

  const maxCompletion = getMaxCompletion(
    crafting.recipe,
    crafting.recipeStats,
    player.realm,
    maxStepsBoost,
  );
  const maxPerfection = getMaxPerfection(
    crafting.recipe,
    crafting.recipeStats,
    player.realm,
    maxStepsBoost,
  );

  let previewStabilityPercentage: number | undefined = undefined;

  if (previewStability) {
    previewStabilityPercentage = (previewStability / crafting.recipeStats.stability) * 100;
  }

  const getCompletionTooltip = (): string => {
    const completionPercentage = Math.min(
      Math.floor((completionChance.guaranteed + completionChance.bonusChance) * 100),
      100,
    );
    let baseTooltip = t(
      'The progress towards completing the item. Based on your current completion, when stability reaches <num>0</num> there is a <num>{completionPercentage}%</num> chance the craft will succeed.',
      { completionPercentage },
    );

    const recipeStats = crafting.recipeStats;
    if (crafting.baseDays !== undefined && recipeStats) {
      const craftTimeReduction = getCraftTimeReduction(
        crafting.progressState?.completion ?? 0,
        recipeStats.completion,
      );
      const currentCraftDays = getCraftDaysForCompletion(
        crafting.baseDays,
        crafting.progressState?.completion ?? 0,
        recipeStats.completion,
      );
      baseTooltip += '<br/><br/>';
      baseTooltip +=
        craftTimeReduction.percentage > 0
          ? t(
              'Every <num>100%</num> <name>Completion</name> cuts crafting time by <good>3%</good> (minimum <num>1</num> day). Time: <num>{days}</num> [[{days} | 1 : day | days]] (base <num>{baseDays}</num>, <good>-{percentage}%</good>).',
              {
                percentage: craftTimeReduction.percentage,
                days: currentCraftDays,
                baseDays: crafting.baseDays,
              },
            )
          : t(
              'Every <num>100%</num> <name>Completion</name> cuts crafting time by <good>3%</good> (minimum <num>1</num> day). Time: <num>{days}</num> [[{days} | 1 : day | days]]. First reduction at <num>100%</num> Completion.',
              { days: currentCraftDays },
            );
    }

    if (crafting.recipe?.sublimeItem) {
      const sublimeChance = Math.max(
        0,
        Math.min(
          completionChance.guaranteed + completionChance.bonusChance,
          perfectChance.guaranteed + perfectChance.bonusChance,
        ) - 1,
      );
      const sublimePercentage = Math.min(Math.floor(sublimeChance * 100), 100);
      baseTooltip +=
        '<br/><br/>' +
        t(
          'Based on your current completion and perfection, you have a <num>{sublimePercentage}%</num> chance to craft a sublime item.',
          { sublimePercentage },
        );
    }

    if (crafting.recipe?.canOvercraft) {
      const reclaimPercentage = Math.max(0, Math.min((completionChance.guaranteed - 1) * 20, 80));
      const perfectionBoostPercentage = Math.max(0, (completionChance.guaranteed - 1) * 10);
      if (crafting.recipe.tournamentPill) {
        return baseTooltip + '<br/><br/>' + t(
          'Each additional <num>100%</num> Completion grants <num>10%</num> <name>Perfection Boost</name>. Your current bonus is <num>{perfectionBoostPercentage}%</num>.',
          { perfectionBoostPercentage },
        );
      }
      baseTooltip +=
        '<br/><br/>' +
        t(
          'For each <num>100%</num> you go over the completion maximum, you will gain an additional <num>10%</num> <name>Perfection Boost</name> and a chance to reclaim up to <num>20%</num> of the materials used (max <num>80%</num>). Current reclaim percentage is <num>{reclaimPercentage}%</num>. Current perfection boost is <num>{perfectionBoostPercentage}%</num>.',
          { reclaimPercentage, perfectionBoostPercentage },
        );

      const perfectionMaxFlat =
        crafting.recipeStats !== undefined
          ? getMaxPerfection(crafting.recipe, crafting.recipeStats, player.realm, maxStepsBoost)
              .flat
          : 0;
      if (
        crafting.progressState !== undefined &&
        reclaimPercentage >= 80 &&
        crafting.progressState.perfection >= perfectionMaxFlat
      ) {
        baseTooltip +=
          '<br/><br/>' +
          t(
            'Reclaim is at its maximum and perfection is fully maxed. Any further completion only increases <name>Qi Control</name>.',
          );
      }
    }

    return baseTooltip;
  };

  const getPerfectionTooltip = (): string => {
    const perfectionPercentage = Math.min(
      Math.floor((perfectChance.guaranteed + perfectChance.bonusChance) * 100),
      100,
    );
    let baseTooltip = t(
      'The progress towards perfecting the item. Based on your current perfection, when stability reaches <num>0</num> there is a <num>{perfectionPercentage}%</num> chance the craft will be perfect.',
      { perfectionPercentage },
    );

    if (crafting.recipe?.sublimeItem) {
      const sublimeChance = Math.max(
        0,
        Math.min(
          completionChance.guaranteed + completionChance.bonusChance,
          perfectChance.guaranteed + perfectChance.bonusChance,
        ) - 1,
      );
      const sublimePercentage = Math.min(Math.floor(sublimeChance * 100), 100);
      baseTooltip +=
        '<br/><br/>' +
        t(
          'Based on your current completion and perfection, you have a <num>{sublimePercentage}%</num> chance to craft a sublime item.',
          { sublimePercentage },
        );
    }

    // Fall back to 'none' if perfectItem or its .kind is missing (mod/save
    // edge cases) to avoid crashing while building the canOvercraft tooltip.
    const perfectionEffect =
      crafting.recipe!.perfectionEffectOverride ??
      (crafting.recipe!.perfectItem?.kind
        ? recipePerfectionEffect[crafting.recipe!.perfectItem.kind]
        : 'none');

    if (crafting.recipe?.canOvercraft) {
      if (perfectionEffect === 'stacks') {
        const bonusPercentage = Math.max(0, Math.floor((perfectChance.guaranteed - 1) * 20));
        baseTooltip +=
          '<br/><br/>' +
          t(
            'For each <num>100%</num> you go over the perfection maximum, you will gain <num>20%</num> more stacks of the final items. Current bonus items is <num>{bonusPercentage}%</num>.',
            { bonusPercentage },
          );
      } else if (crafting.recipe.tournamentPill) {
        baseTooltip += '<br/><br/>' + t('Tournament quality has no star limit.');
      } else if (perfectionEffect === 'quality') {
        const maxQualityTier = getMaxQualityTier(
          crafting.recipe,
          player.realm,
          crafting.player ? getMaxQualityBoost(crafting.player) : 0,
        );
        const currentQualityTier = Math.max(0, Math.floor(perfectChance.guaranteed - 2));
        baseTooltip +=
          '<br/><br/>' +
          t(
            'For each <num>100%</num> you go over the perfection maximum, the crafted item will be <num>1</num> quality tier higher. The maximum quality tier based on your realm is <num>{maxQualityTier}</num>. Current quality tier is <num>{currentQualityTier}</num>.',
            { maxQualityTier, currentQualityTier },
          );
      }
    }

    return baseTooltip;
  };

  const completionPercentagePreview = `${Math.floor((completionChance.guaranteed + completionChance.bonusChance) * 100)}% / ${maxCompletion.percentage}%`;
  const completionNumbersPreview = `${formatNumber(crafting.progressState.completion)} / ${formatNumber(Math.min(completionChance.nextThreshold, maxCompletion.flat))} (${formatNumber(maxCompletion.flat)})`;

  const perfectionPercent = Math.floor((perfectChance.guaranteed + perfectChance.bonusChance) * 100);
  const perfectionPercentagePreview = crafting.recipe.tournamentPill
    ? `${perfectionPercent}%`
    : `${perfectionPercent}% / ${maxPerfection.percentage}%`;
  const perfectionNumbersPreview =
    `${formatNumber(crafting.progressState.perfection)} / ${formatNumber(Math.min(perfectChance.nextThreshold, maxPerfection.flat))}` +
    (crafting.recipe.tournamentPill ? '' : ` (${formatNumber(maxPerfection.flat)})`);

  return (
    <Box
      id="craftingScreen"
      ref={setCraftingScreenElement}
      sx={{
        position: 'relative',
        flexBasis: 0,
        flexGrow: 1,
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <ModUISlot name="craftingScreen" element={craftingScreenElement} />
      <BackgroundImage
        image={getBackground()}
        screenEffect={inHouse && houseBuilding ? houseBuilding.houseDef.screenEffect : 'forge'}
      />
      <Box
        sx={{
          position: 'absolute',
          width: '100vw',
          height: '100%',
          background: 'rgba(0,0,0,0.1)',
        }}
      />

      {tournamentActive && (
        <TournamentCrowd
          intensity={0.3}
          // Every action the player takes is something the stands can see, so each one
          // sends a twitch through the near row the way a landed blow does.
          roarKey={crafting.progressState.step}
          announcerKey={0}
          getIdleChatter={craftCommentary.getIdleChatter}
          gap={{ from: 0, to: 75 }}
          // Stood as high as the stands go: the far row sinks 96px below the screen at
          // rest, so lifting them by that much brings every head up while keeping the
          // feet at or under the bottom edge instead of floating over it.
          offset={96}
          // The stands are behind the bench, but the action bar fills the same right hand
          // strip they stand in, so a bubble off a spectator's head landed behind the rows
          // of buttons. Bubbles alone are painted over the bar; they take no clicks.
          chatterZIndex={craftingLayer.crowdChatter}
          hasAnnouncer={false}
        />
      )}

      <Box
        id="craftingTopBar"
        ref={setCraftingTopBarElement}
        style={{
          zIndex: craftingLayer.background,
        }}
        sx={{
          position: 'absolute',
          width: '100vw',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <ModUISlot name="craftingTopBar" element={craftingTopBarElement} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <motion.div
            style={{
              willChange: 'transform, opacity',
            }}
            initial={topBarEntry.initial}
            animate={topBarEntry.animate}
            transition={topBarEntry.transition}
          >
            <Box
              ref={statusBars}
              style={{ marginTop: layout?.topGap ?? 40 }}
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {crafting.recipe.customThreshold && (
                <Box
                  sx={{
                    display: 'flex',
                    mb: 1,
                  }}
                >
                  <CustomThresholdBar
                    customThreshold={crafting.recipe.customThreshold}
                    perfection={perfectChance}
                    hasSublimeItem={!!crafting.recipe.sublimeItem}
                  />
                </Box>
              )}
              <Box
                id="craftingCompletionBar"
                ref={setCraftingCompletionBarElement}
                sx={{
                  display: 'flex',
                }}
              >
                <ModUISlot name="craftingCompletionBar" element={craftingCompletionBarElement} />
                <BuffList
                  buffs={buffs.filter((e) => e.displayLocation === 'completionLeft')}
                  direction="row-reverse"
                  getPosition={getPosition}
                />
                <MemoTitledBar
                  title={t('Completion')}
                  tooltip={getCompletionTooltip()}
                  contents={
                    (
                      keyState.keyDown.Alt
                        ? !gameSettings.showCraftingRawNumbers
                        : gameSettings.showCraftingRawNumbers
                    )
                      ? completionNumbersPreview
                      : completionPercentagePreview
                  }
                  percentage={(completionChance.guaranteed + completionChance.bonusChance) * 100}
                  previewPercentage={previewCompletionChance}
                  elementId={completionBar}
                  barRef={completionRef}
                  colour="rgba(8, 206, 24, 1)"
                  dontAvoid
                />
                <BuffList
                  buffs={buffs.filter((e) => e.displayLocation === 'completionRight')}
                  direction="row"
                  getPosition={getPosition}
                />
              </Box>

              <Box
                id="craftingPerfectionBar"
                ref={setCraftingPerfectionBarElement}
                sx={{
                  display: 'flex',
                  mt: 1,
                }}
              >
                <ModUISlot name="craftingPerfectionBar" element={craftingPerfectionBarElement} />
                <BuffList
                  buffs={buffs.filter((e) => e.displayLocation === 'perfectionLeft')}
                  direction="row-reverse"
                  getPosition={getPosition}
                />
                <MemoTitledBar
                  title={t('Perfection')}
                  tooltip={getPerfectionTooltip()}
                  contents={
                    (
                      keyState.keyDown.Alt
                        ? !gameSettings.showCraftingRawNumbers
                        : gameSettings.showCraftingRawNumbers
                    )
                      ? perfectionNumbersPreview
                      : perfectionPercentagePreview
                  }
                  percentage={(perfectChance.guaranteed + perfectChance.bonusChance) * 100}
                  previewPercentage={previewPerfectionChance}
                  elementId={perfectionBar}
                  barRef={perfectionRef}
                  colour="rgba(8, 206, 206, 1)"
                  dontAvoid
                />
                <BuffList
                  buffs={buffs.filter((e) => e.displayLocation === 'perfectionRight')}
                  direction="row"
                  getPosition={getPosition}
                />
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  mt: 1,
                }}
              >
                <Box
                  id="craftingStabilityBar"
                  ref={setCraftingStabilityBarElement}
                  sx={{
                    display: 'flex',
                  }}
                >
                  <ModUISlot name="craftingStabilityBar" element={craftingStabilityBarElement} />
                  <BuffList
                    buffs={buffs.filter((e) => e.displayLocation === 'stabilityLeft')}
                    direction="row-reverse"
                    getPosition={getPosition}
                  />
                  <MemoTitledBar
                    title={t('Stability')}
                    tooltip={t(
                      'The remaining stability of the craft. When this reaches <num>0</num>, the craft will end. You will lose <num>1</num> maximum stability after each action.',
                    )}
                    contents={`${crafting.progressState.stability} / ${crafting.recipeStats.stability - crafting.progressState.stabilityPenalty}`}
                    percentage={
                      (crafting.progressState.stability / crafting.recipeStats.stability) * 100
                    }
                    previewPercentage={previewStabilityPercentage}
                    elementId={stabilityBar}
                    barRef={stabilityRef}
                    penalty={
                      (crafting.progressState.stabilityPenalty / crafting.recipeStats.stability) *
                      100
                    }
                    colour="#ba9b11ff"
                    dontAvoid
                  />
                  <BuffList
                    buffs={buffs.filter((e) => e.displayLocation === 'stabilityRight')}
                    direction="row"
                    getPosition={getPosition}
                  />
                </Box>
              </Box>

              <MemoConditionComponent />
            </Box>
          </motion.div>

          <Box
            id="craftingCauldron"
            ref={setCraftingCauldronElement}
            sx={{
              position: 'relative',
            }}
          >
            <ModUISlot name="craftingCauldron" element={craftingCauldronElement} />
            <MemoCauldron
              flameIcons={flameIcons}
              size={layout ? `${layout.size}px` : isMobileLayout ? '50vw' : '35vmin'}
              gap={layout?.vesselGap ?? 40}
            />
            <Box id="craftingHarmony" ref={setCraftingHarmonyElement}>
              <ModUISlot name="craftingHarmony" element={craftingHarmonyElement} />
            </Box>
            <motion.div
              style={{
                willChange: 'transform, opacity',
                marginTop: 75,
              }}
              initial={cauldronEntry.initial}
              animate={cauldronEntry.animate}
              transition={cauldronEntry.transition}
            ></motion.div>
          </Box>

          <Box
            sx={{
              flexGrow: 3,
            }}
          />
        </Box>
      </Box>
      <Box
        style={{
          zIndex: craftingLayer.ui,
          flexDirection: isMobileLayout ? 'column' : 'row',
        }}
        sx={{
          position: 'absolute',
          left: 0,
          display: 'flex',
          width: '100vw',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
            }}
          />

          {!isMobileLayout && (
            <>
              {/* Recipe Display in top left */}
              <RecipeDisplay />

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignSelf: 'center',
                  mb: 1,
                  width: '30vw',
                }}
              >
                <MemoConsumePillButton />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignSelf: 'end',
                  mb: 5,
                  mr: 5,
                  width: '30vw',
                  flexShrink: 0,
                  flexGrow: 0,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '5px',
                    maxWidth: '435px',
                    pointerEvents: 'all',
                  }}
                >
                  {player.craftingQuickAccess
                    ?.filter((e) => e)
                    .map((item) => {
                      const fullItem = getFullItem(
                        inventory.items.find((e) => e.name === item) ?? {
                          name: item!,
                          stacks: 0,
                        },
                      ) as CraftingPillItem | CraftingReagentItem;

                      const disabled = shouldDisableCraftingQuickAccessItem({
                        fullItem,
                        consumedPills: crafting.consumedPills,
                        pillsPerRound: variables.pillsPerRound ?? 1,
                        currentToxicity: crafting.player?.stats.toxicity ?? 0,
                        maxToxicity: variables.maxtoxicity ?? 0,
                        playerRealm: player.realm,
                        resistancePercent: variables.resistance ?? 0,
                        step: crafting.progressState?.step ?? 0,
                        recipeRealm: crafting.recipe?.realm,
                      });

                      return (
                        <GameTooltip
                          provider={() => (
                            <ItemTooltip
                              item={fullItem}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              player={player}
                              craftingEntity={crafting.player!}
                            />
                          )}
                        >
                          <Box>
                            <ItemComponent
                              item={fullItem}
                              equipped={false}
                              size="50px"
                              showIfZero
                              disabled={disabled}
                              onClick={() => {
                                const copy = { ...fullItem };
                                copy.stacks = 1;

                                dispatch(consumePill(copy));
                                playSfx('Eat');

                                // Training mode (Furnace) does not consume items
                                // from the inventory, matching the other pill
                                // consumption paths in ActionList and the
                                // ConsumePillButton dialog (issue #9713).
                                if (!crafting.trainingMode) {
                                  dispatch(removeItem(copy));
                                }
                              }}
                            />
                          </Box>
                        </GameTooltip>
                      );
                    })}
                </Box>
              </Box>
            </>
          )}

          <Box
            sx={{
              flexGrow: 1,
            }}
          />

          <motion.div
            style={{
              willChange: 'transform, opacity',
            }}
            initial={leftSideEntry.initial}
            animate={leftSideEntry.animate}
            transition={leftSideEntry.transition}
          >
            <BuffRow buffRef={buffRef} buffs={buffs} />

            <Box id="craftingQiPool" ref={setCraftingQiPoolElement}>
              <ModUISlot name="craftingQiPool" element={craftingQiPoolElement} />
              <QiPoolBar
                poolRef={poolRef}
                pool={crafting.player!.stats.pool}
                maxpool={variables.maxpool}
                previewPool={previewPool}
              />
            </Box>
          </motion.div>

          {!isMobileLayout && (
            <>
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'flex-end',
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                  }}
                >
                  {(() => {
                    const positions = [
                      { left: '-7vw', bottom: '2vw', scale: 0.8, zIndex: 1 },
                      { left: '6vw', bottom: '2vw', scale: 0.8, zIndex: 1 },
                      { left: '2vw', bottom: '2.5vw', scale: 0.8, zIndex: 0 },
                    ];
                    return buffs
                      .filter((e) => e.displayLocation === 'companion')
                      .map((buff, i) => {
                        const pos = positions[i % positions.length];
                        return (
                          <Box
                            key={buff.name}
                            style={{
                              transform: `scale(${pos.scale})`,
                              zIndex: pos.zIndex,
                              bottom: pos.bottom,
                              left: pos.left,
                            }}
                            sx={{
                              position: 'absolute',
                              transformOrigin: 'bottom left',
                            }}
                          >
                            <CraftingCompanionComponent buff={buff} index={i} />
                          </Box>
                        );
                      });
                  })()}
                  <Box
                    sx={{
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    <AvatarComponent
                      techniqueRef={techniqueRef}
                      image={crafting.player!.image}
                      animations={crafting.player!.animations?.join(',') ?? ''}
                      getPosition={getPosition}
                    />
                  </Box>
                </Box>
                <BuffArc
                  buffs={buffs.filter((e) => e.displayLocation === 'avatar')}
                  getPosition={getPosition}
                />
              </Box>
            </>
          )}
        </Box>

        <Box
          id="craftingActionList"
          ref={setCraftingActionListElement}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            flexBasis: 0,
            minWidth: 0,
            mt: isMobileLayout ? 2 : 0,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              pointerEvents: 'none',
            }}
          />
          <ModUISlot name="craftingActionList" element={craftingActionListElement} />
          <MemoActionList onHoverAction={setHoveredTechnique} craftComplete={craftComplete} />
        </Box>
      </Box>
      <CraftingMessages getPosition={getPosition} />
      {showCompleteDialog && (
        <CraftCompleteDialog
          onShowCraftingLog={() => {
            setCraftingLogMode('detailed');
            setShowCraftingLog(true);
          }}
        />
      )}

      <Box
        style={{
          opacity: hideUI ? 0 : 1,
          bottom: !isMobileLayout ? 0 : undefined,
          top: isMobileLayout ? 0 : undefined,
          left: !isMobileLayout ? 0 : undefined,
          right: isMobileLayout ? 0 : undefined,
          zIndex: craftingLayer.screenButtons,
        }}
        sx={{
          display: 'flex',
          position: 'absolute',
          gap: 0.5,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Settings')} <span style={{ opacity: 0.7 }}>{t('(Esc)')}</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              onClick={(e) => {
                if (e.detail === 0) {
                  return;
                }

                setShowSettings(true);
                playSfx('PlayerDialogOpen');
              }}
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              sx={{
                position: 'initial',
                transform: 'none',
              }}
            >
              <Settings />
            </PlayerButton>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Current Stats')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              onClick={(e) => {
                if (e.detail === 0) {
                  return;
                }

                setShowCurrentStats(true);
                playSfx('PlayerDialogOpen');
              }}
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              sx={{
                position: 'initial',
                transform: 'none',
              }}
            >
              <AccountCircle />
            </PlayerButton>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Crafting Log')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              onClick={(e) => {
                if (e.detail === 0) {
                  return;
                }

                setShowCraftingLog(!showCraftingLog);
                playSfx('PlayerDialogOpen');
              }}
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              sx={{
                position: 'initial',
                transform: 'none',
              }}
            >
              <List />
            </PlayerButton>
          </GameTooltip>
        </Box>
      </Box>

      {showSettings && (
        <GameDialog
          id="crafting-screen-settings"
          onClose={() => setShowSettings(false)}
          width="sm"
          height="80vh"
          showBackdrop
          title={t('Settings')}
          removePad
        >
          <SettingsComponent playerComponent={PlayerComponent} />
        </GameDialog>
      )}

      {showCraftingLog && (
        <CraftingLog
          log={crafting.craftingLog ?? []}
          mode={craftingLogMode}
          onClose={() => {
            if (craftingLogMode === 'detailed') {
              setCraftingLogMode('compact');
              setShowCraftingLog(false);
            } else {
              setShowCraftingLog(false);
            }
          }}
        />
      )}

      {showCurrentStats && (
        <CurrentCraftingStatsDialog
          player={crafting.player!}
          recipe={crafting.recipe}
          recipeStats={crafting.recipeStats!}
          progressState={crafting.progressState!}
          playerRealm={player.realm}
          onClose={() => setShowCurrentStats(false)}
        />
      )}

      {/* Completion materials anchored at the cauldron's screen position.
          Rendered at the crafting screen level (above craftingTopBar's
          zIndex 1 stacking context) with a high zIndex so the parabola
          entry is not clipped by the cauldron's overflow:hidden and
          stays visible while arcing in from the bottom-left corner. */}
      {cauldronScreenBounds && (
        <Box
          style={{
            zIndex: craftingLayer.completionMaterials,
            left: cauldronScreenBounds.x + cauldronScreenBounds.width / 2,
            top: cauldronScreenBounds.y + cauldronScreenBounds.height / 2,
            scale: layout?.ingredientScale,
          }}
          sx={{
            position: 'fixed',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }}
        >
          <MemoCompletionMaterials animateEntry={animateEntry} />
        </Box>
      )}

      {/* Harmony type anchored at the cauldron's screen position. Rendered
          above the completion materials so the falling ingredients do not
          cover the harmony feedback the player needs to follow, and below the
          UI overlay so it cannot take clicks off the action bar: the cauldron
          bounds run down over the top rows of buttons. The craftingHarmony
          ref/ModUISlot still live inside the cauldron area above for mod
          discovery; the component itself is rendered here so it can break out
          of the craftingTopBar's stacking context. */}
      {cauldronScreenBounds && (
        <Box
          style={cssVariableStyle({
            '--harmony-size': `${cauldronScreenBounds.width}px`,
            zIndex: craftingLayer.harmony,
            left: cauldronScreenBounds.x,
            top: cauldronScreenBounds.y,
            width: inlineDimension(cauldronScreenBounds.width),
            height: inlineDimension(cauldronScreenBounds.height),
          })}
          sx={{
            position: 'fixed',
            pointerEvents: 'none',
          }}
        >
          <HarmonyTypeComponent />
        </Box>
      )}
    </Box>
  );
};
