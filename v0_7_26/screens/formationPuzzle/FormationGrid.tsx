import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { HelpOutlined, Settings, VisibilityOff } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import {
  formationNodes,
  formationNodesByGridSymbol,
  getFormationNode,
  getNodeRole,
  compareFormationNodes,
} from '../../data/formations/formationNodes';
import { simulateBeamGrid, BeamGridPlacement } from '../../util/beamGrid/simulateBeamGrid';
import {
  describeOutputs,
  describeInputs,
  describeBeams,
} from '../../util/beamGrid/describeBeamGrid';
import { BeamGridA11yLayer } from '../../components/beamGrid/BeamGridA11yLayer';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { controllerPanOffset } from '../../components/controller/controllerDom';
import { FormationNode, FormationPuzzleCell, SavedFormationLayout } from '../../types/formation';
import type { Beam } from '../../types/pillarGrid';
import {
  placeFormationNode,
  removeFormationNode,
  rotateFormationNode,
  addNewFormationLayout,
  updateCurrentFormationLayout,
  changeFormationLayout,
  replaceFormationLayoutsForPuzzle,
} from '../../store/slices/formationPuzzleSlice';
import { completeFormationPuzzle } from '../../store/slices/event/eventSlice';
import { FormationNodeComponent } from './FormationNodeComponent';
import { FormationSymbol } from './FormationSymbol';
import { FormationPool } from './FormationPool';
import { FormationControlPanel } from './FormationControlPanel';
import { FormationBrushStroke } from './FormationBrushStroke';
import { FormationMandala, WinConditionEntry } from './FormationMandala';
import { FormationStoneDisc } from './FormationStoneDisc';
import { FormationCarvedGrooves } from './FormationCarvedGrooves';
import { FormationQiCanvas, QiSegment } from './FormationQiCanvas';
import { FormationQiField } from './FormationQiField';
import { FormationInscription } from './FormationInscription';
import { FormationBeamLines } from './FormationBeamLines';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { useKeybindings } from '../../components/contexts/keybindings/KeybindingsContext';
import { getKeyDisplayName } from '../../types/keybindings';
import { FormationActionHints } from './FormationActionHints';
import {
  arrangeFormationNodeRows,
  findBestRotation,
  mirrorFormationNode,
} from './formationHelpers';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { PlayerButton } from '../../components/mui/PlayerButton';
import { GameDialog } from '../../components/game/GameDialog';
import { SettingsComponent } from '../../components/game/SettingsComponent';
import PlayerComponent from '../../components/game/PlayerComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t } from '../../util/translation';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import {
  FORMATION_CARVE,
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
} from './FormationParchment';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { isDevBuild } from '../../util/devMode';
import { parseFormationLayout } from '../../util/parseFormationLayout';
import { FormationLayoutManager } from './FormationLayoutManager';
import { generateFormationLayoutName } from '../../util/generateLoadoutName';
import { snapshotFormationPlacements, formationPlacementsEqual } from '../../util/formationLayout';
import {
  loadSharedFormationLayouts,
  saveSharedFormationLayouts,
} from '../../util/formationLayoutLibrary';
import uuid from 'v4-uuid';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { formationFlow } from '../../mcp/formationFlow';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import {
  formationFixedNodes,
  formationGrid,
  formationRequirements,
} from '../../data/tutorial/tutorialIds';

const TILE_SIZE = 80;
const TILE_GAP = 72;
const STRIDE = TILE_SIZE + TILE_GAP;

const REQ_TILE = 72;
const REQ_GAP = 16;
const REQ_PADDING = 16;
const REQ_BAR_GAP_TO_GRID = 32;

interface RequirementMedallionProps {
  entry: WinConditionEntry;
  size: number;
}

const RequirementMedallion: React.FC<RequirementMedallionProps> = React.memo(({ entry, size }) => {
  const met = entry.met;
  const symbolSize = size * 0.78;
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      style={{
        width: inlineDimension(size),
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        style={{
          width: inlineDimension(symbolSize),
          height: inlineDimension(symbolSize),
        }}
      >
        <FormationSymbol
          symbolId={entry.glyph.id}
          size={symbolSize}
          color={met ? FORMATION_GOLD_BRIGHT : '#6a4a18'}
          strokeWidth={11}
          energy={met ? 0.4 : 0}
          brightness={met ? 1 : 0.5}
        />
      </Box>
      <Typography
        sx={{
          textAlign: 'center',
          fontFamily: 'fancyFont',
          fontWeight: 700,
          lineHeight: 1,
          mt: 0.5,
        }}
        style={{
          fontSize: size * 0.22,
          color: met ? FORMATION_GOLD_BRIGHT : FORMATION_GOLD,
        }}
      >
        {entry.activatedCount}/{entry.minActivated}
      </Typography>
    </Box>
  );
});

// The carved socket of an empty cell: a gradient + multi-layer box-shadow that
// is relatively expensive for emotion to serialize. Memoized on its only
// visual input (hover), so a mouse-move re-render of the grid (which does not
// change any cell's hover state) does not re-serialize hundreds of these.
const EmptyCellSocket: React.FC<{ isHovered: boolean; tileSize: number }> = React.memo(
  ({ isHovered, tileSize }) => (
    <Box
      sx={{
        position: 'absolute',
        borderRadius: '50%',
        transition: 'background 0.15s, box-shadow 0.2s',
      }}
      style={{
        inset: tileSize * 0.06,
        background: isHovered
          ? `radial-gradient(circle, ${FORMATION_GOLD}33 0%, #2a2620 55%, ${FORMATION_CARVE} 95%)`
          : `radial-gradient(circle, #2a2620 0%, #1a1714 55%, ${FORMATION_CARVE} 95%)`,
        boxShadow: isHovered
          ? `inset 0 0 0 1.5px ${FORMATION_GOLD}, inset 0 0 14px ${FORMATION_GOLD}55, 0 0 18px ${FORMATION_GOLD}66`
          : `inset 0 2px 4px rgba(0,0,0,0.85), inset 0 0 0 1px ${FORMATION_GOLD_DEEP}55, inset 0 0 0 8px rgba(0,0,0,0.55)`,
      }}
    />
  ),
);

// Build a screen-reader-friendly description of a single cell, used both as
// the focused cell's aria-label and as part of the live region announcement
// after each interaction. Beyond the node's identity it spells out the node's
// facing (emit / needs directions) and the live beam routing so the puzzle is
// solvable without seeing the beams.
const describeCell = (
  cell: FormationPuzzleCell,
  placement: { nodeId: string; rotation: number; locked?: boolean } | undefined,
  activated: boolean,
  power: number,
  received: number,
  beams: Beam[],
  nameAt: (cx: number, cy: number) => string | null,
): string => {
  const coords = `column ${cell.x + 1}, row ${cell.y + 1}`;
  if (!placement) return `${coords}, empty socket`;
  const node = getFormationNode(placement.nodeId);
  if (!node) return `${coords}, occupied`;
  const role = getNodeRole(node);

  const clauses: string[] = [
    `${coords}, ${role}: ${t(node.displayName)}`,
    `rotation ${placement.rotation * 90} degrees`,
  ];

  const outputs = describeOutputs(node, placement.rotation);
  if (outputs) clauses.push(outputs);
  const inputs = describeInputs(node, placement.rotation);
  if (inputs) clauses.push(inputs);

  if (placement.locked) {
    clauses.push('locked');
  } else if (activated) {
    clauses.push(`activated with ${power} power`);
  } else if (node.inputs) {
    clauses.push(
      received > 0
        ? `not yet activated, receiving ${received} power`
        : 'not yet activated, no power reaching it',
    );
  } else {
    clauses.push('placed');
  }

  const beamText = describeBeams(cell.x, cell.y, beams, nameAt);
  const label = clauses.join(', ');
  return beamText ? `${label}. ${beamText}.` : `${label}.`;
};

const INSCRIPTION_MS = 850;

export const FormationGrid: React.FC = () => {
  const keyState = useContext(KeyStateContext);
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const state = useSelector((s: RootState) => s.formationPuzzle);
  const puzzle = state.active;
  const [inscribingPuzzle, setInscribingPuzzle] = useState<typeof puzzle>();
  const inscribing = !!puzzle && puzzle === inscribingPuzzle;
  const inscriptionTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    return () => window.clearTimeout(inscriptionTimer.current);
  }, [puzzle]);

  // Persistent saved layouts for this puzzle only, scoped by flagPrefix. Each
  // puzzle has its own fixed grid and pool, so layouts never cross between puzzles.
  const savedLayoutsMap = useSelector((s: RootState) => s.formationPuzzle.savedLayouts);
  const currentLayoutIdMap = useSelector((s: RootState) => s.formationPuzzle.currentLayoutId);
  const saveId = useSelector((s: RootState) => String(s.newGame.createdAt));
  const flagPrefix = puzzle?.flagPrefix;
  const hydratedLayoutPrefix = useRef<string | undefined>(undefined);
  const [readyLayoutPrefix, setReadyLayoutPrefix] = useState<string | undefined>(undefined);
  const skipSharedLayoutPersist = useRef(false);

  // Bring layouts from this save into the cross-save library. This also migrates
  // layouts created before the shared library existed. Shared entries win on an
  // id collision so an older save cannot roll back a newer edit.
  useEffect(() => {
    if (!flagPrefix) {
      hydratedLayoutPrefix.current = undefined;
      setReadyLayoutPrefix(undefined);
      return;
    }
    if (hydratedLayoutPrefix.current === flagPrefix) return;

    const layouts = loadSharedFormationLayouts(
      flagPrefix,
      saveId,
      savedLayoutsMap?.[flagPrefix] ?? [],
    );
    hydratedLayoutPrefix.current = flagPrefix;
    skipSharedLayoutPersist.current = true;
    saveSharedFormationLayouts(flagPrefix, layouts);
    dispatch(replaceFormationLayoutsForPuzzle({ flagPrefix, layouts }));
    setReadyLayoutPrefix(flagPrefix);
  }, [dispatch, flagPrefix, saveId, savedLayoutsMap]);

  // Keep every layout edit in the shared library as it changes in Redux. The
  // sticky-state store writes this to the app-wide file-backed preferences, so
  // another character save can use the same layouts without file transfer.
  useEffect(() => {
    if (!flagPrefix || hydratedLayoutPrefix.current !== flagPrefix) return;
    if (skipSharedLayoutPersist.current) {
      skipSharedLayoutPersist.current = false;
      return;
    }
    saveSharedFormationLayouts(flagPrefix, savedLayoutsMap?.[flagPrefix] ?? []);
  }, [flagPrefix, savedLayoutsMap]);

  const savedLayouts = useMemo(
    () => (flagPrefix ? (savedLayoutsMap?.[flagPrefix] ?? []) : []),
    [savedLayoutsMap, flagPrefix],
  );
  const currentLayout = useMemo(() => {
    if (!flagPrefix) return undefined;
    const id = currentLayoutIdMap?.[flagPrefix];
    return id ? savedLayouts.find((l) => l.id === id) : undefined;
  }, [savedLayouts, currentLayoutIdMap, flagPrefix]);

  // Set true ONLY by a genuine player edit (markUserEdit, wired into the edit
  // handlers). Every programmatic board change -- switching or importing a layout,
  // the new-layout button, reset, and puzzle cleanup -- leaves it false, so the
  // auto-save below never fires during those transitions and can't overwrite the
  // wrong layout.
  const boardDirty = useRef(false);

  // Resume live placements first. On a fresh board, only restore the layout
  // selected in this character's save. Other layouts are available in the switcher.
  const initializedLayoutPrefix = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!puzzle) {
      initializedLayoutPrefix.current = undefined;
      return;
    }
    if (
      readyLayoutPrefix !== puzzle.flagPrefix ||
      initializedLayoutPrefix.current === puzzle.flagPrefix
    ) {
      return;
    }

    initializedLayoutPrefix.current = puzzle.flagPrefix;
    const snapshot = snapshotFormationPlacements(state.placements);
    if (snapshot.length > 0) {
      const layout = currentLayout ?? {
        id: uuid(),
        name: generateFormationLayoutName(
          snapshot.map((placement) => {
            const node = getFormationNode(placement.nodeId);
            return node ? t(node.displayName) : placement.nodeId;
          }),
        ),
        autoName: true,
        placements: [],
        flagPrefix: puzzle.flagPrefix,
      };
      const name = layout.autoName
        ? generateFormationLayoutName(
            snapshot.map((placement) => {
              const node = getFormationNode(placement.nodeId);
              return node ? t(node.displayName) : placement.nodeId;
            }),
          )
        : layout.name;
      dispatch(updateCurrentFormationLayout({ ...layout, placements: snapshot, name }));
      return;
    }

    if (currentLayout) {
      const cellSet = new Set(puzzle.cells.map((cell) => `${cell.x},${cell.y}`));
      const lockedSet = new Set(
        state.placements
          .filter((placement) => placement.locked)
          .map((placement) => `${placement.x},${placement.y}`),
      );
      for (const placement of currentLayout.placements) {
        const key = `${placement.x},${placement.y}`;
        if (!cellSet.has(key) || lockedSet.has(key)) continue;
        dispatch(
          placeFormationNode({
            nodeId: placement.nodeId,
            x: placement.x,
            y: placement.y,
            rotation: placement.rotation,
          }),
        );
      }
      return;
    }

    dispatch(
      addNewFormationLayout({
        id: uuid(),
        name: generateFormationLayoutName([]),
        autoName: true,
        placements: [],
        flagPrefix: puzzle.flagPrefix,
      }),
    );
  }, [puzzle, readyLayoutPrefix, state.placements, currentLayout, dispatch]);

  // Auto-save: after a real edit, mirror the live board into the ACTIVE layout, like
  // the pillar grid. Gated on boardDirty so it never fires during a programmatic
  // board change.
  useEffect(() => {
    if (!puzzle || !currentLayout || !boardDirty.current) return;
    boardDirty.current = false;
    const snapshot = snapshotFormationPlacements(state.placements);
    if (formationPlacementsEqual(currentLayout.placements, snapshot)) return;
    const name = currentLayout.autoName
      ? generateFormationLayoutName(
          snapshot.map((p) => {
            const node = getFormationNode(p.nodeId);
            return node ? t(node.displayName) : p.nodeId;
          }),
        )
      : currentLayout.name;
    dispatch(
      updateCurrentFormationLayout({
        ...currentLayout,
        placements: snapshot,
        name,
      }),
    );
  }, [state.placements, currentLayout, puzzle, dispatch]);

  // If the shared WebGL renderer can't initialise on this machine (blocklisted
  // GPU, no hardware acceleration, exhausted context pool), the qi canvas draws
  // nothing. Track that so we fall back to the plain-line beams rather than
  // leaving the grid with no visible beams at all.
  const [glUnavailable, setGlUnavailable] = useState(false);

  // Full WebGL effects (animated qi beams + radiating background field) only at
  // the maximum quality AND when the shared renderer actually works. Otherwise
  // beams render as plain straight lines and the background field is dropped.
  const fullVfx = useContext(VfxContext).quality === 'high' && !glUnavailable;

  // Screen-reader mode. The keyboard/ARIA grid layer (cell labels, focus
  // handling, live region) is only wired up when it is on, so normal play
  // pays none of the per-cell description cost.
  const accessibilityMode = useContext(VfxContext).accessibilityMode;
  const controllerActive = useContext(ControllerContext).active;

  const [liftedNode, setLiftedNode] = useState<FormationNode | null>(null);
  const [showFormationHints, setShowFormationHints] = useState(true);
  const [liftedRotation, setLiftedRotation] = useState(0);
  const mirrorNodeActionRef = useRef<() => void>(() => {});
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);
  const [mouse, setMouse] = useState<{ x: number; y: number } | null>(null);
  const lastAutoRotateCellRef = useRef<string | null>(null);

  // Auto-rotate the lifted node to face incoming beams as the cursor moves
  // over a valid cell. Toggled by the toggleBeamGridAutoRotate keybinding
  // (default Shift+R) so players can disable the auto-rotation that often
  // mis-rotates nodes during placement.
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(true);

  // User-bound key for the toggleBeamGridAutoRotate action, used to label the
  // hint in the action panel so the player knows how to flip auto-rotation on
  // or off.
  const { bindings: keybindings } = useKeybindings();
  const toggleAutoRotateKey = getKeyDisplayName(keybindings.toggleBeamGridAutoRotate ?? 'Shift+r');
  const mirrorNodeKey = keybindings.mirrorFormationNode ?? 'f';
  const mirrorNodeKeyDisplay = getKeyDisplayName(mirrorNodeKey);

  // Live-region announcement, cleared after a short delay so the same message
  // can re-announce if the user repeats the same action. Owned here (not in the
  // accessible layer) because the mouse placement path also emits feedback.
  const [announcement, setAnnouncement] = useState('');
  const announce = (text: string) => {
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(text), 30);
  };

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

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number } | null>(null);

  const [showSettings, setShowSettings] = useState(false);

  const [exportLabel, setExportLabel] = useState('Export Layout');
  const [importLabel, setImportLabel] = useState('Import Layout');
  const [exportPoolLabel, setExportPoolLabel] = useState('Export Pool');

  useDiscordPresence(t('Inscribing a formation.'));

  // Wheel: zoom centered on mouse. Skip when the cursor is over a
  // scrollable side panel so its native wheel-scroll keeps working.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (inscribing || liftedNode) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-formation-scrollable="true"]')) return;
      e.preventDefault();
      const zoomSpeed = 0.2;
      const delta = e.deltaY > 0 ? -zoomSpeed : zoomSpeed;
      const newZoom = Math.max(0.5, Math.min(3, zoom + delta));
      if (newZoom === zoom) return;
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      const zoomRatio = newZoom / zoom;
      setPan({
        x: mouseX - (mouseX - pan.x) * zoomRatio,
        y: mouseY - (mouseY - pan.y) * zoomRatio,
      });
      setZoom(newZoom);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [zoom, pan, liftedNode, inscribing]);

  // Mouse move: pan while held.
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (isPanning && panStartRef.current) {
        const dx = e.clientX - panStartRef.current.x;
        const dy = e.clientY - panStartRef.current.y;
        panStartRef.current = { x: e.clientX, y: e.clientY };
        setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      }
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [isPanning]);

  // Mouse up: end pan.
  useEffect(() => {
    const onUp = () => {
      if (isPanning) {
        setIsPanning(false);
        panStartRef.current = null;
      }
    };
    window.addEventListener('mouseup', onUp);
    return () => window.removeEventListener('mouseup', onUp);
  }, [isPanning]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inscribing) return;
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true'
      ) {
        return;
      }
      if (e.key === 'Escape' && liftedNode) {
        setLiftedNode(null);
        playSfx('Cancel');
        return;
      }
      if (e.key.toLowerCase() === 'r' && liftedNode) {
        const nextRot = (liftedRotation + 1) % 4;
        setLiftedRotation(nextRot);
        playSfx('ChangeTab');
        const facing = describeOutputs(liftedNode, nextRot) || describeInputs(liftedNode, nextRot);
        announce(`Rotated to ${nextRot * 90} degrees${facing ? `, ${facing}` : ''}`);
        return;
      }
      // WASD / arrow pan.
      const panSpeed = 60;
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
      }
      if (dx !== 0 || dy !== 0) {
        setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [liftedNode, liftedRotation, playSfx, inscribing]);

  // Toggle auto-rotation of the lifted node. Bound to the
  // toggleBeamGridAutoRotate action (default Shift+R, rebindable in Controls).
  // Registered under the default key string so the keybinding provider can
  // route user-remapped keys back here.
  useKeybinding(1, {
    'Shift+r': () => {
      if (inscribing) return;
      setAutoRotateEnabled((prev) => !prev);
      playSfx('Select');
    },
  });

  useKeybinding(1, {
    f: () => {
      if (!inscribing) mirrorNodeActionRef.current();
    },
  });

  const placedById = useMemo(() => {
    const map = new Map<string, (typeof state.placements)[number]>();
    state.placements.forEach((p) => map.set(`${p.x}-${p.y}`, p));
    return map;
  }, [state.placements]);

  // Resolve the display name of whatever node sits at a grid coordinate, used
  // by the beam descriptions to name where a beam lands or originates.
  const nameAt = (cx: number, cy: number): string | null => {
    const p = placedById.get(`${cx}-${cy}`);
    if (!p) return null;
    const n = getFormationNode(p.nodeId);
    return n ? t(n.displayName) : null;
  };

  // Cell coordinates for the accessible layer (built only so the layer can be
  // mounted in screen-reader mode; the layer itself owns focus and navigation).
  const cellCoords = useMemo(
    () => (puzzle ? puzzle.cells.map((c) => ({ x: c.x, y: c.y })) : []),
    [puzzle],
  );

  // Bounding box of locked (fixed) placements, used by the tutorial highlight
  // for the formationFixedNodes step. Null when no locked placements exist.
  const lockedBounds = useMemo(() => {
    const locked = state.placements.filter((p) => p.locked);
    if (locked.length === 0) return null;
    return {
      minX: Math.min(...locked.map((p) => p.x)),
      minY: Math.min(...locked.map((p) => p.y)),
      maxX: Math.max(...locked.map((p) => p.x)),
      maxY: Math.max(...locked.map((p) => p.y)),
    };
  }, [state.placements]);

  const poolUsage = useMemo(() => {
    if (!puzzle) return new Map<string, number>();
    const map = new Map<string, number>();
    state.placements
      .filter((p) => !p.locked)
      .forEach((p) => map.set(p.nodeId, (map.get(p.nodeId) ?? 0) + 1));
    if (liftedNode) {
      map.set(liftedNode.id, (map.get(liftedNode.id) ?? 0) + 1);
    }
    return map;
  }, [puzzle, state.placements, liftedNode]);

  const simulation = useMemo(() => {
    if (!puzzle) return { beams: [], activatedNodes: [], receivedPower: {} };
    const placements: BeamGridPlacement<FormationNode>[] = state.placements
      .map((p) => {
        const node = getFormationNode(p.nodeId);
        if (!node) return undefined;
        return {
          node,
          pos: { x: p.x, y: p.y, rotation: p.rotation },
        };
      })
      .filter((p): p is BeamGridPlacement<FormationNode> => !!p);
    return simulateBeamGrid(
      puzzle.cells.map((c) => c.id),
      placements,
    );
    // formationNodes is included so HMR-edits to the node registry bust this
    // memo; the registry object reference changes on each hot reload.
  }, [puzzle, state.placements, formationNodes]);

  const activatedPower = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of simulation.activatedNodes) {
      if (a.power !== undefined) {
        map[a.position] = Math.max(map[a.position] ?? 0, a.power);
      }
    }
    return map;
  }, [simulation]);

  const activatedSet = useMemo(() => {
    const set = new Set<string>();
    simulation.activatedNodes.forEach((a) => set.add(a.position));
    return set;
  }, [simulation]);

  // Describe a cell by coordinate for the accessible layer. Cell ids are
  // "x-y", so the placement / power lookups key off the same string.
  const describeCellAt = (x: number, y: number): string => {
    const id = `${x}-${y}`;
    const placement = placedById.get(id);
    const activated = placement ? activatedSet.has(id) : false;
    const activatedPwr = placement && activated ? (activatedPower[id] ?? 0) : 0;
    const receivedPwr = placement ? (simulation.receivedPower[id] ?? 0) : 0;
    return describeCell(
      { id, x, y },
      placement,
      activated,
      activatedPwr,
      receivedPwr,
      simulation.beams,
      nameAt,
    );
  };

  // Sum of received power across all activated placements of each glyph type.
  // Snapshotted onto event flags when the puzzle completes.
  const energyByGlyph = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of state.placements) {
      const node = getFormationNode(p.nodeId);
      if (!node || getNodeRole(node) !== 'glyph') continue;
      const id = `${p.x}-${p.y}`;
      if (!activatedSet.has(id)) continue;
      map[node.gridSymbol] = (map[node.gridSymbol] ?? 0) + (activatedPower[id] ?? 0);
    }
    return map;
  }, [state.placements, activatedSet, activatedPower]);

  // Number of activated glyphs per glyph type currently on the board.
  const activatedCountByGlyph = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of state.placements) {
      const node = getFormationNode(p.nodeId);
      if (!node || getNodeRole(node) !== 'glyph') continue;
      if (!activatedSet.has(`${p.x}-${p.y}`)) continue;
      map.set(node.gridSymbol, (map.get(node.gridSymbol) ?? 0) + 1);
    }
    return map;
  }, [state.placements, activatedSet]);

  // Same data as activatedCountByGlyph, snapshotted onto event flags when the
  // puzzle completes (alongside energyByGlyph).
  const countByGlyph = useMemo(
    () => Object.fromEntries(activatedCountByGlyph) as Record<string, number>,
    [activatedCountByGlyph],
  );

  // Goal-strip entries: one medallion per win condition, showing aggregated
  // activatedCount/minActivated.
  const winEntries: WinConditionEntry[] = useMemo(() => {
    if (!puzzle) return [];
    return puzzle.winCondition
      .map((wc) => {
        const glyph = formationNodesByGridSymbol[wc.glyph];
        if (!glyph) return undefined;
        const activatedCount = activatedCountByGlyph.get(wc.glyph) ?? 0;
        return {
          glyph,
          minActivated: wc.minActivated,
          activatedCount,
          met: activatedCount >= wc.minActivated,
        };
      })
      .filter((e): e is WinConditionEntry => !!e);
  }, [puzzle, activatedCountByGlyph]);

  // Rim entries: one per glyph PLACEMENT (not per requirement) so each rim
  // slot maps 1:1 to a specific glyph on the board. Slot N lights when the
  // Nth placement of that glyph activates, regardless of activation order.
  // Placements are listed in stable grid-reading order (top-to-bottom,
  // left-to-right) per winCondition, then concatenated across conditions.
  const rimEntries: WinConditionEntry[] = useMemo(() => {
    if (!puzzle) return [];
    const entries: WinConditionEntry[] = [];
    for (const wc of puzzle.winCondition) {
      const glyph = formationNodesByGridSymbol[wc.glyph];
      if (!glyph) continue;
      const placementsOfType = state.placements
        .filter((p) => formationNodes[p.nodeId]?.gridSymbol === wc.glyph)
        .sort((a, b) => a.y - b.y || a.x - b.x);
      for (const p of placementsOfType) {
        const met = activatedSet.has(`${p.x}-${p.y}`);
        entries.push({
          glyph,
          minActivated: 1,
          activatedCount: met ? 1 : 0,
          met,
        });
      }
    }
    return entries;
  }, [puzzle, state.placements, activatedSet]);

  // Active counter sums required activations across win conditions, capped
  // at each condition's minActivated.
  const targetsMet = useMemo(() => {
    if (!puzzle) return 0;
    let sum = 0;
    for (const wc of puzzle.winCondition) {
      const c = activatedCountByGlyph.get(wc.glyph) ?? 0;
      sum += Math.min(c, wc.minActivated);
    }
    return sum;
  }, [puzzle, activatedCountByGlyph]);
  const targetsTotal = puzzle ? puzzle.winCondition.reduce((s, wc) => s + wc.minActivated, 0) : 0;
  const solved = targetsTotal > 0 && targetsMet === targetsTotal;

  if (!puzzle) return null;

  const minX = Math.min(...puzzle.cells.map((c) => c.x));
  const minY = Math.min(...puzzle.cells.map((c) => c.y));
  const maxX = Math.max(...puzzle.cells.map((c) => c.x));
  const maxY = Math.max(...puzzle.cells.map((c) => c.y));
  const gridW = maxX - minX + 1;
  const gridH = maxY - minY + 1;
  const w = typeof window !== 'undefined' ? window.innerWidth : 1920;
  const h = typeof window !== 'undefined' ? window.innerHeight : 1080;
  const totalW = gridW * STRIDE - TILE_GAP;
  const totalH = gridH * STRIDE - TILE_GAP;
  const xStart = (w - totalW) / 2;
  const yStart = (h - totalH) / 2;

  const cellLeft = (x: number) => (x - minX) * STRIDE + xStart;
  const cellTop = (y: number) => (y - minY) * STRIDE + yStart;

  // Requirements bar sits just above the grid, centred horizontally on the
  // grid's bounding box. Geometry is computed up here so the fit-to-view
  // calculation can include it.
  const hasRequirements = winEntries.length > 0;
  const reqInnerWidth = winEntries.length * REQ_TILE + Math.max(0, winEntries.length - 1) * REQ_GAP;
  const reqBarWidth = hasRequirements ? reqInnerWidth + REQ_PADDING * 2 : 0;
  const reqBarHeight = hasRequirements ? REQ_TILE + REQ_PADDING * 2 : 0;
  const reqBarLeft = xStart + (totalW - reqBarWidth) / 2;
  const reqBarTop = yStart - reqBarHeight - REQ_BAR_GAP_TO_GRID;

  // Fit-to-view bounds: grid + requirements bar. The outer mandala panel is
  // intentionally excluded so the puzzle itself dominates the viewport.
  const fitLeft = Math.min(xStart, reqBarLeft);
  const fitTop = hasRequirements ? reqBarTop : yStart;
  const fitRight = Math.max(xStart + totalW, reqBarLeft + reqBarWidth);
  const fitBottom = yStart + totalH;
  const fitWidth = fitRight - fitLeft;
  const fitHeight = fitBottom - fitTop;

  const fitToView = () => {
    const margin = 80;
    const availW = w - margin * 2;
    const availH = h - margin * 2;
    const newZoom = Math.max(0.5, Math.min(3, Math.min(availW / fitWidth, availH / fitHeight)));
    const centerX = fitLeft + fitWidth / 2;
    const centerY = fitTop + fitHeight / 2;
    setZoom(newZoom);
    setPan({
      x: w / 2 - centerX * newZoom,
      y: h / 2 - centerY * newZoom,
    });
  };

  // Mandala wraps around the grid. Inner basin hugs the grid bounding box;
  // outer ring is set proportionally so the rim sits a consistent distance
  // outside the basin regardless of grid size, instead of always blowing up
  // to fill the viewport.
  const gridDiagonal = Math.sqrt(totalW * totalW + totalH * totalH);
  const mandalaInner = gridDiagonal / 2 + 60;
  const mandalaOuter = mandalaInner * 1.75;

  // Rim beam segments: for each met win-condition, the qi flows from its rim
  // slot inward toward the basin. Geometry mirrors FormationMandala's slot
  // positioning. Rendered through a dedicated FormationQiCanvas so they look
  // identical to the in-grid beams.
  // Fill slots clockwise starting at the top: top, top-right, right,
  // bottom-right, bottom, bottom-left, left, top-left.
  const GOAL_SLOT_ORDER = [0, 1, 2, 3, 4, 5, 6, 7];
  const ringSpacing = (mandalaOuter - mandalaInner) / 4;
  const rimOuterR = mandalaOuter - ringSpacing * 1.65;
  const rimInnerR = mandalaInner + 10;
  const rimCx = w / 2;
  const rimCy = h / 2;
  const rimSegments: QiSegment[] = [];
  rimEntries.slice(0, GOAL_SLOT_ORDER.length).forEach((entry, idx) => {
    if (!entry.met) return;
    const slotIdx = GOAL_SLOT_ORDER[idx];
    const a = (slotIdx * Math.PI) / 4 - Math.PI / 2;
    rimSegments.push({
      x1: rimCx + rimOuterR * Math.cos(a),
      y1: rimCy + rimOuterR * Math.sin(a),
      x2: rimCx + rimInnerR * Math.cos(a),
      y2: rimCy + rimInnerR * Math.sin(a),
      power: 3,
      connected: true,
    });
  });
  const rimCanvasPad = 24;
  const rimCanvasLeft = rimCx - mandalaOuter - rimCanvasPad;
  const rimCanvasTop = rimCy - mandalaOuter - rimCanvasPad;
  const rimCanvasSize = mandalaOuter * 2 + rimCanvasPad * 2;

  const liftHeldClear = () => {
    setLiftedNode(null);
    setLiftedRotation(0);
  };

  const liftNode = (node: FormationNode, rotation: number) => {
    setLiftedNode(node);
    setLiftedRotation(rotation);
  };

  // Flags a genuine player edit so the auto-save mirrors it into the active layout.
  // The active layout always exists (created on load / new-layout / swap), so no
  // creation happens here. Programmatic board changes never call this.
  const markUserEdit = () => {
    boardDirty.current = true;
  };

  const handleCellClick = (x: number, y: number, ctrlPressed: boolean) => {
    const id = `${x}-${y}`;
    const existing = placedById.get(id);
    const total = liftedNode
      ? (puzzle.pool.nodes.find((p) => p.nodeId === liftedNode.id)?.count ??
        puzzle.pool.glyphs.find((p) => p.nodeId === liftedNode.id)?.count ??
        0)
      : 0;
    const used = liftedNode ? (poolUsage.get(liftedNode.id) ?? 0) : 0;

    if (liftedNode) {
      if (existing) {
        if (existing.locked) {
          playSfx('Cancel');
          announce('That cell is locked');
          return;
        }
        const pickedUp = getFormationNode(existing.nodeId);
        const newHeldRotation = existing.rotation;
        markUserEdit();
        dispatch(removeFormationNode({ x, y }));
        dispatch(
          placeFormationNode({
            nodeId: liftedNode.id,
            x,
            y,
            rotation: liftedRotation,
          }),
        );
        if (pickedUp && pickedUp.id !== liftedNode.id) {
          liftNode(pickedUp, newHeldRotation);
          announce(`Swapped. Now holding ${t(pickedUp.displayName)}`);
        } else {
          liftHeldClear();
          announce(`Placed ${t(liftedNode.displayName)}`);
        }
        playSfx('ChangeTab', undefined, 0.5);
        return;
      }
      if (used > total) {
        playSfx('Cancel');
        announce('No more of this node in the pool');
        return;
      }
      markUserEdit();
      dispatch(
        placeFormationNode({
          nodeId: liftedNode.id,
          x,
          y,
          rotation: liftedRotation,
        }),
      );
      // Ctrl-continue: keep lifted (same rotation) if more of this node remain in the pool.
      // `used` from poolUsage already counts the lifted node, so the bank has
      // `total - used` left after this dispatch. Keep the lift while that is
      // positive (i.e. `used < total`). The previous `used + 1 < total` was
      // off-by-one and dropped the lift one placement early, forcing the last
      // node to be re-lifted manually from the bank.
      if (ctrlPressed && used < total) {
        playSfx('ChangeTab', undefined, 0.5);
        announce(`Placed ${t(liftedNode.displayName)}, still holding`);
        return;
      }
      liftHeldClear();
      playSfx('ChangeTab', undefined, 0.5);
      announce(`Placed ${t(liftedNode.displayName)}`);
      return;
    }

    if (existing && !existing.locked) {
      // Ctrl+click: instantly return the node to the pool without lifting it.
      if (ctrlPressed) {
        markUserEdit();
        dispatch(removeFormationNode({ x, y }));
        playSfx('RemoveItem');
        return;
      }
      const node = getFormationNode(existing.nodeId);
      if (!node) return;
      markUserEdit();
      dispatch(removeFormationNode({ x, y }));
      liftNode(node, existing.rotation);
      playSfx('Hover', undefined, 0.5);
      announce(`Picked up ${t(node.displayName)}`);
    }
  };

  const handleCellRightClick = (e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault();
    // Stop propagation so the outer grid container's context-menu handler
    // doesn't also rotate when right-clicking on a cell, which would double
    // the rotation.
    e.stopPropagation();
    if (liftedNode) {
      setLiftedRotation((r) => (r + 1) % 4);
      playSfx('ChangeTab');
      return;
    }
    const existing = placedById.get(`${x}-${y}`);
    if (existing && !existing.locked) {
      markUserEdit();
      dispatch(rotateFormationNode({ x, y }));
      playSfx('ChangeTab');
    }
  };

  // ─── Accessible-layer action callbacks ───
  // The keyboard layer delegates each action here so it shares the mouse
  // placement logic. R rotates the placed node under the focused cell.
  const rotatePlacedNode = (x: number, y: number) => {
    if (liftedNode) {
      setLiftedRotation((rotation) => (rotation + 1) % 4);
      playSfx('ChangeTab');
      return;
    }
    const placement = placedById.get(`${x}-${y}`);
    if (!placement || placement.locked) return;
    markUserEdit();
    dispatch(rotateFormationNode({ x, y }));
    const nextRotation = (placement.rotation + 1) % 4;
    playSfx('ChangeTab');
    const rotated = getFormationNode(placement.nodeId);
    const facing = rotated
      ? describeOutputs(rotated, nextRotation) || describeInputs(rotated, nextRotation)
      : '';
    announce(`Rotated to ${nextRotation * 90} degrees${facing ? `, ${facing}` : ''}`);
  };

  const canPlaceMirroredNode = (nodeId: string): boolean => {
    const total = puzzle?.pool.nodes.find((entry) => entry.nodeId === nodeId)?.count ?? 0;
    return total > 0 && (poolUsage.get(nodeId) ?? 0) < total;
  };

  const canMirrorNode = (node: FormationNode, rotation: number): boolean => {
    const mirrored = mirrorFormationNode(node, rotation);
    const mirroredNode = mirrored ? getFormationNode(mirrored.nodeId) : undefined;
    return Boolean(
      mirroredNode && (mirroredNode.id === node.id || canPlaceMirroredNode(mirroredNode.id)),
    );
  };

  const hoveredPlacement = !liftedNode && hoveredCell ? placedById.get(hoveredCell) : undefined;
  const currentMirrorNode = liftedNode
    ? liftedNode
    : hoveredPlacement && !hoveredPlacement.locked
      ? getFormationNode(hoveredPlacement.nodeId)
      : undefined;
  const currentMirrorRotation = liftedNode ? liftedRotation : (hoveredPlacement?.rotation ?? 0);
  const canMirrorCurrentNode = Boolean(
    currentMirrorNode && canMirrorNode(currentMirrorNode, currentMirrorRotation),
  );

  const mirrorHeldNode = (): boolean => {
    if (!liftedNode) return false;
    const mirrored = mirrorFormationNode(liftedNode, liftedRotation);
    const node = mirrored ? getFormationNode(mirrored.nodeId) : undefined;
    if (!mirrored || !node) return false;
    if (node.id !== liftedNode.id && !canPlaceMirroredNode(node.id)) {
      playSfx('Cancel');
      announce(`No more of ${t(node.displayName)} in the pool`);
      return true;
    }
    liftNode(node, mirrored.rotation);
    playSfx('ChangeTab');
    announce(`Mirrored ${t(node.displayName)}`);
    return true;
  };

  const mirrorPlacedNode = (x: number, y: number): boolean => {
    const placement = placedById.get(`${x}-${y}`);
    if (!placement || placement.locked) return false;
    const node = getFormationNode(placement.nodeId);
    const mirrored = node ? mirrorFormationNode(node, placement.rotation) : undefined;
    const mirroredNode = mirrored ? getFormationNode(mirrored.nodeId) : undefined;
    if (!mirrored || !mirroredNode) return false;
    if (mirroredNode.id !== placement.nodeId && !canPlaceMirroredNode(mirroredNode.id)) {
      playSfx('Cancel');
      announce(`No more of ${t(mirroredNode.displayName)} in the pool`);
      return true;
    }
    markUserEdit();
    dispatch(
      placeFormationNode({
        nodeId: mirroredNode.id,
        x,
        y,
        rotation: mirrored.rotation,
      }),
    );
    playSfx('ChangeTab');
    announce(`Mirrored ${t(mirroredNode.displayName)}`);
    return true;
  };

  const mirrorNodeAtCell = (x: number, y: number) => {
    if (liftedNode) {
      mirrorHeldNode();
    } else {
      mirrorPlacedNode(x, y);
    }
  };

  mirrorNodeActionRef.current = () => {
    if (liftedNode) {
      mirrorHeldNode();
    } else if (hoveredCell) {
      const [x, y] = hoveredCell.split('-').map(Number);
      if (Number.isFinite(x) && Number.isFinite(y)) mirrorPlacedNode(x, y);
    }
  };

  const cancelHeldNode = () => {
    if (!liftedNode) return;
    setLiftedNode(null);
    playSfx('Cancel');
    announce('Cancelled held node');
  };

  // Persistent live-region status: held node, its facing, and the progress
  // counter.
  const heldFacing = liftedNode
    ? [describeOutputs(liftedNode, liftedRotation), describeInputs(liftedNode, liftedRotation)]
        .filter(Boolean)
        .map((s) => `, ${s}`)
        .join('')
    : '';
  const liveStatus = liftedNode
    ? `Holding ${t(liftedNode.displayName)}, rotation ${liftedRotation * 90} degrees${heldFacing}. Active ${targetsMet} of ${targetsTotal}.`
    : `Active ${targetsMet} of ${targetsTotal}.`;

  const onReset = () => {
    // Clearing the board is not an edit of the saved layout; leave the flag false so
    // the auto-save doesn't blank the active layout.
    boardDirty.current = false;
    state.placements
      .filter((p) => !p.locked)
      .forEach((p) => dispatch(removeFormationNode({ x: p.x, y: p.y })));
    liftHeldClear();
    playSfx('Cancel');
  };

  // New-layout button: clear the board back to the locked base and open a brand new
  // empty layout as the active one, just like loading the puzzle. The auto-save fills
  // it on the first edit; if left empty it is pruned on the next swap.
  const onNewLayout = () => {
    boardDirty.current = false;
    state.placements
      .filter((p) => !p.locked)
      .forEach((p) => dispatch(removeFormationNode({ x: p.x, y: p.y })));
    liftHeldClear();
    dispatch(
      addNewFormationLayout({
        id: uuid(),
        name: generateFormationLayoutName([]),
        autoName: true,
        placements: [],
        flagPrefix: puzzle.flagPrefix,
      }),
    );
    playSfx('ChangeTab');
  };

  // Load a saved layout back onto the grid: make it the active layout, clear the
  // player's placements, then stamp the layout's nodes onto matching, unlocked
  // cells (skipping anything that would land off-grid or on a locked node).
  const applyLayout = (layout: SavedFormationLayout) => {
    boardDirty.current = false;
    dispatch(changeFormationLayout({ flagPrefix: puzzle.flagPrefix, id: layout.id }));
    const cellSet = new Set(puzzle.cells.map((c) => `${c.x},${c.y}`));
    const lockedSet = new Set(state.placements.filter((p) => p.locked).map((p) => `${p.x},${p.y}`));
    state.placements
      .filter((p) => !p.locked)
      .forEach((p) => dispatch(removeFormationNode({ x: p.x, y: p.y })));
    liftHeldClear();
    for (const p of layout.placements) {
      const key = `${p.x},${p.y}`;
      if (!cellSet.has(key) || lockedSet.has(key)) continue;
      dispatch(
        placeFormationNode({
          nodeId: p.nodeId,
          x: p.x,
          y: p.y,
          rotation: p.rotation,
        }),
      );
    }
    playSfx('Confirm');
  };

  const onContinue = () => {
    if (!solved || inscribing) return;
    playSfx('Confirm');
    const finish = () => dispatch(completeFormationPuzzle('success', energyByGlyph, countByGlyph));
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    setInscribingPuzzle(puzzle);
    inscriptionTimer.current = window.setTimeout(() => {
      setInscribingPuzzle(undefined);
      finish();
    }, INSCRIPTION_MS);
  };

  const onGiveUp = () => {
    dispatch(completeFormationPuzzle('failure', energyByGlyph, countByGlyph));
    playSfx('Cancel');
  };

  // Dev-only: serialise the current placements back to the ASCII layout
  // string consumed by parseLayout in handleFormationPuzzle. Crops to the
  // bounding box of the placed nodes so the result is always a tight
  // rectangle, with '.' for empty cells inside and '<symbol>[:<arrow>]' for
  // placements. Rotation arrows: ^ > v <.
  const exportLayout = () => {
    const ROTATION_TO_ARROW = ['^', '>', 'v', '<'];
    if (state.placements.length === 0) {
      void navigator.clipboard.writeText('');
      setExportLabel('Empty');
      window.setTimeout(() => setExportLabel('Export Layout'), 1500);
      playSfx('Cancel');
      return;
    }

    const placementMap = new Map<string, (typeof state.placements)[number]>();
    state.placements.forEach((p) => placementMap.set(`${p.x},${p.y}`, p));

    const xs = state.placements.map((p) => p.x);
    const ys = state.placements.map((p) => p.y);
    const boxMinX = Math.min(...xs);
    const boxMaxX = Math.max(...xs);
    const boxMinY = Math.min(...ys);
    const boxMaxY = Math.max(...ys);

    const tokenGrid: string[][] = [];
    for (let y = boxMinY; y <= boxMaxY; y++) {
      const row: string[] = [];
      for (let x = boxMinX; x <= boxMaxX; x++) {
        const p = placementMap.get(`${x},${y}`);
        if (!p) {
          row.push('.');
          continue;
        }
        const node = getFormationNode(p.nodeId);
        if (!node) {
          row.push('.');
          continue;
        }
        const rotation = ((p.rotation % 4) + 4) % 4;
        row.push(
          rotation === 0 ? node.gridSymbol : `${node.gridSymbol}:${ROTATION_TO_ARROW[rotation]}`,
        );
      }
      tokenGrid.push(row);
    }

    const colWidths: number[] = [];
    const cols = tokenGrid[0]?.length ?? 0;
    for (let c = 0; c < cols; c++) {
      let w = 1;
      for (const row of tokenGrid) {
        w = Math.max(w, row[c]?.length ?? 1);
      }
      colWidths.push(w);
    }

    const indent = '  ';
    const body = tokenGrid
      .map(
        (row) =>
          indent +
          row
            .map((t, i) => t.padEnd(colWidths[i]))
            .join(' ')
            .trimEnd(),
      )
      .join('\n');
    const layout = `\n${body}\n${indent}`;
    void navigator.clipboard.writeText(layout);
    console.log(layout);
    setExportLabel('Copied!');
    window.setTimeout(() => setExportLabel('Export Layout'), 1500);
    playSfx('Confirm');
  };

  // Dev-only: emit a pasteable `pool.nodes` entry list from the current
  // channeling shard placements on the grid. Excludes blockers, absorbers
  // (role 'glyph'), and sources, and skips locked placements. The output is
  // a series of `{ nodeId: 'X', count: N },` lines ready to drop into a
  // formationPuzzle's `pool.nodes` array.
  const exportPool = () => {
    const counts = new Map<string, number>();
    for (const p of state.placements) {
      if (p.locked) continue;
      const node = getFormationNode(p.nodeId);
      if (!node) continue;
      if (getNodeRole(node) !== 'node') continue;
      counts.set(p.nodeId, (counts.get(p.nodeId) ?? 0) + 1);
    }
    if (counts.size === 0) {
      void navigator.clipboard.writeText('');
      setExportPoolLabel('Empty');
      window.setTimeout(() => setExportPoolLabel('Export Pool'), 1500);
      playSfx('Cancel');
      return;
    }
    const body = Array.from(counts.entries())
      .map(([nodeId, count]) => `{ nodeId: '${nodeId}', count: ${count} },`)
      .join('\n');
    void navigator.clipboard.writeText(body);
    console.log(body);
    setExportPoolLabel('Copied!');
    window.setTimeout(() => setExportPoolLabel('Export Pool'), 1500);
    playSfx('Confirm');
  };

  // Dev-only: read a layout string from the clipboard, parse it with the
  // shared parseFormationLayout util, and stamp the parsed placements onto
  // the current puzzle. Clears existing player placements first; locked
  // pre-placed nodes and out-of-grid positions are skipped. Anchored at the
  // current puzzle's (minX, minY) so a layout cropped to its placement bbox
  // lands at the top-left of the active grid.
  const importLayout = async () => {
    const flash = (label: string) => {
      setImportLabel(label);
      window.setTimeout(() => setImportLabel('Import Layout'), 1500);
    };
    let text: string;
    try {
      text = await navigator.clipboard.readText();
    } catch (err) {
      console.error('importLayout: clipboard read failed', err);
      flash('Clipboard?');
      playSfx('Cancel');
      return;
    }
    if (!text.trim()) {
      flash('Empty');
      playSfx('Cancel');
      return;
    }
    let parsed: ReturnType<typeof parseFormationLayout>;
    try {
      parsed = parseFormationLayout(text);
    } catch (err) {
      console.error('importLayout: parse failed', err);
      flash('Invalid');
      playSfx('Cancel');
      return;
    }

    const cellSet = new Set(puzzle.cells.map((c) => `${c.x},${c.y}`));
    const lockedSet = new Set(state.placements.filter((p) => p.locked).map((p) => `${p.x},${p.y}`));

    state.placements
      .filter((p) => !p.locked)
      .forEach((p) => dispatch(removeFormationNode({ x: p.x, y: p.y })));
    liftHeldClear();

    let placed = 0;
    let skipped = 0;
    for (const p of parsed.prePlaced) {
      const tx = p.x + minX;
      const ty = p.y + minY;
      const key = `${tx},${ty}`;
      if (!cellSet.has(key) || lockedSet.has(key)) {
        skipped++;
        continue;
      }
      dispatch(
        placeFormationNode({
          nodeId: p.nodeId,
          x: tx,
          y: ty,
          rotation: p.rotation,
        }),
      );
      placed++;
    }
    if (skipped > 0) {
      console.warn(`importLayout: ${skipped} placement(s) skipped (out of grid or locked)`);
    }
    flash(`Placed ${placed}`);
    playSfx('Confirm');
  };

  const buildPool = (entries: { nodeId: string; count: number }[]) =>
    entries
      .map((p) => {
        const node = getFormationNode(p.nodeId);
        if (!node) return undefined;
        const used = poolUsage.get(p.nodeId) ?? 0;
        return { node, total: p.count, remaining: p.count - used };
      })
      .filter((p): p is { node: FormationNode; total: number; remaining: number } => !!p);

  const allPlaceables = buildPool(puzzle.pool.nodes);
  // Sort each visible bank so related nodes (e.g. Eastward Bend next to
  // Westward Bend, basic shards before advanced ones) cluster together
  // instead of appearing in whatever order the puzzle author listed them.
  const comparePool = (a: { node: FormationNode }, b: { node: FormationNode }) =>
    compareFormationNodes(a.node, b.node);
  const sourcePool = allPlaceables
    .filter((p) => getNodeRole(p.node) === 'source')
    .sort(comparePool);
  const nodePool = allPlaceables.filter((p) => getNodeRole(p.node) !== 'source').sort(comparePool);
  const nodeRows = arrangeFormationNodeRows(nodePool);
  const glyphPool = buildPool(puzzle.pool.glyphs).sort(comparePool);

  // Beam segments in container coordinate space, shared by the WebGL canvas and
  // the straight-line fallback. Disconnected beams are clamped to one tile so
  // they read as a small flare instead of a half-screen stripe.
  const beamSegments = simulation.beams.map<QiSegment>((b) => {
    let endX = b.end.x;
    let endY = b.end.y;
    if (!b.isConnected) {
      const dx = b.end.x - b.start.x;
      const dy = b.end.y - b.start.y;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        endX = b.start.x + Math.sign(dx);
        endY = b.start.y + Math.sign(dy);
      }
    }
    return {
      x1: cellLeft(b.start.x) + TILE_SIZE / 2,
      y1: cellTop(b.start.y) + TILE_SIZE / 2,
      x2: cellLeft(endX) + TILE_SIZE / 2,
      y2: cellTop(endY) + TILE_SIZE / 2,
      power: b.power,
      connected: b.isConnected,
    };
  });

  const layoutFlow = () =>
    formationFlow({
      puzzle,
      placements: state.placements,
      getNode: getFormationNode,
      busy: !!liftedNode || readyLayoutPrefix !== puzzle.flagPrefix,
      commit: (placements) => {
        markUserEdit();
        state.placements
          .filter((placement) => !placement.locked)
          .forEach((placement) =>
            dispatch(removeFormationNode({ x: placement.x, y: placement.y })),
          );
        placements.forEach((placement) => dispatch(placeFormationNode(placement)));
        liftHeldClear();
        playSfx('Confirm');
      },
    });

  return (
    <Box
      inert={inscribing}
      role={accessibilityMode ? 'application' : undefined}
      aria-label={accessibilityMode ? t('Formation puzzle') : undefined}
      sx={{
        width: '100%',
        height: '100%',
        position: 'relative',
      }}
      onMouseMove={(e) => setMouse({ x: e.clientX, y: e.clientY })}
      onMouseDown={(e) => {
        // Left drag, middle drag, or shift+left drag pans the view. The
        // cell's own click handler still fires on a quick click without
        // movement, so place/pickup keeps working; dragging suppresses
        // the click via the browser's "different mouseup target" rule.
        // UI panels (pool, control panel, dev buttons) already
        // stopPropagation on mousedown, so this only fires for the grid
        // backdrop and its cells.
        if (!liftedNode && (e.button === 0 || e.button === 1)) {
          setIsPanning(true);
          panStartRef.current = { x: e.clientX, y: e.clientY };
          e.preventDefault();
        }
      }}
      onClick={(e) => {
        if (liftedNode && e.target === e.currentTarget) {
          liftHeldClear();
          playSfx('Cancel');
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        // Right-click on the grid backdrop (not on a cell) was previously
        // ignored. Cell clicks are handled by handleCellRightClick, which
        // calls stopPropagation, so we only reach here when the cursor is
        // over the backdrop or non-cell children. Mirror the cell branch:
        // rotate a held shard so the player can rotate from anywhere on the
        // grid, not only while hovering a slot.
        if (liftedNode) {
          setLiftedRotation((r) => (r + 1) % 4);
          playSfx('ChangeTab');
        }
      }}
      style={{
        cursor: isPanning ? 'grabbing' : undefined,
      }}
    >
      {!inscribing && <GameFlowBinding flow={layoutFlow} />}
      {/* Radiating qi field background. Centre tracks the formation through
          pan/zoom so the rays always emanate from the puzzle's actual
          on-screen position rather than the geometric screen centre. Dropped
          below maximum VFX quality. */}
      {fullVfx && (
        <FormationQiField
          centreX={(w / 2) * zoom + pan.x}
          centreY={(h / 2) * zoom + pan.y}
          scale={zoom}
          discRadius={(mandalaOuter + 8) * zoom}
        />
      )}

      {/* Pan/zoom transform stays on inline `style` (not `sx`): it changes on
          every pointer move while panning, and an `sx` transform would mint a
          new, never-evicted emotion class per frame. */}
      <Box
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
        sx={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '0 0',
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        <Box
          sx={{ width: '100%', height: '100%', pointerEvents: 'auto', position: 'relative' }}
          onClick={(e) => {
            // Click landed on the panning container directly (not on a cell or
            // any other interactive child). If we're holding a node, return it
            // to the pool.
            if (liftedNode && e.target === e.currentTarget) {
              liftHeldClear();
              playSfx('Cancel');
            }
          }}
        >
          <FormationStoneDisc cx={w / 2} cy={h / 2} radius={mandalaOuter + 8} />
          {inscribing && (
            <FormationInscription
              rim={rimSegments}
              glyphs={state.placements.flatMap((p) => {
                const node = getFormationNode(p.nodeId);
                if (!node || getNodeRole(node) !== 'glyph' || !activatedSet.has(`${p.x}-${p.y}`))
                  return [];
                return [
                  {
                    x: cellLeft(p.x) + TILE_SIZE / 2,
                    y: cellTop(p.y) + TILE_SIZE / 2,
                    size: TILE_SIZE * (p.locked ? 0.82 : 0.88),
                    rotation: p.rotation,
                    symbol: node.renderer,
                  },
                ];
              })}
              segments={beamSegments}
              duration={INSCRIPTION_MS}
            />
          )}
          <FormationMandala
            cx={w / 2}
            cy={h / 2}
            outerRadius={mandalaOuter}
            innerRadius={mandalaInner}
            entries={rimEntries}
          />

          {rimSegments.length > 0 &&
            (fullVfx ? (
              <FormationQiCanvas
                left={rimCanvasLeft}
                top={rimCanvasTop}
                width={rimCanvasSize}
                height={rimCanvasSize}
                segments={rimSegments}
                onUnavailable={() => setGlUnavailable(true)}
              />
            ) : (
              <FormationBeamLines segments={rimSegments} />
            ))}

          {hasRequirements && (
            <TutorialWrapper elementId={formationRequirements}>
              <Box
                style={{
                  gap: `${REQ_GAP}px`,
                  border: `1.5px solid ${FORMATION_GOLD_DEEP}`,
                  paddingLeft: `${REQ_PADDING}px`,
                  paddingRight: `${REQ_PADDING}px`,
                  left: reqBarLeft,
                  top: reqBarTop,
                  width: inlineDimension(reqBarWidth),
                  height: inlineDimension(reqBarHeight),
                }}
                sx={{
                  position: 'absolute',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#0a0705',
                  borderRadius: 2,
                  boxShadow: `inset 0 0 18px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.6)`,
                  pointerEvents: 'none',
                  zIndex: 5,
                }}
              >
                {winEntries.map((e, i) => (
                  <RequirementMedallion key={i} entry={e} size={REQ_TILE} />
                ))}
              </Box>
            </TutorialWrapper>
          )}

          <FormationCarvedGrooves
            cells={puzzle.cells}
            minX={minX}
            minY={minY}
            xStart={xStart}
            yStart={yStart}
            stride={STRIDE}
            tileSize={TILE_SIZE}
          />

          {/* Tutorial proxy: defines the bounds of the grid area for the
              formation tutorial highlight. Renders nothing visible. */}
          <TutorialWrapper elementId={formationGrid}>
            <Box
              style={{
                left: xStart,
                top: yStart,
                width: inlineDimension(totalW),
                height: inlineDimension(totalH),
              }}
              sx={{
                position: 'absolute',
                pointerEvents: 'none',
              }}
            />
          </TutorialWrapper>

          {/* Tutorial proxy: highlights the bounding box of any locked
              (fixed) placements. Only rendered when at least one exists. */}
          {lockedBounds && (
            <TutorialWrapper elementId={formationFixedNodes}>
              <Box
                style={{
                  left: cellLeft(lockedBounds.minX),
                  top: cellTop(lockedBounds.minY),
                  width: inlineDimension(
                    (lockedBounds.maxX - lockedBounds.minX) * STRIDE + TILE_SIZE,
                  ),
                  height: inlineDimension(
                    (lockedBounds.maxY - lockedBounds.minY) * STRIDE + TILE_SIZE,
                  ),
                }}
                sx={{
                  position: 'absolute',
                  pointerEvents: 'none',
                }}
              />
            </TutorialWrapper>
          )}

          {/* Cell sockets: circular inscribed pads carved into the diagram.
              These are the mouse hit-areas; keyboard / screen-reader access is
              provided separately by the BeamGridA11yLayer below. */}
          {puzzle.cells.map((cell) => {
            const id = cell.id;
            const placement = placedById.get(id);
            const isHovered = hoveredCell === id;
            const empty = !placement;
            return (
              <Box
                key={`tile-${id}`}
                onMouseEnter={() => {
                  setHoveredCell(id);
                  if (
                    liftedNode &&
                    liftedNode.inputs &&
                    autoRotateEnabled &&
                    lastAutoRotateCellRef.current !== id
                  ) {
                    lastAutoRotateCellRef.current = id;
                    const best = findBestRotation(
                      liftedNode,
                      liftedRotation,
                      cell.x,
                      cell.y,
                      simulation.beams,
                    );
                    if (best !== liftedRotation) {
                      setLiftedRotation(best);
                      playSfx('Hover');
                    }
                  }
                }}
                onMouseLeave={() => {
                  setHoveredCell((cur) => (cur === id ? null : cur));
                  if (lastAutoRotateCellRef.current === id) {
                    lastAutoRotateCellRef.current = null;
                  }
                }}
                onClick={(e) => handleCellClick(cell.x, cell.y, e.ctrlKey)}
                onContextMenu={(e) => handleCellRightClick(e, cell.x, cell.y)}
                style={cssVariableStyle({
                  '--afnm-formationgrid-21-0':
                    !liftedNode && placement && !placement.locked && isHovered && isCtrlHeld
                      ? 'block'
                      : 'none',
                  cursor: liftedNode
                    ? placement?.locked
                      ? 'not-allowed'
                      : 'pointer'
                    : placement && !placement.locked
                      ? 'pointer'
                      : 'default',
                  left: cellLeft(cell.x),
                  top: cellTop(cell.y),
                })}
                sx={{
                  position: 'absolute',
                  width: TILE_SIZE,
                  height: TILE_SIZE,

                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    background: 'rgba(255, 100, 100, 0.35)',
                    pointerEvents: 'none',
                    zIndex: 20,
                    display: 'var(--afnm-formationgrid-21-0)',
                  },
                }}
              >
                {empty && <EmptyCellSocket isHovered={isHovered} tileSize={TILE_SIZE} />}
              </Box>
            );
          })}

          {(accessibilityMode || controllerActive) && cellCoords.length > 0 && (
            <BeamGridA11yLayer
              gridLabel={t('Formation grid')}
              rowCount={gridH}
              colCount={gridW}
              cells={cellCoords}
              cellLeft={cellLeft}
              cellTop={cellTop}
              tileSize={TILE_SIZE}
              describeCell={describeCellAt}
              liveStatus={liveStatus}
              announcement={announcement}
              announce={announce}
              onActivate={handleCellClick}
              onRotate={rotatePlacedNode}
              onMirror={mirrorNodeAtCell}
              mirrorKey={mirrorNodeKey}
              onCancel={cancelHeldNode}
              canCancel={Boolean(liftedNode)}
              canRepeat={Boolean(liftedNode)}
              canRotate={(x, y) =>
                Boolean(
                  liftedNode ||
                  (placedById.has(`${x}-${y}`) && !placedById.get(`${x}-${y}`)?.locked),
                )
              }
              onFocusCell={(x, y, element) => {
                setHoveredCell(`${x}-${y}`);
                const shift = controllerPanOffset(element);
                if (shift.x || shift.y)
                  setPan((previous) => ({ x: previous.x + shift.x, y: previous.y + shift.y }));
                const bounds = element.getBoundingClientRect();
                setMouse({
                  x: bounds.x + bounds.width / 2 + shift.x,
                  y: bounds.y + bounds.height / 2 + shift.y,
                });
              }}
            />
          )}

          {/* WebGL qi flow. Sized to the grid bounding box (plus one tile of
          padding so off-grid beams have buffer to render into) instead of
          the viewport, so beams clip cleanly against the grid edge and we
          don't waste GPU on out-of-grid pixels. */}
          {fullVfx ? (
            <FormationQiCanvas
              left={xStart - STRIDE}
              top={yStart - STRIDE}
              width={totalW + STRIDE * 2}
              height={totalH + STRIDE * 2}
              segments={beamSegments}
              onUnavailable={() => setGlUnavailable(true)}
            />
          ) : (
            <FormationBeamLines segments={beamSegments} />
          )}

          {/* SVG underlay: endpoint sparks and the floating power label */}
          {simulation.beams.map((beam, idx) => (
            <FormationBrushStroke
              key={`beam-${idx}`}
              x1={cellLeft(beam.start.x) + TILE_SIZE / 2}
              y1={cellTop(beam.start.y) + TILE_SIZE / 2}
              x2={cellLeft(beam.end.x) + TILE_SIZE / 2}
              y2={cellTop(beam.end.y) + TILE_SIZE / 2}
              power={beam.power}
              isConnected={beam.isConnected}
              cellStride={TILE_SIZE}
            />
          ))}

          {/* Placed nodes */}
          {state.placements.map((p) => {
            const id = `${p.x}-${p.y}`;
            const node = getFormationNode(p.nodeId);
            if (!node) return null;
            const activated = activatedSet.has(id);
            const isHovered = hoveredCell === id;
            // Activated nodes report their final qi; placed-but-unlit nodes fall
            // back to the partial qi that has reached them so the incremental
            // number is still visible before the glyph fully lights.
            const power = activated
              ? (activatedPower[id] ?? 0)
              : (simulation.receivedPower[id] ?? 0);
            return (
              <Box
                key={`node-${id}`}
                style={{
                  filter: isHovered ? 'brightness(1.25)' : undefined,
                  left: cellLeft(p.x),
                  top: cellTop(p.y),
                }}
                sx={{
                  position: 'absolute',
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                <FormationNodeComponent
                  node={node}
                  size={TILE_SIZE}
                  rotation={p.rotation}
                  renderArrows={isHovered}
                  activated={activated}
                  lifted={false}
                  hovered={isHovered}
                  locked={p.locked}
                  power={power}
                />
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Lifted ghost */}
      {liftedNode && mouse && (
        <Box
          style={{
            left: mouse.x - TILE_SIZE / 2,
            top: mouse.y - TILE_SIZE / 2,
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
          <FormationNodeComponent
            node={liftedNode}
            size={TILE_SIZE}
            rotation={liftedRotation}
            renderArrows
            activated={false}
            lifted
          />
        </Box>
      )}

      <FormationPool
        sources={sourcePool}
        nodes={nodePool}
        nodeRows={nodeRows}
        glyphs={glyphPool}
        selectedNodeId={liftedNode?.id}
        onSelectNode={(node) => {
          if (liftedNode?.id === node.id) {
            liftHeldClear();
          } else {
            liftNode(node, 0);
          }
          playSfx('Hover', undefined, 0.5);
        }}
      />

      <FormationControlPanel
        solved={solved}
        targetsMet={targetsMet}
        targetsTotal={targetsTotal}
        onReset={onReset}
        onContinue={onContinue}
        onGiveUp={onGiveUp}
        layoutSlot={
          <FormationLayoutManager
            flagPrefix={puzzle.flagPrefix}
            currentLayout={currentLayout}
            savedLayouts={savedLayouts}
            placements={snapshotFormationPlacements(state.placements)}
            onNewLayout={onNewLayout}
            onSwitchLayout={applyLayout}
          />
        }
      />

      <FormationActionHints
        visible={showFormationHints}
        autoRotateEnabled={autoRotateEnabled}
        toggleAutoRotateKey={toggleAutoRotateKey}
        mirrorKey={mirrorNodeKeyDisplay}
        canMirrorCurrentNode={canMirrorCurrentNode}
      />

      {/* Keep the help control beside Settings so players can reclaim board space. */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 20,
          left: 72,
          zIndex: 100,
          pointerEvents: 'auto',
        }}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={(e) => e.stopPropagation()}
      >
        <GameIconButton
          tooltip={t('Controls')}
          aria-label={t('Controls')}
          aria-expanded={showFormationHints}
          onClick={() => setShowFormationHints((visible) => !visible)}
        >
          {showFormationHints ? <VisibilityOff /> : <HelpOutlined />}
        </GameIconButton>
      </Box>

      {/* Settings, bottom-left. Stops mouse propagation so clicking it never
          starts a pan on the grid backdrop underneath. */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          zIndex: 100,
          pointerEvents: 'auto',
        }}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={(e) => e.stopPropagation()}
      >
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Settings')}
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

      {showSettings && (
        <GameDialog
          id="formation-puzzle-settings"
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

      {isDevBuild && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 20,
            right: 20,
            zIndex: 100,
            pointerEvents: 'auto',
            backgroundColor: 'rgba(0,0,0,0.7)',
            borderRadius: 2,
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
          style={{
            border: `2px solid ${FORMATION_GOLD_DEEP}`,
            visibility: keyState.keyDown.Alt ? 'hidden' : 'visible',
          }}
        >
          <GameButton onClick={exportLayout} sx={{ minWidth: '140px' }}>
            <Typography>{exportLabel}</Typography>
          </GameButton>
          <GameButton onClick={() => void importLayout()} sx={{ minWidth: '140px' }}>
            <Typography>{importLabel}</Typography>
          </GameButton>
          <GameButton onClick={exportPool} sx={{ minWidth: '140px' }}>
            <Typography>{exportPoolLabel}</Typography>
          </GameButton>
        </Box>
      )}

      {/* Zoom controls bar */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 2,
          backgroundColor: 'rgba(0,0,0,0.7)',
          borderRadius: 2,
          padding: '8px 16px',
          zIndex: 100,
          pointerEvents: 'auto',
        }}
        style={{
          border: `2px solid ${FORMATION_GOLD_DEEP}`,
        }}
      >
        <GameButton
          onClick={() => {
            const newZoom = Math.min(3, zoom + 0.5);
            if (newZoom === zoom) return;
            const centerX = w / 2;
            const centerY = h / 2;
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
            if (newZoom === zoom) return;
            const centerX = w / 2;
            const centerY = h / 2;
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
            fitToView();
            playSfx('Confirm');
          }}
          sx={{ minWidth: '80px' }}
        >
          <Typography>{t('Reset View')}</Typography>
        </GameButton>
      </Box>
    </Box>
  );
};
