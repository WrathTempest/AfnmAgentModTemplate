import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PillarShardItem, PillarPatternItem } from '../../types';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { RootState } from '../../store';
import { itemMap } from '../../data/items/items';
import { getFullItem } from '../../util/getFullItem';
import { planPillarBoardEdit } from '../../store/pillarBoardAction';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { updateCurrentPillarLayout } from '../../store/slices/playerSlice';
import { getPillarTilePool } from './pillarUtils';
import { initialGrid } from './initialGrid';
import { StabilityDisplay } from './StabilityDisplay';
import { PillarControlPanel } from './PillarControlPanel';
import { PillarOverviewDialog } from './PillarOverviewDialog';
import { PillarExpansionDialog } from './PillarExpansionDialog';
import { generatePillarLayoutName } from '../../util/generateLoadoutName';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import uuid from 'v4-uuid';
import { t } from '../../util/translation';
import { isDevBuild } from '../../util/devMode';
import { ShardGrid } from './ShardGrid';
import { GridSimulationResult } from '../../types/soulShardDelve';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { pillarLayoutFlow } from '../../mcp/pillarLayoutFlow';

type BoardLayout = NonNullable<RootState['player']['player']['currentPillarLayout']>['layout'];

const _TILE_SIZE = 50;

// Stable empty fallbacks. When pillarCreation is not yet initialised, reading
// `?? []` inline would hand out a brand-new array every render, which makes
// simulationEntries and gridSimulation recompute each render and fires
// ShardGrid's onSimulationChange effect endlessly (Maximum update depth
// exceeded). Sharing a single reference keeps those memos stable.
const EMPTY_GRID: string[] = [];
const EMPTY_SHARDS: NonNullable<RootState['breakthrough']['pillarCreation']>['shards'] = [];

export const PillarGrid: React.FC = () => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  // The context store from the Provider; the module-level `store` export is a
  // detached placeholder that never receives game dispatches.
  const store = useStore<RootState>();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  const rawGrid = breakthrough.pillarCreation?.grid;
  const grid = Array.isArray(rawGrid) ? rawGrid : EMPTY_GRID;
  const rawPlacedShards = breakthrough.pillarCreation?.shards;
  const placedShards = Array.isArray(rawPlacedShards) ? rawPlacedShards : EMPTY_SHARDS;
  const tilePool = useSelector((state: RootState) =>
    getPillarTilePool(state.breakthrough.pillarCreation, state.gameData.flags),
  );

  const [undoHistory, setUndoHistory] = useState<BoardLayout[]>([]);
  // Multi-shard gestures share one checkpoint until the board re-renders.
  // An input handler retained by the controller must use that latest checkpoint.
  const visibleBoard = useRef<BoardLayout>({ grid, shards: placedShards });
  useLayoutEffect(() => {
    visibleBoard.current = { grid, shards: placedShards };
  }, [grid, placedShards]);
  const rememberBoard = () => {
    const previous = visibleBoard.current;
    setUndoHistory((history) =>
      history.at(-1) === previous ? history : [...history.slice(-49), previous],
    );
  };

  // ─── Pillar-specific state ───
  const [isPlacingTiles, setIsPlacingTiles] = useState(false);
  const [flowLayoutVersion, setFlowLayoutVersion] = useState(0);
  const [showExpansionDialog, setShowExpansionDialog] = useState(false);
  const [isBreakingTiles, setIsBreakingTiles] = useState(false);
  const [autoRemoveTile, setAutoRemoveTile] = useState(false);
  const [showRemoveAllConfirm, setShowRemoveAllConfirm] = useState(false);
  const [showShatterPillarConfirm, setShowShatterPillarConfirm] = useState(false);
  const [showPillarOverview, setShowPillarOverview] = useState(false);
  const [latestSimulation, setLatestSimulation] = useState<GridSimulationResult | null>(null);
  const [exportSchemaLabel, setExportSchemaLabel] = useState('Export Schema');

  // ─── Computed data for ShardGrid ───
  const inventoryShards = useMemo(
    () =>
      inventory.items
        .map(getFullItem)
        .filter((e) => e.realm === 'pillarCreation')
        .filter((e) => e.kind === 'pillar_shard'),
    [inventory.items],
  );
  const inventoryPatterns = useMemo(
    () =>
      inventory.items
        .map(getFullItem)
        .filter((e) => e.kind === 'pillar_pattern') as PillarPatternItem[],
    [inventory.items],
  );

  const placedShardCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    placedShards.forEach((shard) => {
      counts[shard.shard] = (counts[shard.shard] || 0) + 1;
    });
    return counts;
  }, [placedShards]);

  const canUsePatterns = useMemo(() => {
    const result = new Set<string>();
    for (const pattern of inventoryPatterns) {
      const required = new Map<string, number>();
      pattern.shards.forEach((s) => required.set(s.name, (required.get(s.name) ?? 0) + 1));
      let canUse = true;
      for (const [name, needed] of required) {
        // Placed shards can be reclaimed when the pattern overlaps them, so
        // count inventory + placed toward the requirement. The actual
        // placement re-validates per-cursor via getLiftedPatternState.
        const held = inventory.items
          .filter((i) => i.name === name)
          .reduce((sum, i) => sum + i.stacks, 0);
        const placed = placedShardCounts[name] ?? 0;
        if (held + placed < needed) {
          canUse = false;
          break;
        }
      }
      if (canUse) result.add(pattern.name);
    }
    return result;
  }, [inventoryPatterns, inventory.items, placedShardCounts]);

  // Convert pillar shard format to ShardGrid's PlacedShardEntry format
  const normalizedPlacedShards = useMemo(
    () =>
      placedShards.map((ps) => ({
        shardName: ps.shard,
        x: ps.pos.x,
        y: ps.pos.y,
        rotation: ps.pos.rotation,
        variantIndex: ps.variantIndex ?? 0,
      })),
    [placedShards],
  );

  // Build simulation entries (full PillarShardItem objects)
  const simulationEntries = useMemo(
    () =>
      placedShards
        .map((e) => {
          const shard = itemMap[e.shard] as PillarShardItem;
          if (shard?.kind !== 'pillar_shard') return undefined;
          return {
            shard,
            pos: { x: e.pos.x, y: e.pos.y, rotation: e.pos.rotation },
            variantIndex: e.variantIndex,
          };
        })
        .filter((e) => e !== undefined),
    [placedShards],
  );

  const _width = window.innerWidth;
  const height = window.innerHeight;
  const shardRows = Math.floor((height - 100) / 75);

  // ─── Stability (computed from latest simulation) ───
  const stabilityValues = useMemo(() => {
    if (!latestSimulation) return { positiveStability: 0, negativeStability: 0 };
    let positiveStability = 0;
    let negativeStability = 0;
    for (const activated of latestSimulation.activatedShards) {
      const shard = itemMap[activated.shardId] as PillarShardItem;
      if (!shard || shard.kind !== 'pillar_shard') continue;
      if (shard.stability) {
        if (shard.stability > 0) positiveStability += shard.stability;
        else negativeStability += shard.stability;
      }
    }
    return { positiveStability, negativeStability };
  }, [latestSimulation]);

  // ─── Effects ───

  // Sync activated shards to breakthrough state
  useEffect(() => {
    // Bail while pillarCreation is uninitialised: spreading `undefined` here
    // would write a pillarCreation with no grid/shards, corrupting the state
    // and feeding the fresh-array render loop guarded against above.
    const current = store.getState().breakthrough;
    if (
      !latestSimulation ||
      !current.pillarCreation ||
      current.pillarCreation.shards !== rawPlacedShards ||
      current.pillarCreation.grid !== rawGrid
    )
      return;
    dispatch(
      updateBreakthrough({
        ...current,
        pillarCreation: {
          ...current.pillarCreation,
          activatedShards: latestSimulation.activatedShards,
        },
      }),
    );
  }, [latestSimulation]);

  // Auto-save layout
  useEffect(() => {
    if (!player.player.currentPillarLayout) {
      const initialLayout = {
        name: '',
        id: uuid(),
        autoName: true,
        layout: { grid, shards: placedShards },
      };
      dispatch(updateCurrentPillarLayout(initialLayout));
      return;
    }

    const pillarStats = getPillarCreationStats(breakthrough);
    const shardNames = placedShards.map((s) => s.shard);
    const updatedLayout = {
      ...player.player.currentPillarLayout,
      layout: { grid, shards: placedShards },
    };
    if (updatedLayout.autoName) {
      updatedLayout.name = generatePillarLayoutName(shardNames, pillarStats.stability);
    }

    const currentLayoutStr = JSON.stringify(player.player.currentPillarLayout.layout);
    const newLayoutStr = JSON.stringify(updatedLayout.layout);
    if (currentLayoutStr !== newLayoutStr) {
      dispatch(updateCurrentPillarLayout(updatedLayout));
    }
  }, [grid, placedShards, player.player.currentPillarLayout, breakthrough, dispatch]);

  const applyBoard = (layout: BoardLayout, skipMissing = false) => {
    const { breakthrough: current, inventory: owned, gameData } = store.getState();
    if (!current.pillarCreation) return false;
    const edit = planPillarBoardEdit(
      current.pillarCreation,
      owned.items,
      layout,
      gameData.flags,
      skipMissing,
    );
    if (!edit) return false;
    dispatch(edit);
    return true;
  };

  // Cleanup invalid/excess shards on mount
  useEffect(() => {
    const invalidShards = placedShards.filter(
      (e) => getFullItem({ name: e.shard })?.kind !== 'pillar_shard',
    );
    const shardCounts: Record<string, number> = {};
    const excessShards: typeof placedShards = [];
    placedShards.forEach((placedShard) => {
      const shard = getFullItem({ name: placedShard.shard }) as PillarShardItem;
      if (shard?.kind === 'pillar_shard') {
        shardCounts[placedShard.shard] = (shardCounts[placedShard.shard] || 0) + 1;
        if (shard.maxInstances && shardCounts[placedShard.shard] > shard.maxInstances) {
          excessShards.push(placedShard);
        }
      }
    });
    const shardsToRemove = [...invalidShards, ...excessShards];
    if (shardsToRemove.length > 0) {
      const current = store.getState().breakthrough.pillarCreation;
      if (current?.shards === placedShards) {
        applyBoard({ grid, shards: placedShards.filter((e) => !shardsToRemove.includes(e)) });
      }
    }
  }, []);

  // Escape key to cancel breaking tiles
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isBreakingTiles) {
        setIsBreakingTiles(false);
        playSfx('Cancel');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBreakingTiles, playSfx]);

  // ─── Layout switching ───
  const removeAllShards = () => {
    const current = store.getState().breakthrough.pillarCreation;
    if (current && applyBoard({ grid: current.grid, shards: [] })) rememberBoard();
    setShowRemoveAllConfirm(false);
    playSfx('Cancel');
  };

  // ─── Callbacks for ShardGrid ───
  // Reads the freshest breakthrough/inventory directly from the store on each
  // call. handlePlaceShard is invoked once per shard inside a synchronous loop
  // (placeLiftedShardsAtCell); closing over the React-rendered `breakthrough`
  // would mean every iteration starts from the same stale shards array and the
  // last dispatch overwrites all the others.
  const handlePlaceShard = (
    shard: PillarShardItem,
    x: number,
    y: number,
    rotation: number,
    variantIndex: number,
    needsTile: boolean,
    ctrlPressed: boolean,
  ): boolean => {
    const tileId = `${x}-${y}`;
    const freshPillar = store.getState().breakthrough.pillarCreation;
    if (!freshPillar) return false;
    const freshPlacedCount = freshPillar.shards.filter((s) => s.shard === shard.name).length + 1;
    if (shard.maxInstances && freshPlacedCount > shard.maxInstances) return false;
    if (freshPillar.shards.some((s) => s.pos.x === x && s.pos.y === y)) return false;
    const hasTile = freshPillar.grid.includes(tileId);
    if (!hasTile && !needsTile) return false;

    if (
      !applyBoard({
        grid: hasTile ? freshPillar.grid : [...freshPillar.grid, tileId],
        shards: [
          ...freshPillar.shards,
          { shard: shard.name, pos: { x, y, rotation }, variantIndex },
        ],
      })
    )
      return false;
    rememberBoard();
    const freshInventory = store.getState().inventory.items.find((s) => s.name === shard.name);

    // Ctrl-continue: keep lifted if more available
    if (ctrlPressed && (shard.inputs || shard.portal?.type === 'exit')) {
      const canPlaceMore = !shard.maxInstances || freshPlacedCount < shard.maxInstances;
      if (freshInventory && freshInventory.stacks > 0 && canPlaceMore) {
        playSfx('SelectItem');
        return true;
      }
    }
    return false;
  };

  const handlePickUpShard = (x: number, y: number) => {
    const current = store.getState().breakthrough.pillarCreation;
    const mouseOverShard = current?.shards.find((e) => x === e.pos.x && y === e.pos.y);
    if (!current || !mouseOverShard) return null;
    const tileId = `${x}-${y}`;
    if (
      !applyBoard({
        grid: autoRemoveTile ? current.grid.filter((tile) => tile !== tileId) : current.grid,
        shards: current.shards.filter((entry) => entry !== mouseOverShard),
      })
    )
      return null;
    rememberBoard();
    return {
      shardName: mouseOverShard.shard,
      x: mouseOverShard.pos.x,
      y: mouseOverShard.pos.y,
      rotation: mouseOverShard.pos.rotation,
      variantIndex: mouseOverShard.variantIndex ?? 0,
    };
  };

  const handlePlacePattern = (
    pattern: PillarPatternItem,
    patternRotation: number,
    anchorGridX: number,
    anchorGridY: number,
  ) => {
    // Rotate pattern shards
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

    const current = store.getState().breakthrough.pillarCreation;
    if (!current) return;
    const newGrid = new Set(current.grid);
    const newShards = current.shards.filter(
      (ps) => !rotatedShards.some((rs) => rs.absX === ps.pos.x && rs.absY === ps.pos.y),
    );
    for (const rs of rotatedShards) {
      newGrid.add(`${rs.absX}-${rs.absY}`);
      newShards.push({
        shard: rs.name,
        pos: { x: rs.absX, y: rs.absY, rotation: rs.rotation },
        variantIndex: 0,
      });
    }
    if (applyBoard({ grid: [...newGrid], shards: newShards })) rememberBoard();
  };

  const handlePlaceTile = (tileId: string) => {
    const current = store.getState().breakthrough.pillarCreation;
    if (!current || current.grid.includes(tileId)) return;
    if (!applyBoard({ grid: [...current.grid, tileId], shards: current.shards })) return;
    rememberBoard();
    playSfx('Confirm');
    if (getPillarTilePool(current, store.getState().gameData.flags) === 1) setIsPlacingTiles(false);
  };

  const handleBreakTile = (tileId: string) => {
    const current = store.getState().breakthrough.pillarCreation;
    if (
      !current?.grid.includes(tileId) ||
      current.shards.some((s) => `${s.pos.x}-${s.pos.y}` === tileId)
    )
      return;
    if (
      !applyBoard({ grid: current.grid.filter((cell) => cell !== tileId), shards: current.shards })
    )
      return;
    rememberBoard();
    playSfx('Cancel');
  };

  // Dev-only: serialise the current grid placements into a pasteable `shards`
  // array for a PillarPatternItem schema (see torrentSchema.ts). Coordinates are
  // normalised so the top-left of the placements' bounding box is (0,0), matching
  // how a placed pattern anchors relative to the cursor. Rotations and shard names
  // are emitted verbatim; variantIndex/overrideInput are not part of the schema
  // shape and are omitted.
  const exportSchema = () => {
    if (placedShards.length === 0) {
      void navigator.clipboard.writeText('');
      setExportSchemaLabel('Empty');
      window.setTimeout(() => setExportSchemaLabel('Export Schema'), 1500);
      playSfx('Cancel');
      return;
    }
    const minX = Math.min(...placedShards.map((s) => s.pos.x));
    const minY = Math.min(...placedShards.map((s) => s.pos.y));
    const body = placedShards
      .map((s) => {
        const name = s.shard.replace(/'/g, "\\'");
        const x = s.pos.x - minX;
        const y = s.pos.y - minY;
        return `  { name: '${name}', pos: { x: ${x}, y: ${y}, rotation: ${s.pos.rotation} } },`;
      })
      .join('\n');
    const schema = `shards: [\n${body}\n],`;
    void navigator.clipboard.writeText(schema);
    console.log(schema);
    setExportSchemaLabel('Copied!');
    window.setTimeout(() => setExportSchemaLabel('Export Schema'), 1500);
    playSfx('Confirm');
  };

  // ─── Pillar-specific overlays ───
  const topOverlay = (
    <>
      <StabilityDisplay
        positiveStability={stabilityValues.positiveStability}
        negativeStability={stabilityValues.negativeStability}
      />
      {isDevBuild && (
        <Box
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            bottom: 20,
            left: 20,
            zIndex: 100,
            pointerEvents: 'auto',
            backgroundColor: 'rgba(0,0,0,0.7)',
            border: '2px solid rgba(255,255,255,0.3)',
            borderRadius: 2,
            padding: '8px',
          }}
        >
          <GameButton onClick={exportSchema} sx={{ minWidth: '140px' }}>
            <Typography>{exportSchemaLabel}</Typography>
          </GameButton>
        </Box>
      )}
      {tilePool > 0 && (
        <Box
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            top: 100,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0,0,0,0.7)',
            border: '2px solid rgba(255,255,255,0.3)',
            borderRadius: 2,
            padding: '8px 16px',
            zIndex: 100,
            pointerEvents: 'auto',
          }}
        >
          <Typography
            variant="h6"
            sx={{ textAlign: 'center' }}
            style={{
              color: isPlacingTiles ? '#88ff88' : '#ffffff',
            }}
          >
            {t('{tilePool} [[{tilePool} | 1 : Tile | Tiles]] Available', {
              tilePool,
            })}
          </Typography>
          {isPlacingTiles && (
            <Typography variant="body2" sx={{ color: '#88ff88', textAlign: 'center' }}>
              {t('Click adjacent tiles to place')}
            </Typography>
          )}
        </Box>
      )}
    </>
  );

  const controlPanel = (
    <PillarControlPanel
      onShowOverview={() => {
        setIsBreakingTiles(false);
        setShowPillarOverview(true);
      }}
      onExpandGrid={() => {
        setIsBreakingTiles(false);
        setShowExpansionDialog(true);
      }}
      canUndo={undoHistory.length > 0}
      onUndo={() => {
        const previous = undoHistory.at(-1);
        if (!previous || !applyBoard(previous)) return;
        playSfx('Confirm');
        setUndoHistory((history) => history.slice(0, -1));
        setFlowLayoutVersion((version) => version + 1);
        setIsBreakingTiles(false);
        setIsPlacingTiles(false);
      }}
      onRemoveAll={() => {
        setIsBreakingTiles(false);
        setShowRemoveAllConfirm(true);
      }}
      onShatterPillar={() => {
        setIsBreakingTiles(false);
        setShowShatterPillarConfirm(true);
      }}
      isPlacingTiles={isPlacingTiles}
      onTogglePlaceTiles={() => {
        setIsBreakingTiles(false);
        setIsPlacingTiles(!isPlacingTiles);
        if (!isPlacingTiles) setIsBreakingTiles(false);
      }}
      isBreakingTiles={isBreakingTiles}
      onToggleBreaking={() => {
        setIsBreakingTiles(!isBreakingTiles);
        if (!isBreakingTiles) setIsPlacingTiles(false);
      }}
      autoRemoveTile={autoRemoveTile}
      onToggleAutoRemoveTile={() => setAutoRemoveTile(!autoRemoveTile)}
      placedShardsCount={placedShards.length}
      gridSimulation={latestSimulation ?? { beams: [], activatedShards: [] }}
      tilePool={tilePool}
      onSwitchLayout={(layout) => {
        setIsBreakingTiles(false);
        setUndoHistory([]);
        applyBoard(
          {
            ...layout.layout,
            grid: layout.layout.grid.length ? layout.layout.grid : initialGrid,
          },
          true,
        );
        setFlowLayoutVersion((version) => version + 1);
        playSfx('Confirm');
      }}
    />
  );

  return (
    <>
      <GameFlowBinding
        flow={() =>
          breakthrough.pillarCreation
            ? pillarLayoutFlow({
                grid,
                shards: placedShards,
                tilePool,
                inventory: inventory.items,
                commit: (nextGrid, shards) => {
                  rememberBoard();
                  applyBoard({ grid: nextGrid.length ? nextGrid : initialGrid, shards }, true);
                  playSfx('Confirm');
                  setFlowLayoutVersion((version) => version + 1);
                  setIsPlacingTiles(false);
                  setIsBreakingTiles(false);
                },
              })
            : undefined
        }
      />
      <ShardGrid
        key={flowLayoutVersion}
        gridCells={grid}
        simulationEntries={simulationEntries}
        placedShards={normalizedPlacedShards}
        availableShards={inventoryShards}
        availablePatterns={inventoryPatterns}
        canUsePatterns={canUsePatterns}
        placedShardCounts={placedShardCounts}
        shardRows={shardRows}
        allowTilePlacement
        tilePool={tilePool}
        onPlaceShard={handlePlaceShard}
        onPickUpShard={handlePickUpShard}
        onPlacePattern={handlePlacePattern}
        onSimulationChange={setLatestSimulation}
        topOverlay={topOverlay}
        controlPanel={controlPanel}
        isPlacingTiles={isPlacingTiles}
        isBreakingTiles={isBreakingTiles}
        onPlaceTile={handlePlaceTile}
        onBreakTile={handleBreakTile}
        dimForTilePlacement={isPlacingTiles}
        blockPickup={isBreakingTiles}
        playerRealm="pillarCreation"
      />

      {/* Pillar-specific dialogs */}
      {showExpansionDialog && (
        <PillarExpansionDialog
          open={showExpansionDialog}
          onClose={() => setShowExpansionDialog(false)}
        />
      )}
      {showRemoveAllConfirm && (
        <GameDialog
          id="pillar-grid-remove-all"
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
              {t('This will return all {placedShards_length} shards to your inventory.', {
                placedShards_length: placedShards.length,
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
              <GameButton sx={{ color: '#fc7e7e' }} onClick={removeAllShards}>
                <Typography>{t('Remove All')}</Typography>
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {showShatterPillarConfirm && (
        <GameDialog
          id="pillar-grid-shatter-pillar"
          onClose={() => setShowShatterPillarConfirm(false)}
          showBackdrop
          width="sm"
          height="40vh"
          title={t('Shatter Pillar?')}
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
              {t(
                'This will return all shards to your inventory, then shatter the pillar and return it to its original size. You will then be able to expand it once again.',
              )}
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
                  setShowShatterPillarConfirm(false);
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
              <GameButton
                sx={{ color: '#fc7e7e' }}
                onClick={() => {
                  if (applyBoard({ grid: initialGrid, shards: [] })) rememberBoard();
                  setShowShatterPillarConfirm(false);
                  playSfx('Failed');
                }}
              >
                <Typography>{t('Shatter')}</Typography>
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {showPillarOverview && <PillarOverviewDialog onClose={() => setShowPillarOverview(false)} />}
    </>
  );
};
