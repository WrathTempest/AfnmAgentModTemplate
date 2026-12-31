import { z } from 'zod';
import { defineGameFlow } from '../../mcp/gameFlows';
import { useTutorialSurface } from '../../components/tutorial/tutorialContext';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box, Divider, Popover, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { OldPaper } from '../../components/mui/ThemeProvider';
import type { AppDispatch, RootState } from '../../store';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import {
  addItem,
  addItemBatch,
  removeItem,
  removeItemBatch,
} from '../../store/slices/inventorySlice';
import {
  placeShardInGrid,
  removeShardFromGrid,
  removeAllShardsFromGrid,
  replacePlacedShards,
  updateCurrentDelveLayout,
  insertDelveSource,
  removeDelveSource,
  startRun,
  exitDelve,
} from '../../store/slices/soulShardDelveSlice';
import { startEvent } from '../../store/slices/event/eventSlice';
import { getQitherSourcePower, isQitherSource } from '../../util/getQitherSourcePower';
import { ItemPicker } from '../../components/game/ItemPicker';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { PillarShardTooltip } from '../../components/tooltip/PillarShardTooltip';
import { GameEvent, PillarShardItem, PillarPatternItem } from '../../types';
import {
  SoulShardDelveConfig,
  GridSimulationResult,
  SavedDelveLayout,
  PersistedPlacedShard,
} from '../../types/soulShardDelve';
import { getFullItem } from '../../util/getFullItem';
import { generateDelveLayoutName } from '../../util/generateLoadoutName';
import { t } from '../../util/translation';
import uuid from 'v4-uuid';
import { ShardGrid } from '../pillarGrid/ShardGrid';
import {
  buildDelveSimulation,
  computeIntensityQither,
  fixedCellToShard,
  DelveSimulationResult,
} from './soulShardDelveSimulation';
import { GameDialog } from '../../components/game/GameDialog';
import { generateDelveGrid } from './generateDelveGrid';
import { DelveProgressBar } from './DelveProgressBar';
import { DelveFixedCellOverlay } from './DelveFixedCellOverlay';
import { DelveEnterDialog } from './DelveEnterDialog';
import { DelveIntensityRewardsPanel } from './DelveIntensityRewardsPanel';
import { DelveLayoutManager } from './DelveLayoutManager';
import { locationMap } from '../../data/locations/locations';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { delveEnterButton } from '../../data/tutorial/tutorialIds';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { pillarLayoutFlow } from '../../mcp/pillarLayoutFlow';

interface SoulShardDelveGridProps {
  config: SoulShardDelveConfig;
}

// Step kinds that are safe to replay on a past vision: narration, dialogue, and
// the visual portrait set/clear steps used to frame speech bubbles. Everything
// else (addItem, unlockTechnique, flag, money, etc.) mutates persistent game
// state and must be skipped so a replay is purely narrative.
const REPLAY_VISION_STEP_KINDS = new Set<string>([
  'text',
  'speech',
  'setCharacter',
  'pose',
  'setMultiCharacter',
  'clearCharacter',
]);

const stripStateModifyingSteps = (event: GameEvent): GameEvent => ({
  ...event,
  steps: event.steps.filter((step) => REPLAY_VISION_STEP_KINDS.has(step.kind)),
});

export const SoulShardDelveGrid: React.FC<SoulShardDelveGridProps> = ({ config }) => {
  const dispatch = useDispatch<AppDispatch>();
  useTutorialSurface(tutorialContexts.soulShardDelve, 0);
  // The context store from the Provider; needed inside handlePlaceShard so each
  // call reads the post-dispatch state instead of the React-rendered snapshot.
  const store = useStore<RootState>();
  const playSfx = usePlaySfx();

  const delveKey = useSelector((state: RootState) => state.soulShardDelve.delveKey);
  const progression = useSelector(
    (state: RootState) => state.soulShardDelve.progression?.[delveKey ?? ''],
  );
  const inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);
  const player = useSelector((state: RootState) => state.player.player);

  const placedShards = progression?.placedShards ?? [];
  const savedLayouts = progression?.savedLayouts ?? [];
  const currentLayout = progression?.currentLayout;
  const thresholdIndex = progression?.thresholdIndex ?? 0;
  const sourcePower = progression?.sourcePower ?? 0;
  const sourceItem = progression?.sourceItem;
  const accumulatedQither = progression?.accumulatedQither ?? 0;
  const thresholdCount = config.thresholdEvents.length;
  const isFullyComplete = thresholdIndex >= thresholdCount;

  // Auto-save the live grid into the active layout, mirroring the pillar grid. Seeds an
  // initial layout when none exists, then keeps its placed shards (and auto-name) in sync.
  useEffect(() => {
    if (!delveKey) return;
    if (!currentLayout) {
      dispatch(
        updateCurrentDelveLayout({
          name: generateDelveLayoutName(placedShards.map((s) => s.shardName)),
          id: uuid(),
          autoName: true,
          placedShards,
          delveKey,
        }),
      );
      return;
    }
    const updated: SavedDelveLayout = {
      ...currentLayout,
      placedShards,
      delveKey,
    };
    if (updated.autoName) {
      updated.name = generateDelveLayoutName(placedShards.map((s) => s.shardName));
    }
    if (JSON.stringify(currentLayout.placedShards) !== JSON.stringify(placedShards)) {
      dispatch(updateCurrentDelveLayout(updated));
    }
  }, [placedShards, currentLayout, delveKey, dispatch]);

  const [pendingSimResult, setPendingSimResult] = useState<DelveSimulationResult | null>(null);
  const [showRemoveAllConfirm, setShowRemoveAllConfirm] = useState(false);
  const [showRemoveAbsorbersConfirm, setShowRemoveAbsorbersConfirm] = useState(false);
  const [showVisionsDialog, setShowVisionsDialog] = useState(false);
  const [sourcePickerOpen, setSourcePickerOpen] = useState(false);
  const [sourcePickerAnchor, setSourcePickerAnchor] = useState<{
    top: number;
    left: number;
  }>({
    top: 0,
    left: 0,
  });
  const [latestSim, setLatestSim] = useState<GridSimulationResult | null>(null);
  const [flowLayoutVersion, setFlowLayoutVersion] = useState(0);

  const height = window.innerHeight;
  const shardRows = Math.floor((height - 100) / 75);

  const delveLocation = locationMap[config.location];

  // Generate the procedural grid. The full grid (every threshold) is always
  // generated; cells beyond the current threshold are returned as inactive.
  const generatedGrid = useMemo(
    () => generateDelveGrid(config, thresholdIndex, thresholdCount, sourcePower),
    [config, thresholdIndex, thresholdCount, sourcePower],
  );

  const gridCells = useMemo(() => Array.from(generatedGrid.gridCells), [generatedGrid.gridCells]);
  const inactiveCells = useMemo(
    () => Array.from(generatedGrid.inactiveCells),
    [generatedGrid.inactiveCells],
  );
  const fixedCells = generatedGrid.fixedCells;
  const inactiveFixedCells = generatedGrid.inactiveFixedCells;
  const fixedPositions = useMemo(() => new Set(Object.keys(fixedCells)), [fixedCells]);

  // Grid dimensions for sizing span the full grid (active + inactive cells), so
  // the inactive regions are always visible at their final position.
  const { gridWidth, gridHeight, gridMinX, gridMinY } = useMemo(() => {
    let gMinX = Infinity,
      gMinY = Infinity,
      gMaxX = -Infinity,
      gMaxY = -Infinity;
    for (const key of [...gridCells, ...inactiveCells]) {
      const [x, y] = key.split('-').map(Number);
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
    }
    return {
      gridWidth: gMaxX - gMinX + 1,
      gridHeight: gMaxY - gMinY + 1,
      gridMinX: gMinX,
      gridMinY: gMinY,
    };
  }, [gridCells, inactiveCells]);

  // Inventory: filter out qither sources (player can't place sources in a delve)
  const inventoryShards = useMemo(
    () =>
      inventory.items
        .map(getFullItem)
        .filter((e): e is PillarShardItem => e.kind === 'pillar_shard' && !!(e.inputs || e.portal)),
    [inventory.items],
  );

  // Pillar patterns
  const inventoryPatterns = useMemo(
    () =>
      inventory.items
        .map(getFullItem)
        .filter((e): e is PillarPatternItem => e.kind === 'pillar_pattern'),
    [inventory.items],
  );

  const canUsePatterns = useMemo(() => {
    const result = new Set<string>();
    for (const pattern of inventoryPatterns) {
      const required = new Map<string, number>();
      for (const s of pattern.shards) required.set(s.name, (required.get(s.name) ?? 0) + 1);
      let canUse = true;
      for (const [name, count] of required) {
        const owned = inventory.items.find((i) => i.name === name)?.stacks ?? 0;
        if (owned < count) {
          canUse = false;
          break;
        }
      }
      if (canUse) result.add(pattern.name);
    }
    return result;
  }, [inventoryPatterns, inventory.items]);

  // Simulation entries: fixed cells + player shards
  const simulationEntries = useMemo(() => {
    const entries: {
      shard: PillarShardItem;
      pos: { x: number; y: number; rotation: number };
      variantIndex?: number;
    }[] = [];
    for (const [posKey, cell] of Object.entries(fixedCells)) {
      const parts = posKey.split('-');
      const x = parseInt(parts[0], 10);
      const y = parseInt(parts[1], 10);
      entries.push({
        shard: fixedCellToShard(posKey, cell),
        pos: { x, y, rotation: cell.rotation },
      });
    }
    for (const placed of placedShards) {
      const item = getFullItem({ name: placed.shardName });
      if (item?.kind === 'pillar_shard') {
        entries.push({
          shard: item,
          pos: { x: placed.x, y: placed.y, rotation: placed.rotation },
          variantIndex: placed.variantIndex,
        });
      }
    }
    return entries;
  }, [fixedCells, placedShards]);

  const normalizedPlacedShards = useMemo(
    () =>
      placedShards.map((s) => ({
        shardName: s.shardName,
        x: s.x,
        y: s.y,
        rotation: s.rotation,
        variantIndex: s.variantIndex,
      })),
    [placedShards],
  );

  const currentTotalQither = useMemo(
    () => (latestSim ? computeIntensityQither(latestSim, fixedCells, normalizedPlacedShards) : 0),
    [latestSim, fixedCells, normalizedPlacedShards],
  );

  // Track fixed node activation status
  const fixedNodeStatus = useMemo(() => {
    if (!latestSim) return { activated: 0, total: 0, allActivated: false };
    const fixedNodeKeys = Object.entries(fixedCells)
      .filter(([, cell]) => cell.isNode)
      .map(([key]) => key);
    const total = fixedNodeKeys.length;
    const activated = fixedNodeKeys.filter((key) =>
      latestSim.activatedShards.some((a) => a.position === key && (a.power ?? 0) > 0),
    ).length;
    return { activated, total, allActivated: total > 0 && activated === total };
  }, [fixedCells, latestSim]);

  // ─── Callbacks ───
  // Reads the freshest inventory directly from the store on each
  // call. handlePlaceShard is invoked once per shard inside a synchronous loop
  // (placeLiftedShardsAtCell); closing over the React-rendered values would
  // mean every iteration starts from the same stale snapshot and the last
  // dispatch overwrites the others. PillarGrid.handlePlaceShard uses the same
  // pattern for the same reason.
  const handlePlaceShard = (
    shard: PillarShardItem,
    x: number,
    y: number,
    rotation: number,
    variantIndex: number,
    _needsTile: boolean,
    ctrlPressed: boolean,
  ): boolean => {
    const fresh = store.getState();
    const freshInventory = fresh.inventory.items.find((s) => s.name === shard.name);

    dispatch(placeShardInGrid({ shardName: shard.name, x, y, rotation, variantIndex }));
    dispatch(removeItem({ name: shard.name, stacks: 1 }));

    // Ctrl-continue: keep lifted if more available. Soul mode strips the pillar
    // rules a shard carries (variants, maxInstances), so the placement limit is
    // deliberately not checked here: inventory stock is the only cap.
    if (ctrlPressed && shard.inputs) {
      // Stacks > 1 (pre-removal): at least one stack remains after the removeItem
      // dispatch above, so the player can keep placing with Ctrl.
      if (freshInventory && freshInventory.stacks > 1) {
        playSfx('SelectItem');
        return true;
      }
    }
    return false;
  };

  const handlePickUpShard = (x: number, y: number) => {
    const found = placedShards.find((s) => s.x === x && s.y === y);
    if (!found) return null;
    dispatch(removeShardFromGrid({ x, y }));
    dispatch(addItem({ name: found.shardName, stacks: 1 }));
    return {
      shardName: found.shardName,
      x: found.x,
      y: found.y,
      rotation: found.rotation,
      variantIndex: found.variantIndex,
    };
  };

  const handlePreVariantSelection = (shardName: string) => {
    dispatch(removeItem({ name: shardName, stacks: 1 }));
  };

  // Commit after the variant selector: the inventory stack was already removed
  // in handlePreVariantSelection, so only place the shard here (no removeItem).
  const handleCommitVariant = (
    shard: PillarShardItem,
    x: number,
    y: number,
    rotation: number,
    variantIndex: number,
  ) => {
    dispatch(placeShardInGrid({ shardName: shard.name, x, y, rotation, variantIndex }));
  };

  const handleCancelVariant = (shardName: string) => {
    dispatch(addItem({ name: shardName, stacks: 1 }));
  };

  const handlePlacePattern = (
    pattern: PillarPatternItem,
    patternRotation: number,
    anchorGridX: number,
    anchorGridY: number,
  ) => {
    const rotatePoint = (px: number, py: number, steps: number) => {
      let rx = px;
      let ry = py;
      for (let i = 0; i < steps % 4; i++) {
        const tmp = rx;
        rx = -ry;
        ry = tmp;
      }
      return { x: rx, y: ry };
    };
    const rotatedShards = pattern.shards.map((s) => {
      const rotated = rotatePoint(s.pos.x, s.pos.y, patternRotation);
      return {
        name: s.name,
        absX: anchorGridX + rotated.x,
        absY: anchorGridY + rotated.y,
        rotation: (s.pos.rotation + patternRotation) % 4,
      };
    });

    // Remove existing player shards at pattern positions
    for (const rs of rotatedShards) {
      const found = placedShards.find((s) => s.x === rs.absX && s.y === rs.absY);
      if (found) {
        dispatch(removeShardFromGrid({ x: rs.absX, y: rs.absY }));
        dispatch(addItem({ name: found.shardName, stacks: 1 }));
      }
    }

    // Place pattern shards and remove from inventory
    const itemsToRemove = new Map<string, number>();
    for (const rs of rotatedShards) {
      dispatch(
        placeShardInGrid({
          shardName: rs.name,
          x: rs.absX,
          y: rs.absY,
          rotation: rs.rotation,
          variantIndex: 0,
        }),
      );
      itemsToRemove.set(rs.name, (itemsToRemove.get(rs.name) ?? 0) + 1);
    }
    dispatch(
      removeItemBatch(
        Array.from(itemsToRemove.entries()).map(([name, stacks]) => ({
          name,
          stacks,
        })),
      ),
    );
  };

  const handleEnterDelve = () => {
    if (!latestSim) return;
    const currentDay = (calendar.year - 1066) * 360 + (calendar.month - 1) * 30 + calendar.day;
    const runSeed = currentDay * 31 + config.key.length * 7;
    const result = buildDelveSimulation(
      latestSim,
      fixedCells,
      normalizedPlacedShards,
      config,
      runSeed,
      thresholdIndex,
    );
    setPendingSimResult(result);
    playSfx('Hover');
  };

  const handleConfirmEnter = () => {
    if (!pendingSimResult) return;
    dispatch(
      startRun({
        nodes: pendingSimResult.nodes,
        progressQither: pendingSimResult.totalQither,
        difficultyMultiplier: pendingSimResult.difficultyMultiplier,
        initialRewards: pendingSimResult.nodeRewards,
      }),
    );
    setPendingSimResult(null);
    playSfx('Confirm');
  };

  const handleRemoveAll = () => {
    placedShards.forEach((s) => dispatch(addItem({ name: s.shardName, stacks: 1 })));
    dispatch(removeAllShardsFromGrid());
    setShowRemoveAllConfirm(false);
    playSfx('Cancel');
  };

  const placedAbsorberCount = useMemo(
    () =>
      placedShards.filter((s) => {
        const item = getFullItem({ name: s.shardName });
        return (
          item?.kind === 'pillar_shard' && Boolean(item.inputs && !item.output && !item.portal)
        );
      }).length,
    [placedShards],
  );

  const handleRemoveAbsorbers = () => {
    const remaining: PersistedPlacedShard[] = [];
    const toReturn = new Map<string, number>();
    for (const s of placedShards) {
      const item = getFullItem({ name: s.shardName });
      const isAbsorber =
        item?.kind === 'pillar_shard' && Boolean(item.inputs && !item.output && !item.portal);
      if (isAbsorber) {
        toReturn.set(s.shardName, (toReturn.get(s.shardName) ?? 0) + 1);
      } else {
        remaining.push(s);
      }
    }
    for (const [name, stacks] of toReturn) {
      dispatch(addItem({ name, stacks }));
    }
    dispatch(replacePlacedShards(remaining));
    setShowRemoveAbsorbersConfirm(false);
    playSfx('Cancel');
  };

  // Load a layout onto the grid: return the currently placed shards to inventory, then
  // place as many of the layout's shards as the player can afford (mirrors the pillar grid).
  const handleSwitchLayout = (layout: SavedDelveLayout) => {
    const localInventory = new Map<string, number>();
    inventory.items.forEach((item) => localInventory.set(item.name, item.stacks));

    const itemsToAdd = new Map<string, number>();
    placedShards.forEach((s) => {
      itemsToAdd.set(s.shardName, (itemsToAdd.get(s.shardName) ?? 0) + 1);
      localInventory.set(s.shardName, (localInventory.get(s.shardName) ?? 0) + 1);
    });

    const shardsToPlace: PersistedPlacedShard[] = [];
    const itemsToRemove = new Map<string, number>();
    layout.placedShards.forEach((layoutShard) => {
      const available = localInventory.get(layoutShard.shardName) ?? 0;
      if (available > 0) {
        shardsToPlace.push({ ...layoutShard });
        localInventory.set(layoutShard.shardName, available - 1);
        itemsToRemove.set(
          layoutShard.shardName,
          (itemsToRemove.get(layoutShard.shardName) ?? 0) + 1,
        );
      }
    });

    if (itemsToAdd.size > 0) {
      dispatch(
        addItemBatch(
          Array.from(itemsToAdd.entries()).map(([name, stacks]) => ({
            name,
            stacks,
          })),
        ),
      );
    }
    if (itemsToRemove.size > 0) {
      dispatch(
        removeItemBatch(
          Array.from(itemsToRemove.entries()).map(([name, stacks]) => ({
            name,
            stacks,
          })),
        ),
      );
    }

    dispatch(replacePlacedShards(shardsToPlace));
    playSfx('Confirm');
  };

  const handleExit = () => {
    dispatch(exitDelve());
    playSfx('Cancel');
  };

  const handleInsertSource = (itemName: string, power: number) => {
    if (!delveKey) return;
    // Return the previously inserted source to the inventory before swapping.
    if (sourceItem) dispatch(addItem({ name: sourceItem, stacks: 1 }));
    dispatch(removeItem({ name: itemName, stacks: 1 }));
    dispatch(insertDelveSource({ delveKey, power, itemName }));
    setSourcePickerOpen(false);
    playSfx('Confirm');
  };

  const handleRemoveSource = () => {
    if (!delveKey || !sourceItem) return;
    dispatch(addItem({ name: sourceItem, stacks: 1 }));
    dispatch(removeDelveSource({ delveKey }));
    setSourcePickerOpen(false);
    playSfx('Cancel');
  };

  const handleRevisitVision = (index: number) => {
    const event = config.thresholdEvents[index];
    if (!event || !player) return;
    setShowVisionsDialog(false);
    playSfx('BreakthroughItemRemove');
    dispatch(startEvent({ player, gameEvent: stripStateModifyingSteps(event) }));
  };

  // ─── Fixed cell overlay (rendered inside the zoom container) ───
  const fixedCellOverlay = useCallback(
    (params: {
      midX: number;
      midY: number;
      xStart: number;
      yStart: number;
      tileSize: number;
      gridSim: GridSimulationResult;
    }) => (
      <DelveFixedCellOverlay
        {...params}
        fixedCells={fixedCells}
        inactiveFixedCells={inactiveFixedCells}
        sourcePower={sourcePower}
        onSourceClick={(clientX, clientY) => {
          setSourcePickerAnchor({ top: clientY, left: clientX });
          setSourcePickerOpen(true);
        }}
      />
    ),
    [fixedCells, inactiveFixedCells, sourcePower],
  );

  // ─── Delve control panel (right side) ───
  const controlPanel = (
    <Box
      data-controller-region="delve-controls"
      data-controller-axis="vertical"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onMouseMove={(e) => e.stopPropagation()}
      sx={{
        position: 'absolute',
        top: '50%',
        right: 20,
        transform: 'translateY(-50%)',
        zIndex: 300,
        minWidth: 200,
        maxWidth: 240,
        pointerEvents: 'auto',
      }}
    >
      <Box
        sx={{
          position: 'relative',
        }}
      >
        <OldPaper
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            opacity: 0.9,
          }}
        />
        <Box sx={{ position: 'relative', p: 2 }}>
          <Typography
            sx={{
              color: 'white',
              fontFamily: 'fancyFont',
              fontSize: '120%',
              textAlign: 'center',
              mb: 1.5,
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            }}
          >
            {t(delveLocation.displayName ?? delveLocation.name)}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <TutorialWrapper elementId={delveEnterButton}>
              <GameButton
                onClick={handleEnterDelve}
                onMouseEnter={() => playSfx('Hover')}
                disabled={!fixedNodeStatus.allActivated || sourcePower <= 0}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '100%',
                      fontWeight: 600,
                    }}
                  >
                    {t('Enter Delve')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '70%',
                      color: 'rgba(255,255,255,0.6)',
                    }}
                  >
                    {fixedNodeStatus.activated}/{fixedNodeStatus.total} {t('nodes activated')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '70%',
                      color: 'rgba(255,255,255,0.6)',
                    }}
                  >
                    {sourcePower > 0 ? 1 : 0}/1 {t('source')}
                  </Typography>
                </Box>
              </GameButton>
            </TutorialWrapper>
            <GameButton
              onClick={() => setShowRemoveAbsorbersConfirm(true)}
              onMouseEnter={() => playSfx('Hover')}
              disabled={placedAbsorberCount === 0}
            >
              {t('Remove Absorbers')}
            </GameButton>
            <GameButton
              onClick={() => setShowRemoveAllConfirm(true)}
              onMouseEnter={() => playSfx('Hover')}
              disabled={placedShards.length === 0}
            >
              {t('Remove All')}
            </GameButton>
            <GameButton
              onClick={() => {
                setShowVisionsDialog(true);
                playSfx('Hover');
              }}
              onMouseEnter={() => playSfx('Hover')}
              disabled={thresholdIndex === 0}
            >
              {t('Revisit Visions')}
            </GameButton>
            <DelveIntensityRewardsPanel
              intensityRewards={config.intensityRewards}
              currentRunQither={currentTotalQither}
              claimedIntensityRewards={progression?.claimedIntensityRewards ?? 0}
            />
            <DelveLayoutManager
              delveKey={delveKey ?? config.key}
              currentLayout={currentLayout}
              savedLayouts={savedLayouts}
              placedShards={placedShards}
              inventoryItems={inventory.items}
              onSwitchLayout={handleSwitchLayout}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  // ─── Exit button ───
  const exitButton = (
    <GameIconButton
      data-controller-close
      onMouseEnter={() => playSfx('Hover')}
      onClick={handleExit}
      sx={{
        position: 'absolute',
        top: 70,
        right: 30,
        width: '75px',
        height: '75px',
        zIndex: 400,
        pointerEvents: 'auto',
      }}
      onMouseDown={(e) => e.stopPropagation()}
      aria-label="Exit Delve"
    >
      <Close fontSize="large" />
    </GameIconButton>
  );

  return (
    <>
      <GameFlowBinding flow={() => defineGameFlow(z.object({ source: z.string().nullable() }).strict(), {
        name: 'configure_delve_source',
        description: 'Insert one owned qither source, returning the previous source, or remove it with null.',
        priority: 0,
        state: { sourceItem, sourcePower },
        options: inventory.items.map(getFullItem).filter(isQitherSource).map(item => ({ id: item.name, quantity: item.stacks, power: getQitherSourcePower(item) })),
        plan(input) {
          if (!delveKey) throw new Error('Delve unavailable.');
          if (input.source === null) return { summary: { remove: sourceItem }, commit: handleRemoveSource };
          const item = inventory.items.map(getFullItem).find(item => item.name === input.source && item.stacks > 0 && isQitherSource(item));
          if (!item) throw new Error('Source unavailable.');
          const power = getQitherSourcePower(item);
          return { summary: { source: item.name, power }, commit: () => handleInsertSource(item.name, power) };
        },
      })} />
      <GameFlowBinding flow={() => pillarLayoutFlow({
        grid: gridCells,
        shards: placedShards.map((entry) => ({ shard: entry.shardName, pos: { x: entry.x, y: entry.y, rotation: entry.rotation }, variantIndex: entry.variantIndex })),
        tilePool: 0,
        inventory: inventory.items,
        delve: { fixedEntries: simulationEntries.filter((entry) => fixedPositions.has(`${entry.pos.x}-${entry.pos.y}`)) },
        commit: (_grid, shards) => {
          handleSwitchLayout({ id: currentLayout?.id ?? uuid(), name: currentLayout?.name ?? '', autoName: true, delveKey: delveKey ?? '', placedShards: shards.map((entry) => ({ shardName: entry.shard, ...entry.pos, variantIndex: entry.variantIndex ?? 0 })) });
          setFlowLayoutVersion((version) => version + 1);
        },
      })} />
      <DelveProgressBar
        accumulatedQither={accumulatedQither}
        thresholdIndex={thresholdIndex}
        thresholdCount={thresholdCount}
        isFullyComplete={isFullyComplete}
        configIcon={delveLocation.icon}
        nodeQither={currentTotalQither}
      />
      <ShardGrid
        key={flowLayoutVersion}
        gridCells={gridCells}
        inactiveCells={inactiveCells}
        simulationEntries={simulationEntries}
        placedShards={normalizedPlacedShards}
        availableShards={inventoryShards}
        availablePatterns={inventoryPatterns}
        canUsePatterns={canUsePatterns}
        placedShardCounts={{}}
        shardRows={shardRows}
        hideVariantIndicator
        inventoryCategoryTitles={{ essenceAbsorption: t('Soul Fragments') }}
        allowTilePlacement={false}
        removePlacedShardOnRightClick
        tilePool={0}
        fixedPositions={fixedPositions}
        shouldSkipVariant={(shard) => !shard.portal}
        tilesX={gridWidth}
        tilesY={gridHeight}
        midXOverride={-gridMinX}
        midYOverride={-gridMinY}
        onPlaceShard={handlePlaceShard}
        onPickUpShard={handlePickUpShard}
        onPreVariantSelection={handlePreVariantSelection}
        onCommitVariant={handleCommitVariant}
        onCancelVariant={handleCancelVariant}
        onPlacePattern={handlePlacePattern}
        onSimulationChange={setLatestSim}
        controlPanel={controlPanel}
        exitButton={exitButton}
        fixedCellOverlay={fixedCellOverlay}
        playerRealm="lifeFlourishing"
      />
      {/* Remove Absorbers confirmation */}
      {showRemoveAbsorbersConfirm && (
        <GameDialog
          id="soul-shard-delve-remove-absorbers"
          onClose={() => setShowRemoveAbsorbersConfirm(false)}
          showBackdrop
          width="sm"
          height="20vh"
          title={t('Remove Absorbers?')}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              mt: 5,
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                textAlign: 'center',
              }}
            >
              {t('This will return all {count} absorber shards to your inventory.', {
                count: placedAbsorberCount,
              })}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Box
              sx={{
                display: 'flex',
                mt: 3,
              }}
            >
              <GameButton
                onClick={() => {
                  setShowRemoveAbsorbersConfirm(false);
                  playSfx('DialogClose');
                }}
              >
                <Typography>{t('Cancel')}</Typography>
              </GameButton>
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <GameButton sx={{ color: '#fc7e7e' }} onClick={handleRemoveAbsorbers}>
                <Typography>{t('Remove Absorbers')}</Typography>
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {/* Remove All confirmation */}
      {showRemoveAllConfirm && (
        <GameDialog
          id="soul-shard-delve-remove-all"
          onClose={() => setShowRemoveAllConfirm(false)}
          showBackdrop
          width="sm"
          height="20vh"
          title={t('Remove All?')}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              mt: 5,
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                textAlign: 'center',
              }}
            >
              {t('This will return all {count} shards to your inventory.', {
                count: placedShards.length,
              })}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Box
              sx={{
                display: 'flex',
                mt: 3,
              }}
            >
              <GameButton
                onClick={() => {
                  setShowRemoveAllConfirm(false);
                  playSfx('DialogClose');
                }}
              >
                <Typography>{t('Cancel')}</Typography>
              </GameButton>
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <GameButton sx={{ color: '#fc7e7e' }} onClick={handleRemoveAll}>
                <Typography>{t('Remove All')}</Typography>
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {/* Qither source picker */}
      <Popover
        open={sourcePickerOpen}
        anchorReference="anchorPosition"
        anchorPosition={sourcePickerAnchor}
        onClose={() => setSourcePickerOpen(false)}
        transitionDuration={0}
        sx={{ userSelect: 'none' }}
      >
        <Box
          onMouseDown={(e) => e.stopPropagation()}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: 360,
            height: 420,
          }}
        >
          {(() => {
            const current = sourceItem ? getFullItem({ name: sourceItem }) : undefined;
            if (!current || current.kind !== 'pillar_shard') return null;
            return (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    mt: 1,
                    alignItems: 'center',
                  }}
                >
                  <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t('Current')}
                  </Typography>
                  <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    mr: 1,
                    mb: 1,
                  }}
                >
                  <GameTooltip provider={() => <PillarShardTooltip item={current} />}>
                    <Box
                      sx={{
                        mt: 1,
                        ml: 1,
                      }}
                    >
                      <ItemComponent item={current} equipped={false} />
                    </Box>
                  </GameTooltip>
                  <Box
                    sx={{
                      ml: 1,
                    }}
                  >
                    <GameButton
                      sx={{ color: '#fc7e7e' }}
                      onClick={handleRemoveSource}
                      onMouseEnter={() => playSfx('Hover')}
                    >
                      {t('Remove Source')}
                    </GameButton>
                  </Box>
                </Box>
              </>
            );
          })()}
          <ItemPicker
            isValid={(item) => isQitherSource(item)}
            onClick={(item) => handleInsertSource(item.name, getQitherSourcePower(item))}
            noValidMessage={t('You are not carrying any qither sources.')}
          />
        </Box>
      </Popover>
      {pendingSimResult && (
        <DelveEnterDialog
          pendingSimResult={pendingSimResult}
          config={config}
          thresholdIndex={thresholdIndex}
          claimedIntensityRewards={progression?.claimedIntensityRewards ?? 0}
          onClose={() => setPendingSimResult(null)}
          onConfirm={handleConfirmEnter}
        />
      )}
      {/* Revisit visions dialog */}
      {showVisionsDialog && (
        <GameDialog
          id="soul-shard-delve-revisit-visions"
          onClose={() => setShowVisionsDialog(false)}
          showBackdrop
          width="sm"
          height="60vh"
          title={t('Revisit Visions')}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              mt: 3,
              px: 3,
              gap: 1.5,
            }}
          >
            <Typography
              sx={{
                fontSize: '110%',
                textAlign: 'center',
                color: 'rgba(255,255,255,0.7)',
              }}
            >
              {t('Replay any vision you have already witnessed.')}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                overflow: 'auto',
                mt: 2,
              }}
            >
              {Array.from({ length: thresholdIndex }, (_, i) => i).map((i) => (
                <GameButton
                  key={`vision-${i}`}
                  onClick={() => handleRevisitVision(i)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '110%',
                        fontWeight: 600,
                      }}
                    >
                      {t('Vision {n}', { n: i + 1 })}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '80%',
                        color: 'rgba(255,255,255,0.6)',
                      }}
                    >
                      {t('Delve Threshold')}
                    </Typography>
                  </Box>
                </GameButton>
              ))}
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
