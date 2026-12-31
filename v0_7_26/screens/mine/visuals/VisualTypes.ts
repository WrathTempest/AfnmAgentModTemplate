import type { VfxQuality } from '../../../components/contexts/vfx/vfxContext';
import type { MineCanvasNode } from '../MineCanvasTypes';

export type MineTheme = 'yinying' | 'yumai';
export type Pair = [number, number];
export interface View {
  x: number;
  y: number;
  scale: number;
}
export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
export interface SceneNode extends MineCanvasNode {
  key: string;
  x: number;
  y: number;
}
export interface ScenePath {
  smooth?: boolean;
  key: string;
  points: Pair[];
  reached: boolean;
  source: string;
  target: string;
}
export interface Scene {
  key: string;
  /** Geometry/state revision, independent of camera-dependent selection keys. */
  revision: number;
  nodes: SceneNode[];
  paths: ScenePath[];
}
export interface SceneFrame {
  bounds: Bounds;
  scene: Scene;
  width: number;
  height: number;
  time: number;
  motion: boolean;
  effects?: boolean;
  shadowMode?: 'near' | 'repel';
  formations?: boolean;
  pointer?: { x: number; y: number; active: boolean; dragging: boolean };
}
export interface LightSource {
  x: number;
  y: number;
  radius: number;
  r: number;
  g: number;
  b: number;
  power: number;
}
export interface LightingFrame {
  width: number;
  height: number;
  time: number;
  motion: boolean;
  pointer: { x: number; y: number; strength: number };
  lights: readonly LightSource[];
  viewX: number;
  viewY: number;
  scale: number;
  quality?: VfxQuality;
}
