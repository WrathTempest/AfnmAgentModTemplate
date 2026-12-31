import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { craftingTurnFlow } from '../../mcp/craftingTurnFlow';
import { Box } from '@mui/material';
import React, { ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { motion } from 'motion/react';
import CraftingActionComponent from '../../components/game/CraftingActionComponent';
import { CraftingTechniqueTooltip } from '../../components/tooltip/CraftingTechniqueTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { craftingActions } from '../../data/tutorial/tutorialIds';
import type { RootState } from '../../store';
import { consumePill, executeTechnique } from '../../store/slices/crafting/craftingSlice';
import { removeItem } from '../../store/slices/inventorySlice';
import { getCraftingVariables } from '../../util/craftingUtils';
import { getAvailableCraftingAutoUseItems } from '../../util/getAvailableCraftingAutoUseItems';
import { getEffectivePillToxicity } from '../../util/getEffectivePillToxicity';
import { recordCraftingActionUsed } from '../../store/slices/monthSlice';
import { CraftingTechnique } from '../../types/craftingTechnique';
import { getActionCost } from '../../util/getActionCost';
import { canUseAction, isAtMaxStacks } from './canUseAction';
import { waitAction } from '../../data/crafting/waitAction';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { craftingTechniqueFromKnown } from '../../util/craftingTechniqueFromKnown';
import { actionEntryMotion } from './useCraftingEntry';
import { getToxicityMultiplier } from '../../util/getResistance';
import { ControllerContext } from '../../components/controller/ControllerContext';

interface ActionListProps {
  onHoverAction?: (technique: CraftingTechnique | null) => void;
  craftComplete?: boolean;
}
const ActionList: React.FC<ActionListProps> = ({ onHoverAction, craftComplete }) => {
  const dispatch = useDispatch();
  const store = useStore<RootState>();
  const isMobileLayout = useMobileLayout();
  const [screenWidth, setScreenWidth] = useState(() => window.innerWidth);
  const { hideUI } = useContext(UIVisibilityContext);
  const controller = useContext(ControllerContext);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const player = useSelector((state: RootState) => state.crafting.player);
  const recipeStats = useSelector((state: RootState) => state.crafting.recipeStats);
  const progressState = useSelector((state: RootState) => state.crafting.progressState);
  const knownWait = useSelector((state: RootState) =>
    state.player.player.craftingTechniques.find((e) => e.technique === waitAction.name),
  );
  const waitTechnique = useMemo(
    () => craftingTechniqueFromKnown(knownWait ?? { technique: waitAction.name }),
    [knownWait],
  );

  // Consume any eligible auto-use items for the current turn before the technique
  // resolves, mirroring how combat fires auto-use pills at the start of a round.
  // Reads the freshest store state so the "start of turn" snapshot is accurate.
  const runCraftingAutoUse = useCallback(() => {
    const state = store.getState();
    const craft = state.crafting;
    const entity = craft.player;
    const recipe = craft.recipeStats;
    const progress = craft.progressState;
    if (!entity || !recipe || !progress) return;

    const slots = state.player.player.currentCraftingAutoUseLoadout?.slots;
    if (!slots || slots.length === 0) return;

    const variables = getCraftingVariables(entity, recipe, progress);
    const pillsPerRound = variables['pillsPerRound'] ?? 1;
    const toxMultiplier = getToxicityMultiplier(variables['resistance'] ?? 0);
    const availableToxicity = (entity.stats.maxtoxicity ?? 0) - (entity.stats.toxicity ?? 0);
    const trainingMode = craft.trainingMode !== undefined;

    const available = getAvailableCraftingAutoUseItems(
      slots,
      entity,
      recipe,
      progress,
      state.inventory.items,
      {
        recipeRealm: craft.recipe?.realm,
        consumedPills: craft.consumedPills,
        pillsPerRound,
        availableToxicity,
        getItemToxicity: (item) =>
          item.toxicity === 0
            ? 0
            : Math.max(1, Math.floor(getEffectivePillToxicity(item, entity.realm, toxMultiplier))),
      },
      // The crafting auto-use loadout has its own kill switch on the player
      // record. When the player disabled it, skip the lookup entirely so
      // neither the inventory nor the pill tracking are touched.
      state.player.player.craftingAutoUseEnabled ?? true,
    );

    for (const { item } of available) {
      const copy = { ...item, stacks: 1 };
      dispatch(consumePill(copy));
      // Training mode (Furnace) does not consume items from the inventory.
      if (!trainingMode) {
        dispatch(removeItem(copy));
      }
    }
  }, [dispatch, store]);

  const clickButton = useCallback(
    (technique: CraftingTechnique) => {
      runCraftingAutoUse();
      dispatch(executeTechnique(technique));
      dispatch(recordCraftingActionUsed(technique.name));
    },
    [dispatch, runCraftingAutoUse],
  );

  const variables =
    player && progressState && recipeStats
      ? getCraftingVariables(player, recipeStats, progressState)
      : {};

  // Mobile layout sizing constants
  const mobileItemSize = 55; // compact size in px
  const mobileItemBorder = 10; // 5px border on each side
  const mobileItemMargin = 4; // compact margin (0.5 * 8px)

  // Calculate max items per row based on screen width for mobile
  const calculateMaxItemsForScreen = (): number => {
    if (!isMobileLayout) {
      // Each item is mobileItemSize + border + margin-left
      const itemWidth = 80;
      const availableWidth = screenWidth * 0.6;
      return Math.max(1, Math.floor(availableWidth / itemWidth));
    }
    // Each item is mobileItemSize + border + margin-left
    const itemWidth = mobileItemSize + mobileItemBorder + mobileItemMargin;
    const availableWidth = screenWidth;
    return Math.max(1, Math.floor(availableWidth / itemWidth));
  };

  // Calculate optimal items per row for balanced distribution
  const calculateBalancedItemsPerRow = (totalItems: number): number => {
    const maxItemsPerRow = calculateMaxItemsForScreen();

    if (totalItems <= maxItemsPerRow) {
      return totalItems;
    }

    // Calculate the number of rows needed with max items per row
    const rowsWithPreferred = Math.ceil(totalItems / maxItemsPerRow);

    // Calculate items per row for balanced distribution
    const balancedItemsPerRow = Math.ceil(totalItems / rowsWithPreferred);

    return balancedItemsPerRow;
  };

  // Group techniques into rows
  const balancedTechniqueRows = useMemo(() => {
    if (!player) return [];
    const techniques = [...player.techniques, waitTechnique];
    const totalTechniques = techniques.length;

    if (totalTechniques === 0) return [];

    // On mobile, use flexWrap so return all as single array
    if (isMobileLayout) {
      return [techniques];
    }

    // On desktop, use balanced distribution
    const itemsPerRow = calculateBalancedItemsPerRow(totalTechniques);
    const rows: CraftingTechnique[][] = [];

    for (let i = 0; i < totalTechniques; i += itemsPerRow) {
      rows.push(techniques.slice(i, i + itemsPerRow));
    }

    return rows;
  }, [player, waitTechnique, isMobileLayout, screenWidth]);

  if (!player || !progressState || !recipeStats) {
    return null;
  }

  const createTechniqueButton = (technique: CraftingTechnique, index: number): ReactNode => {
    if (!technique || !technique.name) {
      return;
    }

    const conditionEffects =
      recipeStats.conditionType.conditionEffects[progressState.condition].effects;

    // Price the icon through getActionCost, the same helper the tooltip and the
    // engine use, so the number on the button is exactly what gets spent.
    const { poolCost, stabilityCost } = getActionCost(
      technique,
      player,
      recipeStats,
      progressState,
      variables,
    );

    const canUse =
      canUseAction(technique, variables, poolCost, progressState.condition) &&
      progressState.stability > 0 &&
      !craftComplete;

    const atMaxStacks = isAtMaxStacks(technique, variables);

    let successChance = technique.successChance + (variables.successChanceBonus || 0);
    conditionEffects.forEach((e) => {
      if (e.kind === 'chance') {
        successChance += e.bonus;
      }
    });

    return (
      <GameTooltip
        minimal
        disabled={hideUI}
        key={technique.name}
        provider={() => (
          <CraftingTechniqueTooltip
            minimal
            technique={technique}
            entity={player}
            recipe={recipeStats}
            progressState={progressState}
          />
        )}
      >
        <Box
          onMouseEnter={() => onHoverAction?.(technique)}
          onMouseLeave={() => onHoverAction?.(null)}
        >
          <CraftingActionComponent
            technique={technique}
            overridePoolCost={poolCost}
            overrideStabilityCost={stabilityCost}
            successChance={successChance}
            canUse={canUse}
            onClick={clickButton}
            keybinding={index + 1}
            highlight={progressState?.harmonyTypeData?.recommendedTechniqueTypes.includes(
              technique.type,
            )}
            lowlight={Boolean(
              progressState?.harmonyTypeData?.recommendedTechniqueTypes.length &&
              !progressState?.harmonyTypeData?.recommendedTechniqueTypes.includes(technique.type),
            )}
            compact={isMobileLayout}
            controllerDefault={index === 0}
            atMaxStacks={atMaxStacks}
          />
        </Box>
      </GameTooltip>
    );
  };
  return (
    <TutorialWrapper elementId={craftingActions}>
      <Box
        id="action-list"
        style={{
          width: isMobileLayout ? '100vw' : 'auto',
        }}
        sx={{
          mb: isMobileLayout ? 0.5 : 1,
          mr: isMobileLayout ? 0 : 3,
          pointerEvents: 'all',
        }}
      >
        <GameFlowBinding
          flow={() => craftingTurnFlow(store.getState, waitTechnique, clickButton)}
        />
        {balancedTechniqueRows.map((row, rowIndex) => (
          <Box
            key={rowIndex}
            style={{
              flexWrap: isMobileLayout ? 'wrap' : 'nowrap',
              justifyContent: isMobileLayout ? 'center' : 'flex-start',
            }}
            sx={{
              display: 'flex',
              mb: isMobileLayout ? 0 : 0.5,
            }}
          >
            {row.map((technique, techniqueIndex) => {
              const globalIndex =
                rowIndex * calculateBalancedItemsPerRow(player.techniques.length + 1) +
                techniqueIndex;
              // Per-button entry motion for the bottom-to-top wave. Total
              // comes from the player technique list plus the implicit
              // wait action, matching what's actually being rendered.
              const entry = actionEntryMotion({
                index: globalIndex,
                total: player.techniques.length + 1,
              });
              return (
                <motion.div
                  key={`${rowIndex}-${techniqueIndex}-${technique.name}`}
                  style={{
                    willChange: 'transform, opacity',
                  }}
                  initial={controller.active ? false : entry.initial}
                  animate={entry.animate}
                  transition={entry.transition}
                >
                  {createTechniqueButton(technique, globalIndex)}
                </motion.div>
              );
            })}
          </Box>
        ))}
      </Box>
    </TutorialWrapper>
  );
};
export const MemoActionList = React.memo(ActionList);
