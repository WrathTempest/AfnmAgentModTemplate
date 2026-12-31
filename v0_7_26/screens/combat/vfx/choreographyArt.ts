import { combatDrawSource, combatSpriteBounds } from './combatBitmap';
import type { ActionDrawContext, ActionSpriteSample } from './actionDrawContext';
import type { VfxSprite } from '../../../types/vfx';
import { assertVfxAction } from '../../../data/vfx/validateVfxAction';
import { prepareBeamBody, type BeamSprite } from './beamSprites';
import { spriteFrame } from './spriteInterpolation';
import { loadVfxImage } from './vfxImages';
import type { ActionChoreography } from './choreographyMotion';
import { alignVfxFrames } from './alignVfxFrames';
import { measureAlphaBounds } from './alphaBounds';
import { bakedSpriteBounds } from './bakedCombatArt';
import { beamHeight } from './beamSizing';
import { extractSpriteCell } from './spriteFrames';
import { glowAlpha } from './glowAlpha';
import { clipEffectBounds } from './clipEffectBounds';
import { BEAST_PUPPET_FILTER } from '../ghostlyEffect';
interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface ChoreographySheet {
  image: HTMLImageElement;
  frames: number;
  columns: number;
  frameWidth: number;
  frameHeight: number;
  content: Rectangle;
  pivot: { x: number; y: number };
  orientation?: number;
  core?: { y: number; height: number };
  beam?: BeamSprite;
  cells?: readonly HTMLCanvasElement[];
}
let bank = new WeakMap<VfxSprite, ChoreographySheet>();
let pending = new WeakMap<VfxSprite, Promise<void>>();
let preparedSprites = new Map<string, { definition: VfxSprite; ready: Promise<void> }>();

export function clearChoreographyArt(): void {
  bank = new WeakMap();
  pending = new WeakMap();
  preparedSprites.clear();
  preparedSprites = new Map();
}
export function choreographySheet(definition: VfxSprite) {
  return bank.get(definition);
}
export async function ensureVfxSprite(definition: VfxSprite): Promise<void> {
  // A load that outlives its combat may only register into that combat's bank.
  const spriteBank = bank;
  const spritePending = pending;
  const sharedSprites = preparedSprites;
  const cached = spritePending.get(definition);
  if (cached) return cached;
  // Stance resolution and saved buffs can clone plain-data definitions. Share the
  // prepared registration by its art/configuration, without doing this work in draw calls.
  const key = JSON.stringify([
    definition.image,
    definition.kind,
    definition.blend,
    definition.columns,
    definition.rows,
    definition.frames,
    definition.content,
    definition.pivot,
    definition.orientation,
    definition.core,
    definition.registerBeam,
    definition.alignFrames,
  ]);
  const shared = sharedSprites.get(key);
  if (shared) {
    const ready = shared.ready
      .then(() => {
        const sheet = spriteBank.get(shared.definition);
        if (!sheet) throw new Error('Missing prepared VFX sprite: ' + definition.name);
        spriteBank.set(definition, sheet);
      })
      .catch((error: unknown) => {
        spritePending.delete(definition);
        throw error;
      });
    spritePending.set(definition, ready);
    return ready;
  }
  const promise = (async () => {
    const image = await loadVfxImage(definition.image, 'sprite');
    if (spriteBank !== bank) return;
    const register = (sheet: ChoreographySheet): void => {
      if (definition.blend === 'screen' || definition.blend === 'lighter') {
        const cells =
          sheet.cells ??
          Array.from({ length: definition.frames }, (_, index) =>
            extractSpriteCell(
              image,
              index % definition.columns,
              Math.floor(index / definition.columns),
              definition.columns,
              definition.rows,
            ),
          );
        for (const cell of cells) {
          const ctx = cell.getContext('2d', { willReadFrequently: true });
          if (!ctx) throw new Error('VFX glow preparation unavailable');
          const pixels = ctx.getImageData(0, 0, cell.width, cell.height);
          glowAlpha(pixels.data);
          ctx.putImageData(pixels, 0, 0);
        }
        sheet.cells = cells;
      }
      spriteBank.set(definition, sheet);
    };
    if (
      definition.columns < 1 ||
      definition.rows < 1 ||
      definition.frames < 1 ||
      definition.frames > definition.columns * definition.rows
    )
      throw new Error('Invalid VFX frame grid: ' + definition.name);
    const aligned = alignVfxFrames(image, definition);
    const firstAligned = aligned?.frames[0];
    if (aligned && firstAligned) {
      register({
        image,
        frames: definition.frames,
        columns: definition.columns,
        frameWidth: firstAligned.width,
        frameHeight: firstAligned.height,
        content: {
          x: 0,
          y: 0,
          width: firstAligned.width,
          height: firstAligned.height,
        },
        pivot: aligned.pivot,
        cells: aligned.frames,
      });
      return;
    }
    if (definition.registerBeam) {
      const beam = prepareBeamBody(image, definition.columns, definition.rows, definition.frames),
        first = beam.cells[0];
      if (!first) throw new Error('Empty VFX beam: ' + definition.name);
      register({
        image,
        frames: definition.frames,
        columns: definition.columns,
        frameWidth: first.width,
        frameHeight: first.height,
        content: { x: 0, y: 0, width: first.width, height: first.height },
        pivot: { x: first.width / 2, y: beam.coreY },
        core: { y: beam.coreY, height: beam.coreHeight },
        cells: beam.cells,
        beam,
      });
      return;
    }
    const frameWidth = image.width / definition.columns,
      frameHeight = image.height / definition.rows;
    let content = definition.content;
    if (!content) {
      const baked = bakedSpriteBounds(definition, image);
      let bounds = baked
        ? baked.value
        : await combatSpriteBounds(image, definition.columns, definition.rows, definition.frames);
      if (spriteBank !== bank) return;
      if (!baked && bounds === undefined) {
        const c = document.createElement('canvas');
        c.width = image.width;
        c.height = image.height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('VFX registration unavailable');
        ctx.drawImage(combatDrawSource(image), 0, 0);
        const pixels = ctx.getImageData(0, 0, c.width, c.height).data;
        bounds = measureAlphaBounds(
          pixels,
          image.width,
          image.height,
          17,
          definition.columns,
          definition.rows,
          definition.frames,
        );
      }
      if (!bounds || bounds.left >= bounds.right || bounds.top >= bounds.bottom)
        throw new Error('Empty VFX sprite: ' + definition.name);
      const left = Math.max(0, bounds.left - 8);
      const top = Math.max(0, bounds.top - 8);
      const right = Math.min(frameWidth - 1, bounds.right + 8);
      const bottom = Math.min(frameHeight - 1, bounds.bottom + 8);
      content = {
        x: left,
        y: top,
        width: right - left + 1,
        height: bottom - top + 1,
      };
    }
    register({
      image,
      frames: definition.frames,
      columns: definition.columns,
      frameWidth,
      frameHeight,
      content,
      pivot: definition.pivot ?? {
        x: frameWidth / 2,
        y: frameHeight * (definition.kind === 'ground' ? 0.8 : 0.5),
      },
      orientation: definition.orientation,
      core: definition.core,
    });
  })().catch((error: unknown) => {
    spritePending.delete(definition);
    sharedSprites.delete(key);
    throw error;
  });
  spritePending.set(definition, promise);
  sharedSprites.set(key, { definition, ready: promise });
  return promise;
}
export async function ensureChoreographyArt(choreography: ActionChoreography): Promise<void> {
  assertVfxAction(choreography, 'self');
  const sprites = new Set<VfxSprite>([choreography.impact]);
  for (const sprite of [
    choreography.material,
    choreography.trail,
    choreography.material?.trail,
    choreography.sequence?.sprite,
    choreography.sequence?.secondary,
    ...(choreography.sequence?.layers?.map((layer) => layer.sprite) ?? []),
  ])
    if (sprite) sprites.add(sprite);
  await Promise.all([...sprites].map(ensureVfxSprite));
}
/** One common envelope and pivot for the entire animation. Loop interpolation preserves core opacity. */
export function drawChoreographyMaterial(
  ctx: ActionDrawContext,
  id: VfxSprite,
  phase: number,
  x: number,
  y: number,
  width: number,
  height?: number,
  angle = 0,
  alpha = 1,
  grounded = false,
  loop = true,
) {
  const sheet = bank.get(id);
  if (!sheet || alpha <= 0) return;
  const rect = sheet.content;
  const h = beamHeight(
    ctx,
    id,
    height === undefined
      ? (width * rect.height) / rect.width
      : sheet.core
        ? (height * rect.height) / sheet.core.height
        : height,
  );
  const position = loop
    ? ((phase % sheet.frames) + sheet.frames) % sheet.frames
    : Math.max(0, Math.min(sheet.frames - 1, phase));
  const first = Math.floor(position),
    mix = position - first;
  ctx.save();
  if (id.blend) ctx.globalCompositeOperation = id.blend;
  ctx.translate(x, y);
  ctx.rotate(angle + (sheet.orientation ?? 0));
  const opacity = ctx.globalAlpha * alpha;
  const anchorX =
    grounded || id.pivot || id.alignFrames ? (sheet.pivot.x - rect.x) / rect.width : 0.5;
  const anchorY =
    grounded || id.pivot || id.alignFrames
      ? (sheet.pivot.y - rect.y) / rect.height
      : sheet.core
        ? (sheet.core.y - rect.y) / rect.height
        : 0.5;
  // Blend on transparency first, then composite the complete beam once over the scene.
  // Adding the second drawing directly to the scene erases dark cores during every crossfade.
  if (sheet.beam && !ctx.drawSprite) {
    const blended = sheet.beam.blend(first, Math.min(7, Math.floor(mix * 8)));
    if (blended) {
      ctx.globalAlpha = opacity;
      ctx.drawImage(blended, -width * anchorX, -h * anchorY, width, h);
    }
    ctx.restore();
    return;
  }
  if (ctx.drawSprite) {
    const [current, next] = actionSpriteSamples(sheet, first, loop);
    ctx.globalAlpha = opacity;
    ctx.drawSprite(
      current,
      next,
      sheet.beam ? Math.min(7, Math.floor(mix * 8)) / 8 : mix,
      -width * anchorX,
      -h * anchorY,
      width,
      h,
    );
    ctx.restore();
    return;
  }
  const frame = spriteFrame(sheet.cells ?? sheet, position, loop);
  if (frame) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(
      frame.image,
      rect.x + frame.x,
      rect.y + frame.y,
      rect.width,
      rect.height,
      -width * anchorX,
      -h * anchorY,
      width,
      h,
    );
  }
  ctx.restore();
}

const actionSamples = new WeakMap<ChoreographySheet, ActionSpriteSample[]>();
function actionSpriteSamples(
  sheet: ChoreographySheet,
  first: number,
  loop: boolean,
): [ActionSpriteSample, ActionSpriteSample] {
  const next = loop ? (first + 1) % sheet.frames : Math.min(sheet.frames - 1, first + 1);
  let samples = actionSamples.get(sheet);
  if (!samples) {
    samples = Array.from({ length: sheet.frames }, (_, index): ActionSpriteSample => ({
      image: sheet.cells?.[index] ?? sheet.image,
      rect: {
        x: sheet.content.x + (sheet.cells ? 0 : (index % sheet.columns) * sheet.frameWidth),
        y:
          sheet.content.y +
          (sheet.cells ? 0 : Math.floor(index / sheet.columns) * sheet.frameHeight),
        width: sheet.content.width,
        height: sheet.content.height,
      },
    }));
    actionSamples.set(sheet, samples);
  }
  return [samples[first], samples[next]];
}

/** Continuous UV mapping. Each segment uses its portion of the painted ribbon, not a repeated full sprite. */
export function drawChoreographyRibbon(
  ctx: ActionDrawContext,
  id: VfxSprite,
  points: readonly { x: number; y: number }[],
  width: number,
  phase: number,
  alpha = 1,
) {
  const sheet = bank.get(id);
  if (!sheet || points.length < 2 || alpha <= 0) return;
  const position = ((phase % sheet.frames) + sheet.frames) % sheet.frames;
  const frame = Math.floor(position),
    mix = position - frame;
  const rect = sheet.content;
  const height = beamHeight(
    ctx,
    id,
    sheet.core ? (width * rect.height) / sheet.core.height : width,
  );
  const offsetY = sheet.core ? (-(sheet.core.y - rect.y) / rect.height) * height : -height / 2;
  const segments = points.length - 1;
  const filterPadding = ctx.filter === BEAST_PUPPET_FILTER ? 0 : undefined;
  const blended = !ctx.drawSprite && sheet.beam?.blend(frame, Math.min(7, Math.floor(mix * 8)));
  const gpuSamples =
    ctx.drawSprite && !blended ? actionSpriteSamples(sheet, frame, true) : undefined;
  const sample = gpuSamples
    ? undefined
    : blended
      ? { image: blended, x: 0, y: 0 }
      : spriteFrame(sheet.cells ?? sheet, position, true);
  if (!gpuSamples && !sample) return;
  ctx.save();
  if (id.blend) ctx.globalCompositeOperation = id.blend;
  ctx.globalAlpha *= alpha;
  const transform = ctx.getTransform && ctx.setTransform ? ctx.getTransform() : undefined;
  for (let i = 0; i < segments; i++) {
    const a = points[i],
      b = points[i + 1];
    if (!a || !b) continue;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (transform && ctx.setTransform) {
      const cosine = length > 0 ? (b.x - a.x) / length : 1;
      const sine = length > 0 ? (b.y - a.y) / length : 0;
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      // Apply the segment's translation and rotation together, retaining the caller's transform.
      ctx.setTransform(
        transform.a * cosine + transform.c * sine,
        transform.b * cosine + transform.d * sine,
        transform.c * cosine - transform.a * sine,
        transform.d * cosine - transform.b * sine,
        transform.e + transform.a * x + transform.c * y,
        transform.f + transform.b * x + transform.d * y,
      );
    } else {
      ctx.save();
      ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    }
    if (filterPadding !== undefined) {
      ctx.save();
      clipEffectBounds(ctx, -(length + 0.8) / 2, offsetY, length + 0.8, height, filterPadding);
    }
    if (gpuSamples && ctx.drawSprite) {
      const slice = (sample: ActionSpriteSample): ActionSpriteSample => ({
        image: sample.image,
        rect: {
          ...sample.rect,
          x: sample.rect.x + (rect.width * i) / segments,
          width: rect.width / segments,
        },
      });
      ctx.drawSprite(
        slice(gpuSamples[0]),
        slice(gpuSamples[1]),
        sheet.beam ? Math.min(7, Math.floor(mix * 8)) / 8 : mix,
        -(length + 0.8) / 2,
        offsetY,
        length + 0.8,
        height,
      );
    } else if (sample) {
      ctx.drawImage(
        sample.image,
        sample.x + rect.x + (rect.width * i) / segments,
        sample.y + rect.y,
        rect.width / segments,
        rect.height,
        -(length + 0.8) / 2,
        offsetY,
        length + 0.8,
        height,
      );
    }
    if (filterPadding !== undefined) ctx.restore();
    if (!transform) ctx.restore();
  }
  ctx.restore();
}
