import type { VfxSprite } from '../../../types/vfx';
import type { AlphaBounds } from './alphaBounds';
import type {
  AlignmentRegistration,
  AlignmentSettings,
  BeamRegistration,
} from './spriteRegistration';

interface BakedImage<T> {
  width: number;
  height: number;
  value: T;
}

const avatars = new Map<string, BakedImage<AlphaBounds | undefined>>();
const sprites = new Map<string, BakedImage<AlphaBounds | undefined>>();
const beams = new Map<string, BakedImage<BeamRegistration>>();
const alignments = new Map<string, BakedImage<AlignmentRegistration>>();
const floors = new Map<string, BakedImage<readonly number[]>>();

function imageKey(source: string) {
  // Assessment workers import baked registrations through the game data catalog.
  if (typeof document === 'undefined') return source;
  return new URL(source, document.baseURI).href;
}

function spriteKey(source: string, columns: number, rows: number, frames: number) {
  return JSON.stringify([imageKey(source), columns, rows, frames]);
}

function alignmentKey(
  source: string,
  columns: number,
  rows: number,
  frames: number,
  settings: AlignmentSettings,
) {
  return JSON.stringify([
    spriteKey(source, columns, rows, frames),
    settings.alphaThreshold,
    settings.rowDensity,
    settings.contentWidth,
    settings.padding,
  ]);
}

export function registerBakedBeamGeometry(
  source: string,
  width: number,
  height: number,
  columns: number,
  rows: number,
  frames: number,
  geometry: BeamRegistration,
) {
  beams.set(spriteKey(source, columns, rows, frames), { width, height, value: geometry });
}

export function registerBakedAlignmentGeometry(
  source: string,
  width: number,
  height: number,
  columns: number,
  rows: number,
  frames: number,
  settings: AlignmentSettings,
  geometry: AlignmentRegistration,
) {
  alignments.set(alignmentKey(source, columns, rows, frames, settings), {
    width,
    height,
    value: geometry,
  });
}

export function bakedBeamGeometry(
  image: HTMLImageElement,
  columns: number,
  rows: number,
  frames: number,
) {
  const entry = beams.get(spriteKey(image.src, columns, rows, frames));
  return entry?.width === image.width && entry.height === image.height ? entry : undefined;
}

export function bakedAlignmentGeometry(definition: VfxSprite, image: HTMLImageElement) {
  if (!definition.alignFrames) return;
  const entry = alignments.get(
    alignmentKey(
      definition.image,
      definition.columns,
      definition.rows,
      definition.frames,
      definition.alignFrames,
    ),
  );
  return entry?.width === image.width && entry.height === image.height ? entry : undefined;
}

// The Vite asset plugin inserts these registrations beside built-in imports.
// Keeping them beside the imports preserves the final emitted asset URL,
// including Vite's duplicate-name handling, without a second asset manifest.
export function registerBakedAvatarBounds(
  source: string,
  width: number,
  height: number,
  bounds: AlphaBounds | undefined,
) {
  avatars.set(imageKey(source), { width, height, value: bounds });
}

export function registerBakedSpriteBounds(
  source: string,
  width: number,
  height: number,
  columns: number,
  rows: number,
  frames: number,
  bounds: AlphaBounds | undefined,
) {
  sprites.set(spriteKey(source, columns, rows, frames), { width, height, value: bounds });
}

export function bakedAvatarBounds(image: HTMLImageElement) {
  const entry = avatars.get(imageKey(image.src));
  return entry?.width === image.width && entry.height === image.height ? entry : undefined;
}

export function registerBakedFloorEdges(
  source: string,
  width: number,
  height: number,
  edges: readonly number[],
) {
  floors.set(imageKey(source), { width, height, value: edges });
}

export function bakedFloorEdges(image: HTMLImageElement) {
  const entry = floors.get(imageKey(image.src));
  return entry?.width === image.width && entry.height === image.height ? entry : undefined;
}

export function bakedSpriteBounds(definition: VfxSprite, image: HTMLImageElement) {
  const entry = sprites.get(
    spriteKey(definition.image, definition.columns, definition.rows, definition.frames),
  );
  return entry?.width === image.width && entry.height === image.height ? entry : undefined;
}
