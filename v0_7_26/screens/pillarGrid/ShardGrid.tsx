import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { isEqual } from 'lodash';
import { PillarShardItem, PillarPatternItem, rarities } from '../../types';
import { Box, Typography } from '@mui/material';
import { PillarShardComponent } from '../../components/game/PillarShardComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { PillarShardTooltip } from '../../components/tooltip/PillarShardTooltip';
import { ShardInventoryPanel } from './ShardInventoryPanel';
import { VariantSelectorDialog } from './VariantSelectorDialog';
import { ActionHintsPanel } from './ActionHintsPanel';
import { PanningHintsPanel } from './PanningHintsPanel';
import { SelectionHintsPanel } from './SelectionHintsPanel';
import { simulateGrid } from './simulateGrid';
import {
  findBestRotation,
  isCellAdjacentToGrid,
  rotateLiftedShardsBlock,
  tryHandleShardGridRotateKey,
} from './pillarGridHelpers';
import { getFullItem } from '../../util/getFullItem';
import { itemMap } from '../../data/items/items';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useAnyDialogOpen } from '../../components/game/dialogOpenStore';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { useKeybindings } from '../../components/contexts/keybindings/KeybindingsContext';
import { getKeyDisplayName } from '../../types/keybindings';
import { t } from '../../util/translation';
import { PlacedShardEntry, GridSimulationResult } from '../../types/soulShardDelve';
import { Realm } from '../../types/realm';
import { Beam } from '../../components/beamGrid/Beam';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { BeamGridA11yLayer } from '../../components/beamGrid/BeamGridA11yLayer';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { controllerPanOffset } from '../../components/controller/controllerDom';
import {
  describeOutputs,
  describeInputs,
  describeBeams,
  receivedPowerAt,
} from '../../util/beamGrid/describeBeamGrid';

// ─── Shared types ───────────────────────────────────────────────────────────

export interface PendingVariantPlacement {
  shard: PillarShardItem;
  x: number;
  y: number;
  rotation: number;
  needsTile: boolean;
  ctrlPressed: boolean;
}

// ─── Props ──────────────────────────────────────────────────────────────────

export interface ShardGridProps {
  /** Grid cell IDs in "x-y" format */
  gridCells: string[];
  /**
   * Cell IDs that belong to not-yet-unlocked regions of the grid. Rendered
   * faded and non-interactive; shards cannot be placed on them.
   */
  inactiveCells?: string[];
  /** Shard entries for the simulation (includes fixed cells for delve grids) */
  simulationEntries: {
    shard: PillarShardItem;
    pos: { x: number; y: number; rotation: number };
    variantIndex?: number;
  }[];
  /** Player-placed shards only (for interaction — pick up, highlight, etc.) */
  placedShards: PlacedShardEntry[];

  // ─── Inventory ───
  availableShards: PillarShardItem[];
  availablePatterns?: PillarPatternItem[];
  canUsePatterns?: Set<string>;
  placedShardCounts: Record<string, number>;
  shardRows: number;
  /** Category title overrides for ShardInventoryPanel */
  inventoryCategoryTitles?: Partial<
    Record<'qitherSources' | 'essenceAbsorption' | 'qitherChanneling', string>
  >;
  hideVariantIndicator?: boolean;

  // ─── Feature flags ───
  /** Whether the player can expand the grid by placing tiles (pillar grid: true, delve: false) */
  allowTilePlacement: boolean;
  tilePool: number;
  /** Positions that cannot receive player shards (fixed cells in delve grid) */
  fixedPositions?: Set<string>;
  /** When true, skip variant selector for shards that pass shouldSkipVariant */
  shouldSkipVariant?: (shard: PillarShardItem) => boolean;

  // ─── Grid sizing ───
  /** Number of virtual tile columns (default 100 for pillar grid) */
  tilesX?: number;
  /** Number of virtual tile rows (default 100 for pillar grid) */
  tilesY?: number;
  /** Override midX (defaults to floor(tilesX/2)) */
  midXOverride?: number;
  /** Override midY (defaults to floor(tilesY/2)) */
  midYOverride?: number;

  // ─── Callbacks ───
  /** Called when a shard is placed. Return true to keep it lifted (ctrl-continue). */
  onPlaceShard: (
    shard: PillarShardItem,
    x: number,
    y: number,
    rotation: number,
    variantIndex: number,
    needsTile: boolean,
    ctrlPressed: boolean,
  ) => boolean;
  /** Called when picking up a shard from the grid. Return the entry, or null if none. */
  onPickUpShard: (x: number, y: number) => PlacedShardEntry | null;
  /** Called just before showing variant selector (e.g. to remove item from inventory). */
  onPreVariantSelection?: (shardName: string) => void;
  /** Called when variant is committed after selector dialog. */
  onCommitVariant?: (
    shard: PillarShardItem,
    x: number,
    y: number,
    rotation: number,
    variantIndex: number,
    needsTile: boolean,
    ctrlPressed: boolean,
  ) => boolean | void;
  /** Called when variant selector is cancelled. */
  onCancelVariant?: (shardName: string) => void;
  /** Called when a pattern is placed. */
  onPlacePattern?: (
    pattern: PillarPatternItem,
    rotation: number,
    anchorX: number,
    anchorY: number,
  ) => void;
  /** Called whenever the grid simulation changes (e.g. to sync activated shards). */
  onSimulationChange?: (sim: GridSimulationResult) => void;

  // ─── Render slots ───
  /** Extra content rendered at the top of the outer container (e.g. StabilityDisplay, tile pool indicator) */
  topOverlay?: ReactNode;
  /** Control panel rendered at the right side */
  controlPanel?: ReactNode;
  /** Extra content rendered inside the zoom container, after beams and shards (e.g. fixed cell overlays) */
  fixedCellOverlay?: (params: {
    midX: number;
    midY: number;
    xStart: number;
    yStart: number;
    tileSize: number;
    gridSim: GridSimulationResult;
  }) => ReactNode;
  /** Exit button or similar, rendered at the top-right */
  exitButton?: ReactNode;

  // ─── Tile rendering customization ───
  /** When true, show tile-placing ghost tiles (pillar grid specific) */
  isPlacingTiles?: boolean;
  /** When true, show tile-breaking highlights */
  isBreakingTiles?: boolean;
  /** Callback when a tile is clicked in placing mode */
  onPlaceTile?: (tileId: string) => void;
  /** Callback when a tile is clicked in breaking mode */
  onBreakTile?: (tileId: string) => void;
  /** When true, dim beams and shards (tile placing mode) */
  dimForTilePlacement?: boolean;
  /** Block shard pickup (e.g. during breaking mode) */
  blockPickup?: boolean;
  /** Remove a placed shard to inventory with right-click when nothing is lifted. */
  removePlacedShardOnRightClick?: boolean;

  // ─── Realm ───
  /** Player's current realm. Selects which data source the inventory filter
   *  reads so LF and PC data never leak into each other (issue #9486). */
  playerRealm: Realm;
}

const TILE_SIZE = 50;

// Held rotation accumulates unbounded (and can dip to -1 via auto-rotate) so
// the CSS rotation transition animates the way the shard actually turned.
// Collapse it to the canonical 0-3 wherever the value is stored or spoken.
// Plain % keeps the sign in JS, so -1 % 4 would leak -1 into placed state.
const normalizeRotation = (rotation: number): number => ((rotation % 4) + 4) % 4;

// Parse an "x-y" grid-cell id into numeric coordinates. Cannot split on '-'
// because coordinates may be negative (e.g. "-2-3").
const parseCellId = (id: string): { x: number; y: number } | null => {
  const m = id.match(/^(-?\d+)-(-?\d+)$/);
  if (!m) return null;
  return { x: parseInt(m[1], 10), y: parseInt(m[2], 10) };
};

// Structural role of a shard, mirrored from the inventory categories, used to
// orient screen-reader users.
const shardRole = (shard: PillarShardItem): string => {
  if (shard.portal) return shard.portal.type === 'entrance' ? 'portal entrance' : 'portal exit';
  if (shard.output && !shard.inputs) return 'source';
  if (shard.output && shard.inputs) return 'channeling node';
  if (shard.inputs) return 'absorber';
  return 'blocker';
};

const shardLabel = (shard: PillarShardItem): string => t(shard.displayName ?? shard.name);

export const ShardGrid: React.FC<ShardGridProps> = (props) => {
  const {
    gridCells,
    inactiveCells,
    simulationEntries,
    placedShards,
    availableShards,
    availablePatterns,
    canUsePatterns,
    placedShardCounts,
    shardRows,
    inventoryCategoryTitles,
    hideVariantIndicator,
    allowTilePlacement,
    tilePool,
    fixedPositions,
    shouldSkipVariant,
    onPlaceShard,
    onPickUpShard,
    onPreVariantSelection,
    onCommitVariant,
    onCancelVariant,
    onPlacePattern,
    onSimulationChange,
    topOverlay,
    controlPanel,
    fixedCellOverlay,
    exitButton,
    isPlacingTiles = false,
    isBreakingTiles = false,
    onPlaceTile,
    onBreakTile,
    dimForTilePlacement = false,
    blockPickup = false,
    removePlacedShardOnRightClick = false,
    playerRealm,
  } = props;

  const playSfx = usePlaySfx();

  // User-bound key for the toggleBeamGridAutoRotate action, used to label the
  // hint in the action panel so the player knows how to flip auto-rotation on
  // or off.
  const { bindings: keybindings } = useKeybindings();
  const toggleAutoRotateKey = getKeyDisplayName(keybindings.toggleBeamGridAutoRotate ?? 'Shift+r');

  // Screen-reader mode. The keyboard/ARIA grid layer is only built when it is
  // on, so normal play renders none of the extra focusable cells or live
  // region.
  const accessibilityMode = useContext(VfxContext).accessibilityMode;
  const controllerActive = useContext(ControllerContext).active;

  const tilesX = props.tilesX ?? 100;
  const tilesY = props.tilesY ?? 100;

  const width = window.innerWidth;
  const height = window.innerHeight;

  const midX = props.midXOverride ?? Math.floor(tilesX / 2);
  const midY = props.midYOverride ?? Math.floor(tilesY / 2);
  const xStart = (width - tilesX * TILE_SIZE) / 2;
  const yStart = (height - tilesY * TILE_SIZE) / 2;

  // ─── State ───
  // Lifted shards are kept as a list so the player can pick up several at once
  // by Ctrl+Click'ing each one (or drag-selecting) and then Left-Click on any
  // selected shard to lift them all together. `liftedAnchorIndex` points to the
  // shard that the cursor follows during placement; the rest are offset from
  // it by their original grid distance to the anchor.
  interface LiftedShard {
    shard: PillarShardItem;
    ox: number;
    oy: number;
    rotation: number;
    variantIndex?: number;
    skipVariantPicker?: boolean;
  }
  const [liftedShards, setLiftedShards] = useState<LiftedShard[]>([]);
  const [liftedAnchorIndex, setLiftedAnchorIndex] = useState(0);
  const liftedShard = liftedShards[liftedAnchorIndex] ?? null;

  const [liftedPattern, setLiftedPattern] = useState<{
    pattern: PillarPatternItem;
    rotation: number;
  } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number } | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [prevTile, setPrevTile] = useState<string | null>(null);
  const [pendingVariantPlacement, setPendingVariantPlacement] =
    useState<PendingVariantPlacement | null>(null);

  // Selection state: positions of placed shards currently selected (as
  // "x-y" keys). Filled by Ctrl+Click and by click+drag boundary selection.
  const [selectedShardPositions, setSelectedShardPositions] = useState<Set<string>>(
    () => new Set(),
  );

  // Live drag-rectangle (screen-space) while the player is box-selecting. Set
  // on mousedown over empty space, updated on mousemove, committed on mouseup.
  const [selectionRect, setSelectionRect] = useState<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } | null>(null);

  // Auto-rotate the held shard to face incoming beams as the cursor moves over
  // a valid cell. Toggled by the toggleBeamGridAutoRotate keybinding (default
  // Shift+R) so players can disable the auto-rotation that mis-rotates shards
  // during multi-placement (Ctrl+Click patterns).
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(true);

  // When on, overlays each node with the activation qi currently flowing into
  // it (the summed power of the connected beams reaching that cell), so the
  // player can read how much qi each shard is receiving on a packed grid.
  const [showActivationQi, setShowActivationQi] = useState(false);

  // ─── Screen-reader announcements ───
  // Polite live-region message, cleared briefly so repeating an action
  // re-announces the same message. Emitted from both the mouse path (placement
  // feedback) and the accessible layer, so it lives here rather than inside it.
  const [announcement, setAnnouncement] = useState('');
  const announce = (text: string) => {
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(text), 30);
  };

  // While any dialog is open, suppress grid pan/zoom so scrolling/clicks go to
  // the dialog instead of the background grid.
  const isDialogOpen = useAnyDialogOpen();

  // Track Ctrl state for the click-to-remove visual cue.
  const [isCtrlHeld, setIsCtrlHeld] = useState(false);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control') setIsCtrlHeld(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control') setIsCtrlHeld(false);
    };
    const onBlur = () => setIsCtrlHeld(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // ─── Derived ───
  const gridSet = useMemo<Set<string>>(() => new Set(gridCells), [gridCells]);
  const inactiveSet = useMemo<Set<string>>(() => new Set(inactiveCells ?? []), [inactiveCells]);

  const mouseOverX = Math.floor((((mousePos?.x ?? 0) - pan.x) / zoom - xStart) / TILE_SIZE);
  const mouseOverY = Math.floor((((mousePos?.y ?? 0) - pan.y) / zoom - yStart) / TILE_SIZE);
  const mouseOverTile = `${mouseOverX - midX}-${mouseOverY - midY}`;

  const gridSimulation = useMemo(
    () => simulateGrid(gridCells, simulationEntries),
    [gridCells, simulationEntries],
  );

  // Equivalent simulation inputs can have new array references after a parent
  // update. Only publish changed results so that update cannot feed back forever.
  const lastNotifiedSimulation = useRef<GridSimulationResult | null>(null);
  useEffect(() => {
    if (!onSimulationChange || isEqual(lastNotifiedSimulation.current, gridSimulation)) return;
    lastNotifiedSimulation.current = gridSimulation;
    onSimulationChange(gridSimulation);
  }, [gridSimulation, onSimulationChange]);

  const activatedShardsSet = useMemo(() => {
    const set = new Set<string>();
    gridSimulation.activatedShards.forEach((a) => set.add(a.position));
    return set;
  }, [gridSimulation.activatedShards]);

  // Activation qi arriving at each cell: the summed power of every connected
  // beam whose end lands there. Built once per simulation (not per shard on
  // every mouse move) and only while the overlay is on, keyed by "x-y".
  const receivedPowerByPos = useMemo(() => {
    const map = new Map<string, number>();
    if (!showActivationQi) return map;
    for (const beam of gridSimulation.beams) {
      if (!beam.isConnected) continue;
      const key = `${beam.end.x}-${beam.end.y}`;
      map.set(key, (map.get(key) ?? 0) + beam.power);
    }
    return map;
  }, [showActivationQi, gridSimulation.beams]);

  const placedShardPositionSet = useMemo(() => {
    const set = new Set<string>();
    placedShards.forEach((ps) => set.add(`${ps.x}-${ps.y}`));
    return set;
  }, [placedShards]);

  const placedShardItemMap = useMemo(() => {
    const map = new Map<string, PillarShardItem>();
    placedShards.forEach((ps) => {
      if (!map.has(ps.shardName)) {
        const item = getFullItem({ name: ps.shardName });
        if (item?.kind === 'pillar_shard') {
          map.set(ps.shardName, item);
        }
      }
    });
    return map;
  }, [placedShards]);

  // ─── Accessibility lookups ───
  // Every shard currently in the simulation (player-placed, fixed, and
  // sources) keyed by position, so cell descriptions and beam endpoints can
  // name and describe shards the player did not place.
  const simEntryByPos = useMemo(() => {
    const map = new Map<
      string,
      { shard: PillarShardItem; rotation: number; variantIndex?: number }
    >();
    simulationEntries.forEach((e) =>
      map.set(`${e.pos.x}-${e.pos.y}`, {
        shard: e.shard,
        rotation: e.pos.rotation,
        variantIndex: e.variantIndex,
      }),
    );
    return map;
  }, [simulationEntries]);

  const nameAt = (cx: number, cy: number): string | null => {
    const entry = simEntryByPos.get(`${cx}-${cy}`);
    return entry ? shardLabel(entry.shard) : null;
  };

  // Cell coordinates in reading order (top-to-bottom, left-to-right), used for
  // the accessible grid's roving tab order and row grouping.
  const cellCoords = useMemo(() => {
    const available = new Set(gridCells);
    if (
      allowTilePlacement &&
      tilePool > 0 &&
      (isPlacingTiles || liftedShards.length > 0 || liftedPattern)
    ) {
      if (gridCells.length === 0) available.add('0-0');
      for (const cell of gridCells) {
        const point = parseCellId(cell);
        if (!point) continue;
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ]) {
          const x = point.x + dx,
            y = point.y + dy,
            id = `${x}-${y}`;
          if (
            x >= -midX &&
            x < tilesX - midX &&
            y >= -midY &&
            y < tilesY - midY &&
            !inactiveSet.has(id)
          )
            available.add(id);
        }
      }
    }
    return [...available]
      .map(parseCellId)
      .filter((c): c is { x: number; y: number } => c !== null)
      .sort((a, b) => a.y - b.y || a.x - b.x);
  }, [
    gridCells,
    allowTilePlacement,
    tilePool,
    isPlacingTiles,
    liftedShards.length,
    liftedPattern,
    midX,
    midY,
    tilesX,
    tilesY,
    inactiveSet,
  ]);

  // Plain-language description of a single grid cell: the shard's identity,
  // facing (emit / needs directions after rotation), activation state, and the
  // live beam routing through it. Lets the puzzle be solved without sight.
  const describeShardCell = (gx: number, gy: number): string => {
    const key = `${gx}-${gy}`;
    const coords = `position ${gx}, ${gy}`;
    const entry = simEntryByPos.get(key);
    if (!entry) return `${coords}, empty tile`;
    const { shard, rotation } = entry;
    const clauses: string[] = [
      `${coords}, ${shardRole(shard)}: ${shardLabel(shard)}`,
      `rotation ${(rotation % 4) * 90} degrees`,
    ];
    const outs = describeOutputs(shard, rotation);
    if (outs) clauses.push(outs);
    const ins = describeInputs(shard, rotation);
    if (ins) clauses.push(ins);

    if (activatedShardsSet.has(key)) {
      const a = gridSimulation.activatedShards.find((s) => s.position === key);
      clauses.push(a?.power !== undefined ? `activated with ${a.power} power` : 'activated');
    } else if (shard.inputs) {
      const received = receivedPowerAt(gx, gy, gridSimulation.beams);
      clauses.push(
        received > 0
          ? `not yet activated, receiving ${received} power`
          : 'not yet activated, no power reaching it',
      );
    } else {
      clauses.push('placed');
    }

    const beamText = describeBeams(gx, gy, gridSimulation.beams, nameAt);
    const label = clauses.join(', ');
    return beamText ? `${label}. ${beamText}.` : `${label}.`;
  };

  // Inventory panel shards: subtract lifted shard count
  const displayAvailableShards = useMemo(() => {
    const shards = availableShards
      .map((e) => {
        if (liftedShard?.shard.name === e.name) {
          return { ...e, stacks: e.stacks - 1 };
        }
        return e;
      })
      .filter((e) => e.stacks > 0);
    shards.sort((a, b) => {
      if (a.rarity === b.rarity) return a.name.localeCompare(b.name);
      return rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity);
    });
    return shards;
  }, [availableShards, liftedShard?.shard.name]);

  // ─── Adjacency helper ───
  const isAdjacentTo = isCellAdjacentToGrid;

  const isAdjacentToGrid = (gridX: number, gridY: number): boolean =>
    isAdjacentTo(gridSet, gridX, gridY);

  // ─── Pattern helpers ───
  const rotatePoint = (x: number, y: number, steps: number): { x: number; y: number } => {
    let rx = x;
    let ry = y;
    for (let i = 0; i < steps % 4; i++) {
      const tmp = rx;
      rx = -ry;
      ry = tmp;
    }
    return { x: rx, y: ry };
  };

  const getRotatedPatternShards = (
    pattern: PillarPatternItem,
    patternRotation: number,
    anchorGridX: number,
    anchorGridY: number,
  ): { name: string; absX: number; absY: number; rotation: number }[] => {
    return pattern.shards.map((s) => {
      const rotated = rotatePoint(s.pos.x, s.pos.y, patternRotation);
      return {
        name: s.name,
        absX: anchorGridX + rotated.x,
        absY: anchorGridY + rotated.y,
        // Deliberately unnormalised: the ghost's CSS rotation must grow
        // monotonically to animate forward. Placement normalises separately.
        rotation: s.pos.rotation + patternRotation,
      };
    });
  };

  const getLiftedPatternState = (
    anchorGridX = mouseOverX - midX,
    anchorGridY = mouseOverY - midY,
  ): 'VALID' | 'MISSING_SHARDS' | 'MISSING_TILES' | 'INVALID_POSITION' => {
    if (!liftedPattern) return 'INVALID_POSITION';

    const rotatedShards = getRotatedPatternShards(
      liftedPattern.pattern,
      liftedPattern.rotation,
      anchorGridX,
      anchorGridY,
    );

    // Pre-check: player inventory must have enough shards to satisfy the pattern.
    // Placed shards that the pattern overlaps are returned to inventory during
    // placement, so they count toward the requirement.
    const intersectedPositions = new Set<string>();
    rotatedShards.forEach((rs) => intersectedPositions.add(`${rs.absX}-${rs.absY}`));

    const intersectedByName = new Map<string, number>();
    placedShards.forEach((ps) => {
      if (intersectedPositions.has(`${ps.x}-${ps.y}`)) {
        intersectedByName.set(ps.shardName, (intersectedByName.get(ps.shardName) ?? 0) + 1);
      }
    });

    const required = new Map<string, number>();
    liftedPattern.pattern.shards.forEach((s) => {
      required.set(s.name, (required.get(s.name) ?? 0) + 1);
    });
    for (const [name, needed] of required) {
      const inInventory = availableShards.find((s) => s.name === name)?.stacks ?? 0;
      const intersected = intersectedByName.get(name) ?? 0;
      if (inInventory + intersected < needed) {
        return 'MISSING_SHARDS';
      }
    }

    const growingGrid = new Set(gridCells);

    // Tiles the pattern needs that don't exist yet. They can be placed in any
    // order, so sweep the pending list repeatedly, adding every tile adjacent
    // to the growing grid, until no more can be added.
    let pendingTiles: { tileId: string; x: number; y: number }[] = [];
    for (const s of rotatedShards) {
      const tileId = `${s.absX}-${s.absY}`;
      if (!growingGrid.has(tileId) && !pendingTiles.some((p) => p.tileId === tileId)) {
        if (!allowTilePlacement) return 'INVALID_POSITION';
        pendingTiles.push({ tileId, x: s.absX, y: s.absY });
      }
    }
    const tilesNeeded = pendingTiles.length;

    let progress = true;
    while (pendingTiles.length > 0 && progress) {
      progress = false;
      pendingTiles = pendingTiles.filter((p) => {
        if (isAdjacentTo(growingGrid, p.x, p.y)) {
          growingGrid.add(p.tileId);
          progress = true;
          return false;
        }
        return true;
      });
    }
    if (pendingTiles.length > 0) return 'INVALID_POSITION';
    if (tilesNeeded > tilePool) return 'MISSING_TILES';

    return 'VALID';
  };

  const placeLiftedPattern = (anchorGridX = mouseOverX - midX, anchorGridY = mouseOverY - midY) => {
    if (!liftedPattern || !onPlacePattern) return;
    if (getLiftedPatternState(anchorGridX, anchorGridY) !== 'VALID') {
      // Drop the pattern when clicked in invalid (red) space, mirroring how
      // shards are dropped on outside-grid placement.
      setLiftedPattern(null);
      playSfx('Cancel');
      return;
    }

    onPlacePattern(liftedPattern.pattern, liftedPattern.rotation, anchorGridX, anchorGridY);
    setLiftedPattern(null);
    playSfx('Confirm');
  };

  // ─── Shard placement ───
  // Validity of placing every held shard at its target cell, validated as a
  // group against a growing grid (mirroring getLiftedPatternState): a cell
  // that claims a new tile counts as grid for the adjacency of the others, so
  // a multi-shard group can extend outward from a single connection point.
  // The tile pool drains as the group claims tiles.
  const computeShardStates = (
    cells: { x: number; y: number }[],
  ): ('VALID_NEEDS_TILE' | 'OUTSIDE_GRID' | 'INTERSECTS_SHARD' | 'VALID')[] => {
    const states: ('VALID_NEEDS_TILE' | 'INTERSECTS_SHARD' | 'VALID' | null)[] = cells.map(
      (cell) => {
        const posKey = `${cell.x}-${cell.y}`;
        if (!gridSet.has(posKey)) return null; // off-grid: resolved by the tile sweep below
        if (fixedPositions?.has(posKey)) return 'INTERSECTS_SHARD';
        if (placedShardPositionSet.has(posKey)) return 'INTERSECTS_SHARD';
        return 'VALID';
      },
    );

    // Off-grid cells: sweep repeatedly, claiming a tile for any cell adjacent
    // to the growing grid, until no more can be claimed.
    const growingGrid = new Set(gridSet);
    let tilesLeft = allowTilePlacement ? tilePool : 0;
    let progress = true;
    while (progress && tilesLeft > 0) {
      progress = false;
      cells.forEach((cell, i) => {
        if (states[i] !== null || tilesLeft === 0) return;
        if (isAdjacentTo(growingGrid, cell.x, cell.y)) {
          states[i] = 'VALID_NEEDS_TILE';
          growingGrid.add(`${cell.x}-${cell.y}`);
          tilesLeft--;
          progress = true;
        }
      });
    }
    return states.map((s) => s ?? 'OUTSIDE_GRID');
  };

  // Compute the grid cell that `entry` would occupy if the anchor were placed
  // at (anchorGridX, anchorGridY). Other lifted shards are translated by their
  // original offset from the anchor.
  const targetCellFor = (entry: LiftedShard, anchorGridX: number, anchorGridY: number) => ({
    x: anchorGridX + (entry.ox - liftedShards[liftedAnchorIndex].ox),
    y: anchorGridY + (entry.oy - liftedShards[liftedAnchorIndex].oy),
  });

  // Rotate the whole held block 90° clockwise around the anchor: every lifted
  // shard advances its own rotation one step and its offset from the anchor
  // turns with it, so multi-shard groups rotate as a rigid unit. Rotation
  // accumulates unbounded while held (normalised on placement) so the CSS
  // rotation transition always animates onward instead of unwinding.
  //
  // The actual rotation math lives in pillarGridHelpers so it can be unit
  // tested without rendering the full grid (issue #8251 added the R key
  // shortcut alongside the existing right-click shortcut).
  const rotateLiftedShards = () => {
    setLiftedShards((prev) => rotateLiftedShardsBlock(prev, liftedAnchorIndex));
  };

  // Place every currently lifted shard at the cursor, anchored on the picked-up
  // shard. Each shard is validated independently; OUTSIDE_GRID cancels the
  // placement (matching single-shard behaviour) while INTERSECTS_SHARD simply
  // skips that one and tries the rest.
  const placeLiftedShardsAtCell = (
    anchorGridX: number,
    anchorGridY: number,
    ctrlPressed: boolean,
  ) => {
    if (liftedShards.length === 0) return;

    // Compute target cell + group-validated state for each lifted shard.
    const cells = liftedShards.map((entry) => targetCellFor(entry, anchorGridX, anchorGridY));
    const cellStates = computeShardStates(cells);
    const targets = liftedShards.map((entry, i) => ({
      entry,
      cell: cells[i],
      state: cellStates[i],
    }));

    const outsideCount = targets.filter((t) => t.state === 'OUTSIDE_GRID').length;
    if (outsideCount === targets.length) {
      // Every lifted shard lands outside the grid: drop them on the floor.
      setLiftedShards([]);
      setLiftedAnchorIndex(0);
      setSelectedShardPositions(new Set());
      return;
    }

    // Multi-variant shard selector only makes sense for a single lifted shard;
    // with several lifted, fall back to variantIndex 0 to avoid a chain of
    // dialogs.
    const hasMultipleLifted = liftedShards.length > 1;

    // Track whether the parent reported `keepLifted=true` for any of the
    // placed shards. Only the anchor can stay lifted afterwards (the others
    // have been moved onto the grid, not held in flight).
    let keepAnchorLifted = false;
    let firstPlaced = true;
    for (const { entry, cell, state } of targets) {
      if (state === 'OUTSIDE_GRID' || state === 'INTERSECTS_SHARD') continue;
      const needsTile = state === 'VALID_NEEDS_TILE';
      const skipVariant = shouldSkipVariant?.(entry.shard);
      const wantsVariantPicker =
        entry.shard.variants &&
        entry.shard.variants.length > 1 &&
        !skipVariant &&
        !entry.skipVariantPicker &&
        !hasMultipleLifted;

      if (wantsVariantPicker) {
        // Hand off to the existing pending-variant flow. The other lifted
        // shards remain in flight so the player can resolve the picker and
        // re-place. Bail out of the synchronous loop after kicking this off.
        onPreVariantSelection?.(entry.shard.name);
        setPendingVariantPlacement({
          shard: entry.shard,
          x: cell.x,
          y: cell.y,
          rotation: normalizeRotation(entry.rotation),
          needsTile,
          ctrlPressed,
        });
        const remaining = liftedShards.filter((s) => s !== entry);
        setLiftedShards(remaining);
        setLiftedAnchorIndex(0);
        setSelectedShardPositions(new Set());
        announce(`Choose a variant for ${shardLabel(entry.shard)}`);
        return;
      }

      const keepLifted = onPlaceShard(
        entry.shard,
        cell.x,
        cell.y,
        normalizeRotation(entry.rotation),
        entry.variantIndex ?? 0,
        needsTile,
        ctrlPressed && firstPlaced,
      );

      if (entry === liftedShards[liftedAnchorIndex] && keepLifted) {
        keepAnchorLifted = true;
      }
      firstPlaced = false;
    }

    if (keepAnchorLifted) {
      // Player wants to keep holding the anchor (Ctrl-press with more in
      // inventory). Drop every other lifted shard but keep the anchor.
      setLiftedShards([liftedShards[liftedAnchorIndex]]);
      setLiftedAnchorIndex(0);
    } else {
      setLiftedShards([]);
      setLiftedAnchorIndex(0);
    }
    setSelectedShardPositions(new Set());
    announce(`Placed ${targets.length} shards`);
  };

  // Compatibility helper used by the keyboard / accessible placement path.
  // Treats the anchor as the only lifted shard.
  const placeShardAtCell = (gridX: number, gridY: number, ctrlPressed: boolean) => {
    placeLiftedShardsAtCell(gridX, gridY, ctrlPressed);
  };

  const doPlaceShard = (ctrlPressed: boolean) =>
    placeLiftedShardsAtCell(mouseOverX - midX, mouseOverY - midY, ctrlPressed);

  const commitVariantPlacement = (variantIndex: number) => {
    if (!pendingVariantPlacement) return;
    const { shard, x, y, rotation, needsTile, ctrlPressed } = pendingVariantPlacement;
    let keepLifted = false;
    if (onCommitVariant) {
      keepLifted = Boolean(
        onCommitVariant(shard, x, y, rotation, variantIndex, needsTile, ctrlPressed),
      );
    } else {
      keepLifted = onPlaceShard(shard, x, y, rotation, variantIndex, needsTile, ctrlPressed);
    }
    if (keepLifted) {
      setLiftedShards([{ shard, ox: x, oy: y, rotation, variantIndex, skipVariantPicker: true }]);
      setLiftedAnchorIndex(0);
    }
    setPendingVariantPlacement(null);
  };

  const cancelVariantPlacement = () => {
    if (pendingVariantPlacement && onCancelVariant) {
      onCancelVariant(pendingVariantPlacement.shard.name);
    }
    setPendingVariantPlacement(null);
  };

  // ─── Mouse handlers ───
  // Pick up every currently selected shard in one go. Returns true if at least
  // one shard was lifted. The anchor is the shard the player actually clicked
  // so its offset is preserved when placing; any shards that fail to pick up
  // (e.g. fixed positions) are silently skipped.
  const pickUpSelectedShards = (anchorX: number, anchorY: number) => {
    const selectedEntries = placedShards.filter((ps) =>
      selectedShardPositions.has(`${ps.x}-${ps.y}`),
    );
    if (selectedEntries.length === 0) return false;

    const newLifted: LiftedShard[] = [];
    let anchorIndex = 0;
    for (const entry of selectedEntries) {
      const pickedUp = onPickUpShard(entry.x, entry.y);
      if (!pickedUp) continue;
      const shardItem = getFullItem({ name: pickedUp.shardName }) as PillarShardItem | undefined;
      if (shardItem?.kind !== 'pillar_shard') continue;
      const lifted: LiftedShard = {
        shard: shardItem,
        ox: pickedUp.x,
        oy: pickedUp.y,
        rotation: pickedUp.rotation,
        variantIndex: pickedUp.variantIndex,
      };
      if (pickedUp.x === anchorX && pickedUp.y === anchorY) {
        anchorIndex = newLifted.length;
      }
      newLifted.push(lifted);
    }
    if (newLifted.length === 0) return false;

    setLiftedShards(newLifted);
    setLiftedAnchorIndex(anchorIndex);
    setSelectedShardPositions(new Set());
    playSfx('SelectItem');
    announce(`Lifted ${newLifted.length} shards`);
    return true;
  };

  const toggleShardSelection = (x: number, y: number) => {
    const key = `${x}-${y}`;
    setSelectedShardPositions((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    playSfx('Hover');
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Ignore grid clicks while any dialog is open; clicks on dialog content
    // bubble through React's portal to this handler.
    if (pendingVariantPlacement || isDialogOpen) return;

    // Cancel any in-progress box-select drag from a previous gesture; the
    // current gesture takes over.
    if (selectionRect) setSelectionRect(null);

    // Start panning with middle mouse button or shift+left click
    if (
      liftedShards.length === 0 &&
      !liftedPattern &&
      (e.button === 1 || (e.button === 0 && e.shiftKey))
    ) {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX, y: e.clientY };
      e.preventDefault();
      return;
    }

    // Handle lifted pattern placement
    if (liftedPattern) {
      if (e.button === 2) {
        // Accumulates unbounded so the ghost's CSS rotation animates onward;
        // handlePlacePattern normalises it when placing.
        setLiftedPattern({
          ...liftedPattern,
          rotation: liftedPattern.rotation + 1,
        });
      } else {
        placeLiftedPattern();
      }
      return;
    }

    if (liftedShards.length === 0) {
      if (blockPickup || isBreakingTiles) return;

      const gridX = mouseOverX - midX;
      const gridY = mouseOverY - midY;
      const posKey = `${gridX}-${gridY}`;
      const hasShard = placedShardPositionSet.has(posKey) && !fixedPositions?.has(posKey);

      // Right-click can remove directly in screens that opt in, while Ctrl+Right
      // Click keeps the same shortcut available in the pillar grid.
      if (e.button === 2 && (removePlacedShardOnRightClick || e.ctrlKey) && hasShard) {
        const removed = onPickUpShard(gridX, gridY);
        if (removed) {
          playSfx('RemoveItem');
          setSelectedShardPositions((prev) => {
            if (!prev.has(posKey)) return prev;
            const next = new Set(prev);
            next.delete(posKey);
            return next;
          });
        }
        return;
      }

      // Ctrl+Left Click on a shard: toggle it in/out of the selection.
      if (e.ctrlKey && e.button === 0 && hasShard) {
        toggleShardSelection(gridX, gridY);
        return;
      }

      // Left Click on a shard that is part of a multi-selection: lift them all,
      // anchored on the clicked shard.
      if (
        e.button === 0 &&
        hasShard &&
        selectedShardPositions.has(posKey) &&
        selectedShardPositions.size > 1
      ) {
        pickUpSelectedShards(gridX, gridY);
        return;
      }

      // Left Click on a shard: lift it (clearing any prior selection).
      if (e.button === 0 && hasShard) {
        const pickedUp = onPickUpShard(gridX, gridY);
        if (pickedUp) {
          const shard = getFullItem({ name: pickedUp.shardName }) as PillarShardItem | undefined;
          if (shard?.kind === 'pillar_shard') {
            setLiftedShards([
              {
                shard,
                ox: pickedUp.x,
                oy: pickedUp.y,
                rotation: pickedUp.rotation,
                variantIndex: pickedUp.variantIndex,
              },
            ]);
            setLiftedAnchorIndex(0);
            setSelectedShardPositions(new Set());
          }
        }
        return;
      }

      // Left Click on empty space: start a boundary-selection drag.
      if (e.button === 0 && !hasShard) {
        setSelectionRect({
          startX: e.clientX,
          startY: e.clientY,
          endX: e.clientX,
          endY: e.clientY,
        });
        return;
      }
    } else {
      // Lifted shard(s): right-click rotates the held block, left-click places.
      if (e.button === 2) {
        rotateLiftedShards();
      } else if (e.button === 0) {
        doPlaceShard(e.ctrlKey);
      }
    }
  };

  // ─── Effects: mouse move, wheel, mouse up, keyboard pan ───

  // Mouse move: pan + auto-rotation + drag-select rectangle
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (isDialogOpen) return;
      if (isPanning && panStartRef.current && liftedShards.length === 0 && !liftedPattern) {
        const dx = e.clientX - panStartRef.current.x;
        const dy = e.clientY - panStartRef.current.y;
        panStartRef.current = { x: e.clientX, y: e.clientY };
        setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
        return;
      }

      // Update the live drag-rectangle while box-selecting.
      if (selectionRect) {
        setSelectionRect({
          ...selectionRect,
          endX: e.clientX,
          endY: e.clientY,
        });
      }

      setMousePos({ x: e.clientX, y: e.clientY });

      // Auto-rotation of the lifted anchor only applies when a single shard is
      // held; multi-shard lifted groups rotate as a single rigid unit via the
      // explicit Right-Click handler.
      if (liftedShards.length === 1 && liftedShards[0].shard.inputs && autoRotateEnabled) {
        const anchor = liftedShards[0];
        const containerX = (e.clientX - pan.x) / zoom;
        const containerY = (e.clientY - pan.y) / zoom;
        const gridX = Math.floor((containerX - xStart) / TILE_SIZE) - midX;
        const gridY = Math.floor((containerY - yStart) / TILE_SIZE) - midY;
        const currentTile = `${gridX}-${gridY}`;

        if (currentTile !== prevTile) {
          setPrevTile(currentTile);
          if (gridSet.has(currentTile)) {
            const newRotation = findBestRotation(
              anchor.shard,
              anchor.rotation,
              gridX,
              gridY,
              gridSimulation.beams,
            );
            // findBestRotation returns a canonical 0-3 value while the held
            // rotation accumulates unbounded. Apply the shortest signed step
            // to the target orientation so the ghost turns at most a quarter
            // backwards, never unwinding whole extra turns.
            const delta = (((newRotation - anchor.rotation) % 4) + 4) % 4;
            if (delta !== 0) {
              const step = delta === 3 ? -1 : delta;
              setLiftedShards([{ ...anchor, rotation: anchor.rotation + step }]);
              playSfx('Hover');
            }
          }
        }
      }
    };
    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [
    liftedShards,
    gridSet,
    gridSimulation.beams,
    midX,
    midY,
    xStart,
    yStart,
    prevTile,
    pan,
    zoom,
    isPanning,
    liftedPattern,
    playSfx,
    isDialogOpen,
    selectionRect,
    autoRotateEnabled,
  ]);

  // Mouse wheel: zoom
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isDialogOpen) return;
      if (liftedShards.length > 0 || liftedPattern) return;
      if (e.clientX < 300) return;

      e.preventDefault();
      const zoomSpeed = 0.5;
      const delta = e.deltaY > 0 ? -zoomSpeed : zoomSpeed;
      const newZoom = Math.max(0.5, Math.min(3, zoom + delta));

      const mouseX = e.clientX;
      const mouseY = e.clientY;
      const zoomRatio = newZoom / zoom;
      const newPanX = mouseX - (mouseX - pan.x) * zoomRatio;
      const newPanY = mouseY - (mouseY - pan.y) * zoomRatio;

      setZoom(newZoom);
      setPan({ x: newPanX, y: newPanY });
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [zoom, liftedShards, liftedPattern, pan, isDialogOpen]);

  // Mouse up: end panning, commit box-selection rectangle.
  useEffect(() => {
    const onMouseUp = () => {
      if (isPanning) {
        setIsPanning(false);
        panStartRef.current = null;
      }
      if (selectionRect) {
        const { startX, startY, endX, endY } = selectionRect;
        const minX = Math.min(startX, endX);
        const maxX = Math.max(startX, endX);
        const minY = Math.min(startY, endY);
        const maxY = Math.max(startY, endY);
        const dragged = Math.max(maxX - minX, maxY - minY);
        setSelectionRect(null);
        // A tiny drag (effectively a click on empty space) clears any
        // selection rather than trying to select nothing in a 0-area rect.
        if (dragged < 4) {
          if (selectedShardPositions.size > 0) {
            setSelectedShardPositions(new Set());
            playSfx('Cancel');
          }
          return;
        }
        // Build the set of placed shard positions whose centre falls inside
        // the dragged rectangle. Screen coordinates are converted to grid
        // coordinates through the inverse of the zoom/pan transform.
        const nextSelected = new Set<string>();
        for (const ps of placedShards) {
          const screenX =
            (ps.x + midX) * TILE_SIZE * zoom + xStart * zoom + pan.x + (TILE_SIZE * zoom) / 2;
          const screenY =
            (ps.y + midY) * TILE_SIZE * zoom + yStart * zoom + pan.y + (TILE_SIZE * zoom) / 2;
          if (screenX >= minX && screenX <= maxX && screenY >= minY && screenY <= maxY) {
            nextSelected.add(`${ps.x}-${ps.y}`);
          }
        }
        setSelectedShardPositions(nextSelected);
        if (nextSelected.size > 0) playSfx('Hover');
      }
    };
    window.addEventListener('mouseup', onMouseUp);
    return () => window.removeEventListener('mouseup', onMouseUp);
  }, [
    isPanning,
    selectionRect,
    placedShards,
    pan,
    zoom,
    xStart,
    yStart,
    midX,
    midY,
    selectedShardPositions,
    playSfx,
  ]);

  // Keyboard pan: WASD / arrow keys
  useEffect(() => {
    const panSpeed = 50;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isDialogOpen) return;

      // R rotates the held shard(s) or block. Mirrors the right-click behaviour
      // (and matches FormationGrid's R key handler) so the soul pillar shortcut
      // works the same as the formations editor's (issue #8251).
      if (tryHandleShardGridRotateKey(e, liftedShards.length)) {
        e.preventDefault();
        const idx = liftedAnchorIndex;
        const nextRot = normalizeRotation(liftedShards[idx].rotation + 1);
        rotateLiftedShards();
        playSfx('Hover');
        const facing =
          describeOutputs(liftedShards[idx].shard, nextRot) ||
          describeInputs(liftedShards[idx].shard, nextRot);
        announce(`Rotated to ${nextRot * 90} degrees${facing ? `, ${facing}` : ''}`);
        return;
      }

      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true'
      )
        return;

      let dx = 0;
      let dy = 0;
      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          dy = panSpeed;
          e.preventDefault();
          break;
        case 's':
        case 'arrowdown':
          dy = -panSpeed;
          e.preventDefault();
          break;
        case 'a':
        case 'arrowleft':
          dx = panSpeed;
          e.preventDefault();
          break;
        case 'd':
        case 'arrowright':
          dx = -panSpeed;
          e.preventDefault();
          break;
        default:
          return;
      }
      setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDialogOpen, liftedShards, liftedAnchorIndex, playSfx, announce]);

  // Escape key cancels the lifted shard(s) or pattern. Registered at a higher
  // priority than PillarGridScreen's screen-close binding (0.1) so the screen
  // does not also exit when the player presses Escape to abort placement.
  useKeybinding(
    0.2,
    liftedShards.length > 0 || liftedPattern
      ? {
          Escape: () => {
            setLiftedShards([]);
            setLiftedAnchorIndex(0);
            setLiftedPattern(null);
            playSfx('Cancel');
          },
        }
      : undefined,
  );

  // Toggle auto-rotation of the lifted shard while a shard is held. Bound to
  // the toggleBeamGridAutoRotate action (default Shift+R, rebindable in
  // Controls). The handler is registered under the default key string so the
  // keybinding provider can route user-remapped keys back here.
  useKeybinding(0.1, {
    'Shift+r': () => {
      setAutoRotateEnabled((prev) => !prev);
      playSfx('Select');
    },
  });

  // ─── Tile rendering ───
  const renderTiles = (): ReactNode[] => {
    const output: ReactNode[] = [];

    for (let x = 0; x < tilesX; x++) {
      for (let y = 0; y < tilesY; y++) {
        const tileId = `${x - midX}-${y - midY}`;
        const isOnGrid = gridSet.has(tileId);

        if (!isOnGrid) {
          // Inactive (not-yet-unlocked) cells: rendered faded and non-placeable.
          if (inactiveSet.has(tileId)) {
            output.push(
              <Box
                key={`${x}-${y}`}
                style={{
                  left: x * TILE_SIZE + xStart,
                  top: y * TILE_SIZE + yStart,
                }}
                sx={{
                  position: 'absolute',
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                  pointerEvents: 'none',
                  border: '1px dashed rgba(160,120,40,0.5)',

                  background:
                    'repeating-linear-gradient(45deg, rgba(120,90,30,0.2) 0px, rgba(120,90,30,0.2) 6px, rgba(70,50,15,0.24) 6px, rgba(70,50,15,0.24) 12px)',
                }}
              />,
            );
            continue;
          }

          if (isPlacingTiles && tilePool > 0 && isAdjacentToGrid(x - midX, y - midY)) {
            output.push(
              <Box
                key={`${x}-${y}`}
                onClick={() => onPlaceTile?.(tileId)}
                style={{
                  background:
                    mouseOverTile === tileId
                      ? 'rgba(255, 252, 88, 0.4)'
                      : 'rgba(255, 252, 88, 0.2)',
                  left: x * TILE_SIZE + xStart,
                  top: y * TILE_SIZE + yStart,
                }}
                sx={{
                  position: 'absolute',
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                  pointerEvents: 'auto',
                  cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              />,
            );
          } else if (
            (liftedShard || liftedPattern) &&
            allowTilePlacement &&
            tilePool > 0 &&
            isAdjacentToGrid(x - midX, y - midY)
          ) {
            output.push(
              <Box
                key={`${x}-${y}`}
                style={{
                  background:
                    mouseOverTile === tileId
                      ? 'rgba(255, 252, 88, 0.3)'
                      : 'rgba(255, 252, 88, 0.1)',
                  left: x * TILE_SIZE + xStart,
                  top: y * TILE_SIZE + yStart,
                }}
                sx={{
                  position: 'absolute',
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                  pointerEvents: 'none',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              />,
            );
          }

          continue;
        }

        const hasShardOnTile = placedShardPositionSet.has(tileId) || fixedPositions?.has(tileId);
        const canBreakTile = isBreakingTiles && !hasShardOnTile;

        output.push(
          <Box
            key={`${x}-${y}`}
            onClick={() => {
              if (canBreakTile) onBreakTile?.(tileId);
            }}
            style={{
              pointerEvents: canBreakTile ? 'auto' : 'none',
              cursor: canBreakTile ? 'pointer' : 'default',
              opacity: dimForTilePlacement ? 0.5 : 1,
              background:
                mouseOverTile === tileId && !isPlacingTiles
                  ? canBreakTile
                    ? 'rgba(247, 3, 3, 0.4)'
                    : liftedShard && hasShardOnTile
                      ? 'rgba(247, 3, 3, 0.2)'
                      : 'rgba(255, 252, 88, 0.2)'
                  : isBreakingTiles && !hasShardOnTile
                    ? 'rgba(200, 100, 50, 0.2)'
                    : 'rgba(255,255,255,0.1)',
              left: x * TILE_SIZE + xStart,
              top: y * TILE_SIZE + yStart,
            }}
            sx={{
              position: 'absolute',
              width: TILE_SIZE,
              height: TILE_SIZE,
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          />,
        );
      }
    }

    return output;
  };

  // ─── Beam rendering ───
  // Memoised so pointer movement (which re-renders this component on every
  // mousemove via setMousePos) does not rebuild and reconcile every beam.
  // Beams depend only on the simulation and the fixed layout offsets, never on
  // the cursor, so this keeps interaction cost flat as beam count grows.
  const beamsLayer = useMemo<ReactNode>(() => {
    const dimOpacity = dimForTilePlacement ? 0.5 : 1;
    return gridSimulation.beams.map((beam, idx) => {
      const startScreen = {
        x: (beam.start.x + midX) * TILE_SIZE + xStart + TILE_SIZE / 2,
        y: (beam.start.y + midY) * TILE_SIZE + yStart + TILE_SIZE / 2,
      };
      const endScreen = {
        x: (beam.end.x + midX) * TILE_SIZE + xStart + TILE_SIZE / 2,
        y: (beam.end.y + midY) * TILE_SIZE + yStart + TILE_SIZE / 2,
      };
      return (
        <Beam
          key={idx}
          startScreen={startScreen}
          endScreen={endScreen}
          power={beam.power}
          isConnected={beam.isConnected}
          cellStride={TILE_SIZE}
          dimOpacity={dimOpacity}
        />
      );
    });
  }, [gridSimulation.beams, midX, midY, xStart, yStart, dimForTilePlacement]);

  // ─── Placed shard rendering ───
  const renderPlacedShards = (): ReactNode => {
    return placedShards.map((placedShard) => {
      const posKey = `${placedShard.x}-${placedShard.y}`;
      const isMouseOverShard = mouseOverTile === posKey;
      const activated = activatedShardsSet.has(posKey);
      const shard = placedShardItemMap.get(placedShard.shardName);
      if (!shard) return null;
      const hasMultipleVariants = shard.variants && shard.variants.length > 1;
      const isMatchingLiftedShard = liftedShard && placedShard.shardName === liftedShard.shard.name;
      const isSelected = selectedShardPositions.has(posKey);

      // Overlay priority: hovered-and-ctrl (will toggle selection), selected
      // (persistent cyan border), or matching-lifted (gold tint).
      const showOverlay = (isMouseOverShard && isCtrlHeld) || isSelected || isMatchingLiftedShard;
      const overlayBackground = isSelected
        ? 'rgba(100, 200, 255, 0.25)'
        : isMatchingLiftedShard
          ? 'rgba(255, 215, 0, 0.35)'
          : 'rgba(100, 200, 255, 0.35)';
      const overlayBorder = isSelected ? '2px solid rgba(100, 220, 255, 0.9)' : undefined;

      // Activation-qi overlay: how much connected power reaches this node and
      // whether any of it is wasted. A node whose output scales with its input
      // (multiply/add mode) puts surplus qi to use, so extra is never waste;
      // only non-scaling nodes (flat output, or pure absorbers with no output)
      // waste qi received above their cost.
      //
      // Cost = the qi needed to activate. A normal node must meet EACH input
      // side's threshold individually, so its cost is the SUM of the side
      // values. An anyInputSuffices node activates once the total meets the
      // largest single side, so its cost is the MAX. (Mirrors simulateBeamGrid.)
      const showQi = showActivationQi && !!shard.inputs;
      const receivedQi = showQi ? (receivedPowerByPos.get(posKey) ?? 0) : 0;
      const inputCosts = shard.inputs
        ? Object.values(shard.inputs).filter((v): v is number => typeof v === 'number')
        : [];
      const neededQi = shard.anyInputSuffices
        ? Math.max(0, ...inputCosts)
        : inputCosts.reduce((sum, v) => sum + v, 0);
      const scalesWithInput = !!shard.output && shard.output.mode !== 'flat';
      const qiColor = !activated
        ? '#f56262' // red: too little (node not activated)
        : !scalesWithInput && receivedQi > neededQi
          ? '#ff9d3c' // orange: excess qi wasted on a non-scaling node
          : '#59f39a'; // green: valid

      const component = (
        <Box
          key={posKey}
          style={cssVariableStyle({
            '--afnm-selector-shardgrid-5-0': overlayBackground,
            '--afnm-selector-shardgrid-5-1': overlayBorder,
            ...cssVariableStyle({
              cursor:
                isMouseOverShard && !isPlacingTiles && liftedShards.length === 0
                  ? 'pointer'
                  : 'default',
              filter: isMouseOverShard ? 'brightness(1.3)' : '',
              opacity: dimForTilePlacement ? 0.5 : 1,
              '--afnm-cascade-shardgrid-5-0': inlineCssLength(
                (placedShard.x + midX) * TILE_SIZE + xStart,
              ),
              '--afnm-cascade-shardgrid-5-1': inlineCssLength(
                (placedShard.y + midY) * TILE_SIZE + yStart,
              ),
            }),
          })}
          data-afnm-shardgrid-style-6-0={showOverlay ? 'true' : 'false'}
          sx={{
            position: 'absolute',
            width: TILE_SIZE,
            height: TILE_SIZE,
            pointerEvents: 'auto',

            '&:where([data-afnm-shardgrid-style-6-0="true"])::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'var(--afnm-selector-shardgrid-5-0)',
              border: 'var(--afnm-selector-shardgrid-5-1)',
              pointerEvents: 'none',
              zIndex: 20,
            },

            left: 'var(--afnm-cascade-shardgrid-5-0)',
            top: 'var(--afnm-cascade-shardgrid-5-1)',
          }}
        >
          <PillarShardComponent
            shard={shard}
            size={TILE_SIZE}
            rotation={placedShard.rotation}
            renderArrows={isMouseOverShard && !activated}
            activated={activated}
            lifted={false}
            variant={placedShard.variantIndex}
          />
          {showQi && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 15,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography
                sx={{
                  fontSize: '170%',
                  fontWeight: 'bold',
                  lineHeight: 1,
                  fontFamily: 'fancyFont',
                  textShadow:
                    '-1.5px 1.5px 0 black, 1.5px 1.5px 0 black, 1.5px -1.5px 0 black, -1.5px -1.5px 0 black',
                }}
                style={{
                  color: qiColor,
                }}
              >
                {receivedQi}
              </Typography>
            </Box>
          )}
          {hasMultipleVariants && !hideVariantIndicator && (
            <Box
              title={t('Multi-variant shard')}
              sx={{
                position: 'absolute',
                top: 2,
                right: 2,
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: '1px solid rgba(255,255,255,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            >
              <Typography
                sx={{ fontSize: 8, fontWeight: 'bold', color: 'white', lineHeight: 1, mr: '-1px' }}
              >
                ⚡
              </Typography>
            </Box>
          )}
        </Box>
      );

      if (liftedShards.length > 0 || liftedPattern || selectionRect) return component;

      return (
        <GameTooltip
          key={posKey}
          provider={() => (
            <PillarShardTooltip
              item={shard}
              variantIndex={placedShard.variantIndex}
              hideDescription
            />
          )}
        >
          {component}
        </GameTooltip>
      );
    });
  };

  // ─── Lifted shard ghost ───
  // Renders every currently lifted shard as a translucent ghost following the
  // cursor. The anchor is the shard the player originally clicked; every
  // other lifted shard is positioned by its original offset from the anchor.
  const renderLiftedShard = (): ReactNode => {
    if (liftedShards.length === 0 || pendingVariantPlacement) return null;
    const anchor = liftedShards[liftedAnchorIndex];
    return (
      <>
        {liftedShards.map((entry, idx) => {
          const offsetX = entry.ox - anchor.ox;
          const offsetY = entry.oy - anchor.oy;
          return (
            <Box
              key={`lifted-${idx}`}
              style={{
                top: (mouseOverY + 1) * TILE_SIZE + yStart - TILE_SIZE,
                left: (mouseOverX + 1) * TILE_SIZE + xStart - TILE_SIZE,
              }}
              sx={{
                position: 'absolute',
                width: TILE_SIZE,
                height: TILE_SIZE,
                pointerEvents: 'none',
                zIndex: 1000,
                opacity: 0.5,
              }}
            >
              {/* The offset from the anchor lives on an inner transform so
                  rotating the block glides each shard to its new cell, while
                  cursor movement (the outer top/left) stays instant. Inline
                  style, not sx: the offset varies per shard per rotation and
                  emotion would mint a class for every distinct value. */}
              <Box
                style={{
                  transform: `translate(${offsetX * TILE_SIZE}px, ${offsetY * TILE_SIZE}px)`,
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  transition: 'transform 0.2s',
                }}
              >
                <PillarShardComponent
                  shard={entry.shard}
                  size={TILE_SIZE}
                  rotation={entry.rotation}
                  renderArrows={idx === liftedAnchorIndex}
                  activated={false}
                  lifted
                  variant={entry.variantIndex}
                />
              </Box>
            </Box>
          );
        })}
      </>
    );
  };

  // Selection rectangle: shown over the grid while the player drags on empty
  // space. Lives outside the zoom container so it tracks the screen-space
  // cursor regardless of pan/zoom.
  const renderSelectionRect = (): ReactNode => {
    if (!selectionRect) return null;
    const minX = Math.min(selectionRect.startX, selectionRect.endX);
    const maxX = Math.max(selectionRect.startX, selectionRect.endX);
    const minY = Math.min(selectionRect.startY, selectionRect.endY);
    const maxY = Math.max(selectionRect.startY, selectionRect.endY);
    return (
      <Box
        sx={{
          position: 'fixed',
          pointerEvents: 'none',
          zIndex: 2000,
          border: '2px dashed rgba(100, 220, 255, 0.9)',
          background: 'rgba(100, 200, 255, 0.12)',
        }}
        style={{
          left: minX,
          top: minY,
          width: inlineDimension(maxX - minX),
          height: inlineDimension(maxY - minY),
        }}
      />
    );
  };

  // ─── Lifted pattern ghost ───
  const renderLiftedPattern = (): ReactNode => {
    if (!liftedPattern) return null;

    const anchorGridX = mouseOverX - midX;
    const anchorGridY = mouseOverY - midY;
    const rotatedShards = getRotatedPatternShards(
      liftedPattern.pattern,
      liftedPattern.rotation,
      anchorGridX,
      anchorGridY,
    );
    const state = getLiftedPatternState();
    const isValid = state === 'VALID';

    // Color the ghost differently per state so the player can tell at a glance
    // whether placement is fine, blocked by missing shards, blocked by missing
    // tiles, or simply in an invalid position.
    const stateColor = (posOnGrid: boolean): string => {
      if (state === 'MISSING_SHARDS') return 'rgba(200,80,200,0.5)';
      if (state === 'MISSING_TILES') return 'rgba(255,165,0,0.5)';
      if (state === 'INVALID_POSITION') return 'rgba(255,60,60,0.5)';
      return posOnGrid ? 'rgba(100,200,255,0.5)' : 'rgba(100,255,100,0.5)';
    };

    const stateLabel = (): string => {
      if (state === 'MISSING_SHARDS') return t('Not enough shards in inventory');
      if (state === 'MISSING_TILES') {
        return t('Not enough tiles in pool. The pattern needs more tiles than are available.');
      }
      if (state === 'INVALID_POSITION') {
        return t('Pattern must be placed adjacent to existing tiles');
      }
      return '';
    };

    const ghost = (
      <>
        {rotatedShards.map((rs, index) => {
          const shardItem = itemMap[rs.name] as PillarShardItem | undefined;
          if (!shardItem || shardItem.kind !== 'pillar_shard') return null;

          const posOnGrid = gridSet.has(`${rs.absX}-${rs.absY}`);
          const color = stateColor(posOnGrid);

          return (
            <Box
              key={`pattern-ghost-${index}`}
              style={{
                left: (anchorGridX + midX) * TILE_SIZE + xStart,
                top: (anchorGridY + midY) * TILE_SIZE + yStart,
              }}
              sx={{
                position: 'absolute',
                width: TILE_SIZE,
                height: TILE_SIZE,
                pointerEvents: 'none',
                zIndex: 1000,
                opacity: 0.7,
              }}
            >
              {/* The rotated offset lives on an inner transform so rotating
                  the pattern glides each shard to its new cell, while cursor
                  movement (the outer top/left) stays instant. Inline style,
                  not sx: the offset varies per shard per rotation and emotion
                  would mint a class for every distinct value. */}
              <Box
                style={{
                  border: `2px solid ${color}`,
                  background: color,
                  transform: `translate(${(rs.absX - anchorGridX) * TILE_SIZE}px, ${(rs.absY - anchorGridY) * TILE_SIZE}px)`,
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  transition: 'transform 0.2s',
                }}
              >
                <PillarShardComponent
                  shard={shardItem}
                  size={TILE_SIZE}
                  rotation={rs.rotation}
                  renderArrows={false}
                  activated={false}
                  lifted
                  variant={0}
                />
              </Box>
            </Box>
          );
        })}
      </>
    );

    if (isValid) return ghost;

    // The ghost tiles have pointerEvents: 'none', so a hover tooltip can never
    // trigger. Anchor a floating reason label just below the pattern's
    // bounding box instead, styled like the game's tooltip boxes.
    const patternMaxY = Math.max(...rotatedShards.map((rs) => rs.absY));
    const patternMinX = Math.min(...rotatedShards.map((rs) => rs.absX));
    const patternMaxX = Math.max(...rotatedShards.map((rs) => rs.absX));

    return (
      <>
        {ghost}
        <Box
          style={{
            top: (patternMaxY + midY + 1) * TILE_SIZE + yStart + 4,
            left: ((patternMinX + patternMaxX + 1) / 2 + midX) * TILE_SIZE + xStart,
          }}
          sx={{
            position: 'absolute',
            transform: 'translateX(-50%)',
            p: 1,
            maxWidth: '340px',
            width: 'max-content',
            textAlign: 'center',
            background: 'rgba(58, 52, 46, 0.98)',
            border: '2px outset rgba(77, 40, 6, 1)',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 1001,
          }}
        >
          <Typography
            sx={{
              fontSize: '100%',
            }}
          >
            {stateLabel()}
          </Typography>
        </Box>
      </>
    );
  };

  // ─── Accessible-layer action callbacks ───
  // The keyboard layer (BeamGridA11yLayer) delegates each action back here so
  // the mouse and keyboard share one set of placement rules.
  const a11yActivate = (gx: number, gy: number, ctrl: boolean) => {
    const tileId = `${gx}-${gy}`;
    if (isPlacingTiles) {
      if (
        !gridSet.has(tileId) &&
        !inactiveSet.has(tileId) &&
        tilePool > 0 &&
        isAdjacentToGrid(gx, gy)
      )
        onPlaceTile?.(tileId);
      return;
    }
    if (isBreakingTiles) {
      if (!placedShardPositionSet.has(tileId) && !fixedPositions?.has(tileId))
        onBreakTile?.(tileId);
      return;
    }
    if (liftedPattern) {
      placeLiftedPattern(gx, gy);
      return;
    }
    if (liftedShards.length > 0) {
      placeShardAtCell(gx, gy, ctrl);
      return;
    }
    if (blockPickup || isBreakingTiles || !gridSet.has(tileId)) return;
    if (selectedShardPositions.has(tileId) && selectedShardPositions.size > 1) {
      pickUpSelectedShards(gx, gy);
      return;
    }
    const picked = onPickUpShard(gx, gy);
    if (picked) {
      const shard = getFullItem({ name: picked.shardName }) as PillarShardItem | undefined;
      if (shard?.kind === 'pillar_shard') {
        setLiftedShards([
          {
            shard,
            ox: picked.x,
            oy: picked.y,
            rotation: picked.rotation,
            variantIndex: picked.variantIndex,
          },
        ]);
        setLiftedAnchorIndex(0);
        setSelectedShardPositions(new Set());
        announce(`Picked up ${shardLabel(shard)}`);
      }
    } else {
      announce(describeShardCell(gx, gy));
    }
  };

  // R rotates the held shard or block (pillar shards are rotated while held,
  // so the focused cell is irrelevant).
  const a11yRotate = () => {
    if (liftedPattern) {
      setLiftedPattern({ ...liftedPattern, rotation: liftedPattern.rotation + 1 });
      return;
    }
    if (liftedShards.length === 0) return;
    const idx = liftedAnchorIndex;
    const nextRot = normalizeRotation(liftedShards[idx].rotation + 1);
    rotateLiftedShards();
    playSfx('Hover');
    const facing =
      describeOutputs(liftedShards[idx].shard, nextRot) ||
      describeInputs(liftedShards[idx].shard, nextRot);
    announce(`Rotated to ${nextRot * 90} degrees${facing ? `, ${facing}` : ''}`);
  };

  const a11yCancel = () => {
    if (liftedPattern) {
      setLiftedPattern(null);
      return;
    }
    if (liftedShards.length === 0) {
      setSelectedShardPositions(new Set());
      return;
    }
    setLiftedShards([]);
    setLiftedAnchorIndex(0);
    playSfx('Cancel');
    announce('Cancelled held shard');
  };

  // Persistent live-region status: the held shard and its facing.
  const liveStatus = liftedShard
    ? `Holding ${shardLabel(liftedShard.shard)}${liftedShards.length > 1 ? ` and ${liftedShards.length - 1} more` : ''}, rotation ${normalizeRotation(liftedShard.rotation) * 90} degrees${[
        describeOutputs(liftedShard.shard, normalizeRotation(liftedShard.rotation)),
        describeInputs(liftedShard.shard, normalizeRotation(liftedShard.rotation)),
      ]
        .filter(Boolean)
        .map((s) => `, ${s}`)
        .join('')}.`
    : selectedShardPositions.size > 0
      ? `${selectedShardPositions.size} shards selected. Click a selected shard to lift them all, drag on empty space to change selection, or Escape to clear.`
      : '';

  // ─── Zoom controls ───
  const renderZoomControls = (): ReactNode => {
    if (liftedShards.length > 0 || liftedPattern) return null;
    return (
      <Box
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={(e) => e.stopPropagation()}
        sx={{
          position: 'absolute',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 2,
          backgroundColor: 'rgba(0,0,0,0.7)',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: 2,
          padding: '8px 16px',
          zIndex: 100,
          pointerEvents: 'auto',
        }}
      >
        <GameTooltip
          provider={() => (
            <Typography
              sx={{
                fontSize: '100%',
              }}
            >
              {t('Show the activation qi flowing into each shard')}
            </Typography>
          )}
        >
          <GameButton
            onClick={() => {
              setShowActivationQi((prev) => !prev);
              playSfx('Select');
            }}
            sx={{
              minWidth: '80px',
              boxShadow: 'var(--afnm-shardgrid-25-0)',
            }}
            style={cssVariableStyle({
              '--afnm-shardgrid-25-0': showActivationQi
                ? '0 0 8px 2px rgba(100, 220, 255, 0.9)'
                : undefined,
            })}
          >
            <Typography>{showActivationQi ? t('Qi: On') : t('Qi: Off')}</Typography>
          </GameButton>
        </GameTooltip>
        <GameButton
          onClick={() => {
            const newZoom = Math.min(3, zoom + 0.5);
            const centerX = width / 2;
            const centerY = height / 2;
            const zoomRatio = newZoom / zoom;
            setZoom(newZoom);
            setPan({
              x: centerX - (centerX - pan.x) * zoomRatio,
              y: centerY - (centerY - pan.y) * zoomRatio,
            });
            playSfx('Confirm');
          }}
          sx={{ minWidth: '80px' }}
        >
          <Typography>{t('Zoom In')}</Typography>
        </GameButton>
        <GameButton
          onClick={() => {
            const newZoom = Math.max(0.5, zoom - 0.5);
            const centerX = width / 2;
            const centerY = height / 2;
            const zoomRatio = newZoom / zoom;
            setZoom(newZoom);
            setPan({
              x: centerX - (centerX - pan.x) * zoomRatio,
              y: centerY - (centerY - pan.y) * zoomRatio,
            });
            playSfx('Confirm');
          }}
          sx={{ minWidth: '80px' }}
        >
          <Typography>{t('Zoom Out')}</Typography>
        </GameButton>
        <GameButton
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
            playSfx('Confirm');
          }}
          sx={{ minWidth: '80px' }}
        >
          <Typography>{t('Reset View')}</Typography>
        </GameButton>
      </Box>
    );
  };

  // ─── Render ───
  return (
    <Box
      role={accessibilityMode ? 'application' : undefined}
      aria-label={accessibilityMode ? t('Pillar grid') : undefined}
      onMouseDown={handleMouseDown}
      onContextMenu={removePlacedShardOnRightClick ? (event) => event.preventDefault() : undefined}
      style={{
        cursor:
          liftedShards.length > 0 || liftedPattern
            ? 'move'
            : isBreakingTiles
              ? 'pointer'
              : isPanning
                ? 'grabbing'
                : 'default',
      }}
      sx={{
        width: '100%',
        height: '100%',
        position: 'relative',
      }}
    >
      {topOverlay}
      {exitButton}
      {controlPanel}
      {/* Shard Inventory Panel */}
      <ShardInventoryPanel
        availableShards={displayAvailableShards}
        availablePatterns={availablePatterns}
        canUsePatterns={canUsePatterns}
        placedShardCounts={placedShardCounts}
        playerRealm={playerRealm}
        onSelectShard={(shard) => {
          setLiftedPattern(null);
          setLiftedShards([{ shard, ox: 0, oy: 0, rotation: 0 }]);
          setLiftedAnchorIndex(0);
          setSelectedShardPositions(new Set());
        }}
        onSelectPattern={
          onPlacePattern
            ? (pattern) => {
                setLiftedShards([]);
                setLiftedAnchorIndex(0);
                setLiftedPattern({ pattern, rotation: 0 });
              }
            : undefined
        }
        shardRows={shardRows}
        disabled={isBreakingTiles}
        selectedShardName={liftedShard?.shard.name}
        selectedPatternName={liftedPattern?.pattern.name}
        hideVariantIndicator={hideVariantIndicator}
        categoryTitles={inventoryCategoryTitles}
        showStabilityFilter={allowTilePlacement}
        showRealmFilter={!allowTilePlacement}
        accessibilityMode={accessibilityMode}
      />
      {/* Zoom and Pan Container */}
      {/* The pan/zoom transform changes on every pointer move while panning and
          on every wheel tick. Kept on the inline `style` prop (not `sx`) so it
          does not mint a new, never-evicted emotion class per frame. */}
      <Box
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
        data-controller-region="beam-grid"
        sx={{
          transformOrigin: '0 0',
          pointerEvents: 'none',
          position: 'absolute',
          width: '100%',
          height: '100%',
          overflow: 'visible',
        }}
      >
        {renderTiles()}
        {beamsLayer}
        {fixedCellOverlay?.({
          midX,
          midY,
          xStart,
          yStart,
          tileSize: TILE_SIZE,
          gridSim: gridSimulation,
        })}
        {renderPlacedShards()}
        {renderLiftedShard()}
        {renderLiftedPattern()}
        {(accessibilityMode || controllerActive) && cellCoords.length > 0 && (
          <BeamGridA11yLayer
            navigationRegion={false}
            gridLabel={t('Pillar grid')}
            cells={cellCoords}
            cellLeft={(gx) => (gx + midX) * TILE_SIZE + xStart}
            cellTop={(gy) => (gy + midY) * TILE_SIZE + yStart}
            tileSize={TILE_SIZE}
            describeCell={describeShardCell}
            liveStatus={liveStatus}
            announcement={announcement}
            announce={announce}
            onActivate={a11yActivate}
            onRotate={a11yRotate}
            onCancel={a11yCancel}
            canCancel={liftedShards.length > 0 || Boolean(liftedPattern) || selectedShardPositions.size > 0}
            canRepeat={liftedShards.length > 0}
            canRotate={liftedShards.length > 0 || Boolean(liftedPattern)}
            onToggleSelection={toggleShardSelection}
            canSelect={(x, y) =>
              !blockPickup && !isPlacingTiles && !isBreakingTiles && !liftedPattern &&
              liftedShards.length === 0 && placedShardPositionSet.has(`${x}-${y}`) &&
              !fixedPositions?.has(`${x}-${y}`)
            }
            isSelected={(x, y) => selectedShardPositions.has(`${x}-${y}`)}
            onFocusCell={(_x, _y, element) => {
              const shift = controllerPanOffset(element);
              if (shift.x || shift.y)
                setPan((previous) => ({ x: previous.x + shift.x, y: previous.y + shift.y }));
              const bounds = element.getBoundingClientRect();
              setMousePos({
                x: bounds.x + bounds.width / 2 + shift.x,
                y: bounds.y + bounds.height / 2 + shift.y,
              });
            }}
          />
        )}
      </Box>
      {/* Hints */}
      <ActionHintsPanel
        visible={!controllerActive && (liftedShards.length > 0 || liftedPattern !== null)}
        isPattern={liftedPattern !== null}
        liftedCount={liftedShards.length}
        autoRotateEnabled={autoRotateEnabled}
        toggleAutoRotateKey={toggleAutoRotateKey}
      />
      <PanningHintsPanel
        visible={
          !controllerActive && liftedShards.length === 0 && liftedPattern === null && !selectionRect
        }
      />
      <SelectionHintsPanel
        visible={
          !controllerActive &&
          liftedShards.length === 0 &&
          liftedPattern === null &&
          selectedShardPositions.size > 0 &&
          !selectionRect
        }
        selectedCount={selectedShardPositions.size}
      />
      {/* Selection drag-rectangle (screen-space, above the zoom layer) */}
      {renderSelectionRect()}
      {/* Zoom Controls */}
      {renderZoomControls()}
      {/* Variant selector */}
      {pendingVariantPlacement && (
        <VariantSelectorDialog
          shard={pendingVariantPlacement.shard}
          onSelect={(variantIndex) => {
            commitVariantPlacement(variantIndex);
            playSfx('Confirm');
          }}
          onCancel={() => {
            cancelVariantPlacement();
            playSfx('Cancel');
          }}
        />
      )}
    </Box>
  );
};
