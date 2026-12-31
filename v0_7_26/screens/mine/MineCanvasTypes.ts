import type { ReactNode } from 'react';
import type { VfxQuality } from '../../components/contexts/vfx/vfxContext';
import type { MineConfig } from '../../types/mineConfig';
import type { Point } from '../../types/mine';
import type { Viewport } from '../../types/reduxState';

export interface MineCanvasNode {
  id: string;
  name: string;
  kind: string;
  icon: string;
  rarity: string;
  position: Point;
  size: number;
  reached: boolean;
  unique: boolean;
  extracting?: boolean;
  signal?: boolean;
  prompt?: boolean;
}

export interface MineCanvasEdge {
  /** Authored intermediate route points in world pixels. */
  waypoints?: readonly Point[];
  id: string;
  source: string;
  target: string;
  reached: boolean;
}

export interface MineCanvasVault {
  key: string;
  x: number;
  y: number;
  image: string;
}

export interface MineCanvasHandle {
  getViewport(): Viewport;
  getZoom(): number;
  setViewport(viewport: Viewport, options?: { duration?: number }): void;
  setCenter(x: number, y: number, options?: { zoom?: number; duration?: number }): void;
  fitView(options?: { duration?: number }): void;
  zoomTo(zoom: number, options?: { duration?: number }): void;
  flowToScreenPosition(point: Point): Point;
}

export interface MineCanvasFrame {
  nodes: readonly MineCanvasNode[];
  edges: readonly MineCanvasEdge[];
  vaults: readonly MineCanvasVault[];
  strata: MineConfig['depthStrata'];
  viewport: Viewport;
  width: number;
  height: number;
  time: number;
  motion: boolean;
  quality: VfxQuality;
  pointer?: { x: number; y: number; active: boolean; dragging: boolean };
}

export interface MineCanvasProps {
  uniqueSignals?: readonly Point[];
  mineId: string;
  nodes: readonly MineCanvasNode[];
  edges: readonly MineCanvasEdge[];
  vaults: readonly MineCanvasVault[];
  strata: MineConfig['depthStrata'];
  defaultViewport?: Viewport;
  quality: VfxQuality;
  onViewportChange(viewport: Viewport): void;
  onReady(handle: MineCanvasHandle | undefined): void;
  renderNode(node: MineCanvasNode): ReactNode;
  onNodeActivate(node: MineCanvasNode): void;
  controllerActive: boolean;
  paused?: boolean;
}
