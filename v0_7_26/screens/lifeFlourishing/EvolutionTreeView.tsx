import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useCallback, useContext, useMemo, useRef } from 'react';
import { Box } from '@mui/material';
import ReactFlow, {
  Controls,
  Edge,
  Node,
  NodeProps,
  ReactFlowProvider,
  useReactFlow,
  useStore,
  EdgeProps,
} from 'reactflow';
import 'reactflow/dist/base.css';
import '../../components/mui/graph/graph.css';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { tier1 } from '../../data/life/forms/tier1/tier1';
import { tier2 } from '../../data/life/forms/tier2/tier2';
import { lifeforms } from '../../data/life/forms/forms';
import { LifeForm } from '../../types/life';
import { LifeformNode, LifeformNodeProps } from './LifeformNode';
import { EvolutionBackgroundShader } from './EvolutionBackgroundShader';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { SoundEffectName } from '../../types';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { controllerPanOffset } from '../../components/controller/controllerDom';
import { useControllerMapZoom } from '../../components/controller/useControllerMapZoom';

/** Selection mode for species picking in the evolution tree */
export type SelectionMode = 'primary' | 'secondary' | 'view';

/**
 * Quadratic Bezier geometry for one tree edge, in ReactFlow's flow coordinate
 * space. Computed once on tree build and reused by both the SVG edge fallback
 * (locked edges) and the WebGL shader (active edges).
 */
export interface EdgeGeometry {
  startX: number;
  startY: number;
  controlX: number;
  controlY: number;
  endX: number;
  endY: number;
  /** True when the target species is unlocked. Locked-target edges render
   *  as dim greyed-out conduits in the shader. */
  targetUnlocked: boolean;
}

function nodeSizeForTier(tier: number): number {
  return tier === 1 ? 100 : tier === 2 ? 85 : 70;
}

type EdgeBezierShape = Omit<EdgeGeometry, 'targetUnlocked'>;

function computeEdgeBezier(
  sourceCenterX: number,
  sourceCenterY: number,
  sourceSize: number,
  targetCenterX: number,
  targetCenterY: number,
  targetSize: number,
): EdgeBezierShape | null {
  const dx = targetCenterX - sourceCenterX;
  const dy = targetCenterY - sourceCenterY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance === 0) return null;

  const nx = dx / distance;
  const ny = dy / distance;

  const sourceRadius = sourceSize / 2 + 5;
  const startX = sourceCenterX + nx * sourceRadius;
  const startY = sourceCenterY + ny * sourceRadius;

  const targetRadius = targetSize / 2 + 5;
  const endX = targetCenterX - nx * targetRadius;
  const endY = targetCenterY - ny * targetRadius;

  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;

  const sourceDist = Math.sqrt(sourceCenterX * sourceCenterX + sourceCenterY * sourceCenterY);
  const sourceRadialX = sourceDist > 0 ? sourceCenterX / sourceDist : 0;
  const sourceRadialY = sourceDist > 0 ? sourceCenterY / sourceDist : 1;
  const radialAlignment = nx * sourceRadialX + ny * sourceRadialY;
  const angularDeviation = 1 - Math.abs(radialAlignment);

  let controlX: number;
  let controlY: number;
  if (angularDeviation < 0.08) {
    controlX = midX;
    controlY = midY;
  } else {
    const curveFactor = angularDeviation * 0.5;
    controlX = midX * (1 - curveFactor);
    controlY = midY * (1 - curveFactor);
  }

  return { startX, startY, controlX, controlY, endX, endY };
}

// Golden colour constants. Prominent so the formation rings read as ornate
// magical circles rather than faint background decoration.
const GOLD_SECONDARY = 'rgba(220, 180, 100, 0.7)';
const GOLD_GLOW = 'rgba(255, 215, 130, 0.75)';
const GOLD_DIM = 'rgba(200, 165, 90, 0.55)';

// Helper to render an ornate ring with gems and decorative elements
function OrnateRing({
  radius,
  strokeWidth,
  notchCount,
  gemCount,
  bandWidth,
}: {
  radius: number;
  strokeWidth: number;
  notchCount: number;
  gemCount: number;
  bandWidth: number;
}) {
  const innerR = radius - bandWidth / 2;
  const outerR = radius + bandWidth / 2;

  return (
    <g>
      {/* Main ring with glow */}
      <circle
        cx="0"
        cy="0"
        r={radius}
        fill="none"
        stroke={GOLD_SECONDARY}
        strokeWidth={strokeWidth}
        filter="url(#goldGlow)"
      />

      {/* Inner decorative ring */}
      <circle
        cx="0"
        cy="0"
        r={innerR + 3}
        fill="none"
        stroke={GOLD_DIM}
        strokeWidth="1"
        opacity="0.6"
      />

      {/* Outer decorative ring */}
      <circle
        cx="0"
        cy="0"
        r={outerR - 3}
        fill="none"
        stroke={GOLD_DIM}
        strokeWidth="1"
        opacity="0.6"
      />

      {/* Decorative arc segments between notches */}
      {Array.from({ length: notchCount }).map((_, i) => {
        const startAngle = (i / notchCount) * 360 - 90;
        const endAngle = ((i + 1) / notchCount) * 360 - 90;
        const midAngle = (startAngle + endAngle) / 2;
        const startRad = (startAngle * Math.PI) / 180;
        const endRad = (endAngle * Math.PI) / 180;
        const midRad = (midAngle * Math.PI) / 180;

        // Small decorative dot at midpoint of arc
        const dotX = (radius + 8) * Math.cos(midRad);
        const dotY = (radius + 8) * Math.sin(midRad);

        return (
          <g key={`arc-${i}`}>
            {/* Inner arc line */}
            <path
              d={`M ${(innerR + 6) * Math.cos(startRad)},${(innerR + 6) * Math.sin(startRad)} A ${innerR + 6} ${innerR + 6} 0 0 1 ${(innerR + 6) * Math.cos(endRad)},${(innerR + 6) * Math.sin(endRad)}`}
              fill="none"
              stroke={GOLD_DIM}
              strokeWidth="0.5"
              opacity="0.4"
            />
            {/* Small dot decoration */}
            <circle cx={dotX} cy={dotY} r="1.5" fill={GOLD_SECONDARY} opacity="0.5" />
          </g>
        );
      })}

      {/* Notches with varying lengths */}
      {Array.from({ length: notchCount }).map((_, i) => {
        const angle = (i / notchCount) * 360;
        const rad = ((angle - 90) * Math.PI) / 180;
        const isLong = i % 3 === 0;
        const notchInner = isLong ? innerR + 2 : innerR + 5;
        const notchOuter = isLong ? outerR - 2 : outerR - 5;
        return (
          <line
            key={`notch-${i}`}
            x1={notchInner * Math.cos(rad)}
            y1={notchInner * Math.sin(rad)}
            x2={notchOuter * Math.cos(rad)}
            y2={notchOuter * Math.sin(rad)}
            stroke={GOLD_SECONDARY}
            strokeWidth={isLong ? '1.5' : '0.8'}
            opacity={isLong ? 0.8 : 0.5}
          />
        );
      })}

      {/* Gem decorations at regular intervals */}
      {Array.from({ length: gemCount }).map((_, i) => {
        const angle = (i / gemCount) * 360;
        const rad = ((angle - 90) * Math.PI) / 180;
        const gemR = radius;
        const x = gemR * Math.cos(rad);
        const y = gemR * Math.sin(rad);
        const isCardinal = i % (gemCount / 4) === 0;

        return (
          <g key={`gem-${i}`}>
            {isCardinal ? (
              // Larger diamond for cardinal points
              <>
                <polygon
                  points={`${x},${y - 8} ${x + 5},${y} ${x},${y + 8} ${x - 5},${y}`}
                  fill="rgba(180, 150, 80, 0.25)"
                  stroke={GOLD_SECONDARY}
                  strokeWidth="1"
                />
                {/* Inner highlight */}
                <polygon
                  points={`${x},${y - 4} ${x + 2.5},${y} ${x},${y + 4} ${x - 2.5},${y}`}
                  fill="rgba(255, 220, 120, 0.15)"
                />
              </>
            ) : (
              // Smaller circle gems for other points
              <>
                <circle
                  cx={x}
                  cy={y}
                  r="4"
                  fill="rgba(140, 115, 60, 0.2)"
                  stroke={GOLD_SECONDARY}
                  strokeWidth="0.8"
                />
                <circle cx={x} cy={y} r="2" fill="rgba(200, 170, 90, 0.15)" />
              </>
            )}
          </g>
        );
      })}

      {/* Decorative flourishes between gems */}
      {Array.from({ length: gemCount }).map((_, i) => {
        const angle1 = (i / gemCount) * 360;
        const angle2 = ((i + 1) / gemCount) * 360;
        const midAngle = (angle1 + angle2) / 2;
        const rad = ((midAngle - 90) * Math.PI) / 180;

        // Inner flourish
        const innerX = (innerR - 5) * Math.cos(rad);
        const innerY = (innerR - 5) * Math.sin(rad);

        // Outer flourish
        const outerX = (outerR + 5) * Math.cos(rad);
        const outerY = (outerR + 5) * Math.sin(rad);

        return (
          <g key={`flourish-${i}`}>
            {/* Small triangle pointing inward */}
            <polygon
              points={`${innerX},${innerY} ${(innerR - 2) * Math.cos(rad - 0.05)},${(innerR - 2) * Math.sin(rad - 0.05)} ${(innerR - 2) * Math.cos(rad + 0.05)},${(innerR - 2) * Math.sin(rad + 0.05)}`}
              fill={GOLD_DIM}
              opacity="0.6"
            />
            {/* Small triangle pointing outward */}
            <polygon
              points={`${outerX},${outerY} ${(outerR + 2) * Math.cos(rad - 0.05)},${(outerR + 2) * Math.sin(rad - 0.05)} ${(outerR + 2) * Math.cos(rad + 0.05)},${(outerR + 2) * Math.sin(rad + 0.05)}`}
              fill={GOLD_DIM}
              opacity="0.6"
            />
          </g>
        );
      })}
    </g>
  );
}

// Formation background node component - renders as a ReactFlow node so it pans/zooms
function FormationBackgroundNode(_props: NodeProps) {
  return (
    <svg width="1800" height="1800" viewBox="-900 -900 1800 1800" style={{ pointerEvents: 'none' }}>
      <defs>
        <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Radial gradient for center */}
        <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(200, 170, 90, 0.15)" />
          <stop offset="70%" stopColor="rgba(140, 115, 60, 0.08)" />
          <stop offset="100%" stopColor="rgba(80, 60, 30, 0.02)" />
        </radialGradient>
      </defs>

      {/* Center core with golden glow */}
      <circle cx="0" cy="0" r="60" fill="url(#centerGradient)" />
      <circle
        cx="0"
        cy="0"
        r="50"
        fill="none"
        stroke={GOLD_SECONDARY}
        strokeWidth="2"
        filter="url(#goldGlow)"
      />
      <circle cx="0" cy="0" r="35" fill="none" stroke={GOLD_DIM} strokeWidth="1" />
      <circle cx="0" cy="0" r="20" fill={GOLD_GLOW} filter="url(#softGlow)" />

      {/* Center decorative pattern */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * 360;
        const rad = ((angle - 90) * Math.PI) / 180;
        return (
          <line
            key={`center-spoke-${i}`}
            x1={20 * Math.cos(rad)}
            y1={20 * Math.sin(rad)}
            x2={45 * Math.cos(rad)}
            y2={45 * Math.sin(rad)}
            stroke={GOLD_DIM}
            strokeWidth="1"
            opacity="0.5"
          />
        );
      })}

      {/* Tier 1 Ring */}
      <OrnateRing radius={180} strokeWidth={3} notchCount={36} gemCount={12} bandWidth={30} />

      {/* Tier 2 Ring */}
      <OrnateRing radius={420} strokeWidth={4} notchCount={48} gemCount={16} bandWidth={40} />

      {/* Tier 3 Ring */}
      <OrnateRing radius={720} strokeWidth={5} notchCount={72} gemCount={24} bandWidth={50} />
    </svg>
  );
}

// Custom floating edge for locked tree edges. Active edges are rendered by
// the WebGL background shader; this component returns null for those.
function LifeformFloatingEdge({ id, source, target, style, data }: EdgeProps) {
  const active = (data as { active?: boolean } | undefined)?.active ?? false;
  const { quality } = useContext(VfxContext);
  const fullVfx = quality === 'high';
  const sourceNode = useStore(useCallback((store) => store.nodeInternals.get(source), [source]));
  const targetNode = useStore(useCallback((store) => store.nodeInternals.get(target), [target]));

  if (!sourceNode || !targetNode) {
    return null;
  }

  // At high VFX the background shader draws active edges as animated energy
  // beams in a single GPU pass, so this component skips them. At lower VFX
  // the shader is disabled, so active edges fall through to the plain curved
  // line rendered below.
  if (active && fullVfx) return null;

  const sourceTier = (sourceNode.data as LifeformNodeProps)?.tier ?? 1;
  const targetTier = (targetNode.data as LifeformNodeProps)?.tier ?? 2;
  const sourceSize = nodeSizeForTier(sourceTier);
  const targetSize = nodeSizeForTier(targetTier);

  const sourceCenterX = (sourceNode.positionAbsolute?.x ?? 0) + sourceSize / 2;
  const sourceCenterY = (sourceNode.positionAbsolute?.y ?? 0) + sourceSize / 2;
  const targetCenterX = (targetNode.positionAbsolute?.x ?? 0) + targetSize / 2;
  const targetCenterY = (targetNode.positionAbsolute?.y ?? 0) + targetSize / 2;

  const geometry = computeEdgeBezier(
    sourceCenterX,
    sourceCenterY,
    sourceSize,
    targetCenterX,
    targetCenterY,
    targetSize,
  );
  if (!geometry) return null;

  const { startX, startY, controlX, controlY, endX, endY } = geometry;
  const pathD = `M ${startX},${startY} Q ${controlX},${controlY} ${endX},${endY}`;
  const strokeColor = style?.stroke ?? 'rgba(80, 80, 80, 0.4)';

  // Active edge, low-VFX fallback: a clean curved line in the edge's colour
  // (gold for primary path, silver for secondary, amber for unlocked) with a
  // soft underlay for a little depth. No shader, no per-frame work.
  if (active) {
    return (
      <g>
        <path
          d={pathD}
          stroke={strokeColor as string}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          opacity={0.18}
        />
        <path
          id={id}
          d={pathD}
          stroke={strokeColor as string}
          strokeWidth={(style?.strokeWidth as number | undefined) ?? 2.5}
          fill="none"
          strokeLinecap="round"
          opacity={0.9}
        />
      </g>
    );
  }

  return (
    <g>
      <path
        d={pathD}
        stroke={strokeColor as string}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        opacity={0.12}
      />
      <path
        id={id}
        d={pathD}
        stroke={strokeColor as string}
        strokeWidth={1.3}
        fill="none"
        strokeLinecap="round"
        opacity={0.4}
      />
    </g>
  );
}

const nodeTypes = {
  lifeform: LifeformNode,
  formationBackground: FormationBackgroundNode,
};

const edgeTypes = {
  floating: LifeformFloatingEdge,
};

/**
 * Picker mode: render only unlocked species, with non-selectable ones
 * (ancestors of terminals) shown but disabled. Used by the figment
 * primary/secondary picker so the user sees only species they could
 * actually choose.
 */
export interface EvolutionTreePickerMode {
  isSelectable: (speciesName: string) => boolean;
}

interface EvolutionTreeViewProps {
  unlockedSpecies: string[];
  onSelectSpecies: (speciesName: string, isUnlocked: boolean) => void;
  currentPrimarySpecies?: string;
  currentSecondarySpecies?: string;
  selectionMode: SelectionMode;
  /** When provided, the tree filters out locked species entirely and
   *  marks species for which isSelectable returns false as disabled. */
  pickerMode?: EvolutionTreePickerMode;
}

// Radial layout constants
const CENTER_X = 0;
const CENTER_Y = 0;
const TIER1_RADIUS = 180;
const TIER2_RADIUS = 420;
const TIER3_RADIUS = 720;

// Convert polar coordinates to cartesian
function polarToCartesian(angle: number, radius: number): { x: number; y: number } {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: CENTER_X + radius * Math.cos(radians),
    y: CENTER_Y + radius * Math.sin(radians),
  };
}

// Build a map from child form name to parent form name (for path computation)
const parentMap = new Map<string, string>();
lifeforms.forEach((form) => {
  if (form.parentSpecies) parentMap.set(form.species, form.parentSpecies);
});

// Build a map from form name to the essence cost of unlocking it
const essenceCostByForm = new Map<string, { essence: string; amount: number }[]>();
lifeforms.forEach((form) => {
  essenceCostByForm.set(form.species, form.unlockCost);
});

/**
 * Get the full evolution path for a species (from tier 1 ancestor to this species)
 */
function getEvolutionPath(speciesName: string | undefined): Set<string> {
  const path = new Set<string>();
  if (!speciesName) return path;

  let current: string | undefined = speciesName;
  while (current) {
    path.add(current);
    current = parentMap.get(current);
  }
  return path;
}

function buildEvolutionTree(
  unlockedSpecies: string[],
  onSelectSpecies: (speciesName: string, isUnlocked: boolean) => void,
  currentPrimarySpecies: string | undefined,
  currentSecondarySpecies: string | undefined,
  selectionMode: SelectionMode,
  playSfx: (effect: SoundEffectName) => void,
  pickerMode: EvolutionTreePickerMode | undefined,
  heldEssences: Map<string, number>,
): { nodes: Node[]; edges: Edge[]; activeEdgeGeometry: EdgeGeometry[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const activeEdgeGeometry: EdgeGeometry[] = [];
  // Track each visible form's centre + size in flow space so we can
  // compute edge geometry once and feed it to the WebGL shader.
  const formGeometry = new Map<string, { centerX: number; centerY: number; size: number }>();
  const pushActiveGeometry = (
    sourceSpecies: string,
    targetSpecies: string,
    targetUnlocked: boolean,
  ) => {
    const s = formGeometry.get(sourceSpecies);
    const t = formGeometry.get(targetSpecies);
    if (!s || !t) return;
    const geo = computeEdgeBezier(s.centerX, s.centerY, s.size, t.centerX, t.centerY, t.size);
    if (geo) activeEdgeGeometry.push({ ...geo, targetUnlocked });
  };

  // Compute evolution paths for primary and secondary species
  const primaryPath = getEvolutionPath(currentPrimarySpecies);
  const secondaryPath = getEvolutionPath(currentSecondarySpecies);

  // Add formation background as a node so it pans/zooms with the canvas
  nodes.push({
    id: '__formation_background__',
    type: 'formationBackground',
    position: { x: -900, y: -900 },
    data: {},
    selectable: false,
    draggable: false,
    zIndex: -1,
  });

  // Tier 1 species start locked just like every other tier; the player
  // spends essences to unlock them. They stay visible (added to
  // visibleForms below) so the player can see them as the starting
  // options to unlock.
  const unlockedSet = new Set(unlockedSpecies);

  // Build evolution map (parent -> children)
  const evolutionMap = new Map<string, LifeForm[]>();
  lifeforms.forEach((form) => {
    if (!form.parentSpecies) return;
    if (!evolutionMap.has(form.parentSpecies)) {
      evolutionMap.set(form.parentSpecies, []);
    }
    evolutionMap.get(form.parentSpecies)!.push(form);
  });

  // Progressive reveal
  const visibleForms = new Set<string>();
  const childrenOfUnlocked = new Set<string>();

  tier1.forEach((form) => visibleForms.add(form.species));
  unlockedSet.forEach((species) => visibleForms.add(species));

  unlockedSet.forEach((species) => {
    const children = evolutionMap.get(species) ?? [];
    children.forEach((child) => {
      visibleForms.add(child.species);
      if (!unlockedSet.has(child.species)) {
        childrenOfUnlocked.add(child.species);
      }
    });
  });

  // Picker mode: strip everything that isn't unlocked. The tree then
  // shows only the player's actual evolution progress; ancestors of
  // selectable terminals stay visible-but-disabled (via isDisabled in
  // createNode), locked previews are removed outright.
  if (pickerMode) {
    visibleForms.forEach((species) => {
      if (!unlockedSet.has(species)) visibleForms.delete(species);
    });
    childrenOfUnlocked.clear();
  }

  const createNode = (
    form: LifeForm,
    tier: number,
    x: number,
    y: number,
  ): Node<LifeformNodeProps> | null => {
    if (!visibleForms.has(form.species)) return null;

    const nodeSize = tier === 1 ? 100 : tier === 2 ? 85 : 70;
    const offsetX = x - nodeSize / 2;
    const offsetY = y - nodeSize / 2;

    const isUnlocked = unlockedSet.has(form.species);
    const isPrimary = form.species === currentPrimarySpecies;
    const isSecondary = form.species === currentSecondarySpecies;
    const isInPrimaryPath = primaryPath.has(form.species);
    const isInSecondaryPath = secondaryPath.has(form.species);
    const isDisabled = !!pickerMode && !pickerMode.isSelectable(form.species);
    const essenceCost = essenceCostByForm.get(form.species);
    const isUnlockable =
      !isUnlocked &&
      !pickerMode &&
      !!essenceCost &&
      essenceCost.length > 0 &&
      essenceCost.every((c) => (heldEssences.get(c.essence) ?? 0) >= c.amount);

    return {
      id: form.species,
      type: 'lifeform',
      position: { x: offsetX, y: offsetY },
      data: {
        lifeform: form,
        tier,
        isUnlocked,
        isOwned: isUnlocked,
        isCurrentForm: isPrimary,
        controllerDefault: form.species === (currentPrimarySpecies ?? unlockedSpecies[0]),
        isSecondaryForm: isSecondary,
        isInPrimaryPath,
        isInSecondaryPath,
        essenceCost,
        selectionMode,
        isUnlockable,
        isDisabled,
        onClick: isDisabled
          ? () => playSfx('Cancel')
          : () => onSelectSpecies(form.species, isUnlocked),
        playSfx,
      },
    };
  };

  const formAngles = new Map<string, number>();

  // Tier 1
  const tier1AngleStep = 360 / tier1.length;
  tier1.forEach((form, index) => {
    const angle = index * tier1AngleStep;
    formAngles.set(form.species, angle);
    const pos = polarToCartesian(angle, TIER1_RADIUS);
    const node = createNode(form, 1, pos.x, pos.y);
    if (node) {
      nodes.push(node);
      formGeometry.set(form.species, {
        centerX: pos.x,
        centerY: pos.y,
        size: nodeSizeForTier(1),
      });
    }
  });

  // Tier 2
  const tier2ArcPerParent = 360 / tier1.length;
  const tier2ChildSpread = tier2ArcPerParent * 0.7;

  tier1.forEach((t1Form) => {
    const parentAngle = formAngles.get(t1Form.species) ?? 0;
    const children = evolutionMap.get(t1Form.species) ?? [];
    const childCount = children.length;

    children.forEach((form, childIndex) => {
      const offset = childCount > 1 ? (childIndex / (childCount - 1) - 0.5) * tier2ChildSpread : 0;
      const angle = parentAngle + offset;
      formAngles.set(form.species, angle);
      const pos = polarToCartesian(angle, TIER2_RADIUS);
      const node = createNode(form, 2, pos.x, pos.y);
      if (node) {
        nodes.push(node);
        formGeometry.set(form.species, {
          centerX: pos.x,
          centerY: pos.y,
          size: nodeSizeForTier(2),
        });
      }

      if (visibleForms.has(t1Form.species) && visibleForms.has(form.species)) {
        const edgeInPrimaryPath = primaryPath.has(t1Form.species) && primaryPath.has(form.species);
        const edgeInSecondaryPath =
          secondaryPath.has(t1Form.species) && secondaryPath.has(form.species);
        const edgeInPath = edgeInPrimaryPath || edgeInSecondaryPath;
        const isActive = edgeInPath || unlockedSet.has(t1Form.species);

        edges.push({
          id: `${t1Form.species}-${form.species}`,
          source: t1Form.species,
          target: form.species,
          type: 'floating',
          style: {
            stroke: edgeInPrimaryPath
              ? 'rgba(255, 215, 0, 0.9)'
              : edgeInSecondaryPath
                ? 'rgba(200, 200, 220, 0.85)'
                : unlockedSet.has(t1Form.species)
                  ? 'rgba(180, 150, 80, 0.7)'
                  : 'rgba(120, 100, 50, 0.4)',
            strokeWidth: edgeInPath ? 3 : undefined,
          },
          data: { active: isActive },
        });

        if (isActive)
          pushActiveGeometry(t1Form.species, form.species, unlockedSet.has(form.species));
      }
    });
  });

  // Tier 3
  const tier2ChildrenPerParent = 3;
  const tier3ArcPerParent = tier2ChildSpread / tier2ChildrenPerParent;
  const tier3ChildSpread = tier3ArcPerParent * 0.75;

  tier2.forEach((t2Form) => {
    const parentAngle = formAngles.get(t2Form.species) ?? 0;
    const children = evolutionMap.get(t2Form.species) ?? [];
    const childCount = children.length;

    children.forEach((form, childIndex) => {
      const offset = childCount > 1 ? (childIndex / (childCount - 1) - 0.5) * tier3ChildSpread : 0;
      const angle = parentAngle + offset;
      formAngles.set(form.species, angle);
      const pos = polarToCartesian(angle, TIER3_RADIUS);
      const node = createNode(form, 3, pos.x, pos.y);
      if (node) {
        nodes.push(node);
        formGeometry.set(form.species, {
          centerX: pos.x,
          centerY: pos.y,
          size: nodeSizeForTier(3),
        });
      }

      if (visibleForms.has(t2Form.species) && visibleForms.has(form.species)) {
        const edgeInPrimaryPath = primaryPath.has(t2Form.species) && primaryPath.has(form.species);
        const edgeInSecondaryPath =
          secondaryPath.has(t2Form.species) && secondaryPath.has(form.species);
        const edgeInPath = edgeInPrimaryPath || edgeInSecondaryPath;
        const isActive = edgeInPath || unlockedSet.has(t2Form.species);

        edges.push({
          id: `${t2Form.species}-${form.species}`,
          source: t2Form.species,
          target: form.species,
          type: 'floating',
          style: {
            stroke: edgeInPrimaryPath
              ? 'rgba(255, 215, 0, 0.9)'
              : edgeInSecondaryPath
                ? 'rgba(200, 200, 220, 0.85)'
                : unlockedSet.has(t2Form.species)
                  ? 'rgba(180, 150, 80, 0.7)'
                  : 'rgba(120, 100, 50, 0.4)',
            strokeWidth: edgeInPath ? 3 : undefined,
          },
          data: { active: isActive },
        });

        if (isActive)
          pushActiveGeometry(t2Form.species, form.species, unlockedSet.has(form.species));
      }
    });
  });

  return { nodes, edges, activeEdgeGeometry };
}

function EvolutionTreeContent({
  unlockedSpecies,
  onSelectSpecies,
  currentPrimarySpecies,
  currentSecondarySpecies,
  selectionMode,
  pickerMode,
}: EvolutionTreeViewProps) {
  const playSfx = usePlaySfx();
  const reactFlow = useReactFlow<object, object>();
  const controllerMapRef = useRef<HTMLDivElement>(null);
  useControllerMapZoom(controllerMapRef, () => reactFlow, 0.2, 2);
  const controllerActive = useContext(ControllerContext).active;
  const { quality } = useContext(VfxContext);
  const fullVfx = quality === 'high';
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const inventoryStorage = useSelector((state: RootState) => state.inventory.storage);

  const heldEssences = useMemo(() => {
    const held = new Map<string, number>();
    inventoryItems.forEach((e) => {
      held.set(e.name, (held.get(e.name) ?? 0) + e.stacks);
    });
    inventoryStorage.forEach((e) => {
      held.set(e.name, (held.get(e.name) ?? 0) + e.stacks);
    });
    return held;
  }, [inventoryItems, inventoryStorage]);

  const { nodes, edges, activeEdgeGeometry } = useMemo(
    () =>
      buildEvolutionTree(
        unlockedSpecies,
        onSelectSpecies,
        currentPrimarySpecies,
        currentSecondarySpecies,
        selectionMode,
        playSfx,
        pickerMode,
        heldEssences,
      ),
    [
      unlockedSpecies,
      onSelectSpecies,
      currentPrimarySpecies,
      currentSecondarySpecies,
      selectionMode,
      playSfx,
      pickerMode,
      heldEssences,
    ],
  );

  // In picker mode, frame the viewport on just the selectable terminals
  // so the player isn't looking at the wider tree of ancestors. ReactFlow's
  // fitView accepts a node-id list to constrain bounds to those nodes.
  const selectableNodeRefs = useMemo(() => {
    if (!pickerMode) return undefined;
    return nodes
      .filter((n) => n.type === 'lifeform')
      .filter((n) => pickerMode.isSelectable((n.data as LifeformNodeProps).lifeform.species))
      .map((n) => ({ id: n.id }));
  }, [nodes, pickerMode]);

  const fitOptions = useMemo(
    () =>
      selectableNodeRefs && selectableNodeRefs.length > 0
        ? { padding: 0.3, nodes: selectableNodeRefs }
        : { padding: 0.15 },
    [selectableNodeRefs],
  );

  const onInit = useCallback(() => {
    reactFlow.fitView({ ...fitOptions, duration: 0 });
  }, [reactFlow, fitOptions]);

  return (
    <>
      {fullVfx && <EvolutionBackgroundShader activeEdges={activeEdgeGeometry} />}
      <ReactFlow
        ref={controllerMapRef}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onInit={onInit}
        onFocusCapture={(event) => {
          if (!controllerActive) return;
          const wrapper = event.target.closest<HTMLElement>('.react-flow__node-lifeform');
          const node = wrapper && nodes.find((entry) => entry.id === wrapper.dataset.id);
          const shift = wrapper && controllerPanOffset(wrapper);
          if (node && shift && (shift.x || shift.y))
            reactFlow.setCenter(
              node.position.x + (node.width ?? 100) / 2,
              node.position.y + (node.height ?? 100) / 2,
              { zoom: reactFlow.getZoom(), duration: 0 },
            );
        }}
        elementsSelectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        proOptions={{ hideAttribution: true }}
        minZoom={0.2}
        maxZoom={2}
        fitView
        fitViewOptions={fitOptions}
      >
        <Controls
          showZoom={!controllerActive}
          showFitView={!controllerActive}
          showInteractive={false}
          style={{
            padding: '10px',
            paddingBottom: '10px',
            marginBottom: '50px',
            boxShadow: 'none',
            background: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '8px',
          }}
        />
      </ReactFlow>
    </>
  );
}

export const EvolutionTreeView: React.FC<EvolutionTreeViewProps> = (props) => {
  const { darkMode } = useContext(ThemeContext);

  // Dark mode needs brighter glyphs and lighter buttons so the +/-, fit-view,
  // and lock controls stay legible against the dark backdrop. Light mode keeps
  // the warm parchment palette from before.
  const controlColors = darkMode
    ? {
        background: 'rgba(60, 50, 35, 0.95)',
        border: '1px solid rgba(227, 194, 122, 0.55)',
        color: '#fff5dc',
        hoverBackground: 'rgba(90, 75, 50, 0.98)',
        hoverBorderColor: 'rgba(255, 215, 130, 0.85)',
      }
    : {
        background: 'rgba(40, 30, 20, 0.85)',
        border: '1px solid rgba(180, 150, 80, 0.5)',
        color: 'rgba(220, 190, 120, 0.9)',
        hoverBackground: 'rgba(60, 45, 30, 0.9)',
        hoverBorderColor: 'rgba(200, 170, 90, 0.7)',
      };

  return (
    <Box
      className="floatingedges"
      data-controller-region="evolution-tree"
      data-controller-layout="spatial"
      sx={{
        width: '100%',
        height: '100%',
        minHeight: 500,
        position: 'relative',
        '& .react-flow': {
          background: 'transparent !important',
        },
        '& .react-flow__viewport': {
          background: 'transparent !important',
        },
        '& .react-flow__container': {
          background: 'transparent !important',
        },
        '& .react-flow__pane': {
          background: 'transparent !important',
        },
        '& .react-flow__node-lifeform': {
          transition: 'transform 0.3s ease',
        },
        '& .react-flow__controls-button': {
          background: 'var(--afnm-evolutiontreeview-49-0)',
          border: 'var(--afnm-evolutiontreeview-49-1)',
          color: 'var(--afnm-evolutiontreeview-49-2)',
          '&:hover': {
            background: 'var(--afnm-evolutiontreeview-49-3)',
            borderColor: 'var(--afnm-evolutiontreeview-49-4)',
          },
        },
      }}
      style={cssVariableStyle({
        '--afnm-evolutiontreeview-49-0': controlColors.background,
        '--afnm-evolutiontreeview-49-1': controlColors.border,
        '--afnm-evolutiontreeview-49-2': controlColors.color,
        '--afnm-evolutiontreeview-49-3': controlColors.hoverBackground,
        '--afnm-evolutiontreeview-49-4': controlColors.hoverBorderColor,
      })}
    >
      <ReactFlowProvider>
        <EvolutionTreeContent {...props} />
      </ReactFlowProvider>
    </Box>
  );
};
