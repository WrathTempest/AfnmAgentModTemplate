import { drawAnnihilation } from './annihilation';
import { combatDrawSource } from './combatBitmap';
import { GHOSTLY_EFFECTS } from '../ghostlyEffect';
import { clipEffectBounds } from './clipEffectBounds';
import type { ActionDrawContext } from './actionDrawContext';
import { acquireActionSpriteRenderer, clearActionSpriteRenderer } from './actionSpriteRenderer';
import type { VfxCast, VfxIdentity, VfxSprite } from '../../../types/vfx';
import type { TechniqueVfxSelection } from './techniqueVfx';
import { drawActionChoreography } from './actionChoreographyRenderer';
import { isSelfVfxCast } from './choreographyMotion';
import { drawSequenceChoreography } from './sequenceChoreography';
import { drawSignatureImpact } from './signatureImpact';
import { beamHeight, withBeamHeightLimit } from './beamSizing';
import {
  drawChoreographyMaterial,
  drawChoreographyRibbon,
  choreographySheet,
  ensureChoreographyArt,
  ensureVfxSprite,
  clearChoreographyArt,
  type ChoreographySheet,
} from './choreographyArt';
import { clearVfxImages } from './vfxImages';

export async function ensureActionArt(
  selections: readonly TechniqueVfxSelection[],
  maxTextureSize?: number,
) {
  await Promise.all(selections.map((selection) => ensureChoreographyArt(selection.choreography)));
  const images = new Set<HTMLImageElement | HTMLCanvasElement>();
  for (const { choreography } of selections) {
    for (const sprite of [
      choreography.impact,
      choreography.material,
      choreography.trail,
      choreography.material?.trail,
      choreography.sequence?.sprite,
      choreography.sequence?.secondary,
      ...(choreography.sequence?.layers?.map((layer) => layer.sprite) ?? []),
    ]) {
      const sheet = sprite && choreographySheet(sprite);
      if (sheet) for (const image of sheet.cells ?? [sheet.image]) images.add(image);
    }
  }
  // ImageBitmap preparation keeps source conversion out of the first draw's
  // synchronous texImage2D call. Native drawing keeps using the original art.
  if (images.size)
    await acquireActionSpriteRenderer()?.renderer.prepareSources([...images], maxTextureSize);
}
/** The empty side needs neither a backing canvas nor a repaint loop. */
export function identityHasPass(identity: VfxIdentity, front: boolean): boolean {
  return (
    identity.layers.some((layer) => (layer.layer === 'front') === front) ||
    Boolean(
      front ? identity.body : identity.outline || (identity.ribbons && identity.ribbons.count > 0),
    ) ||
    Boolean(
      identity.particles && identity.particles.count > 0 && identity.particles.sprites.length > 0,
    )
  );
}

export async function ensureIdentityArt(identities: readonly VfxIdentity[]) {
  const sprites = new Set<VfxSprite>();
  for (const identity of identities) {
    for (const layer of identity.layers) sprites.add(layer.sprite);
    for (const sprite of identity.particles?.sprites ?? []) sprites.add(sprite);
    if (identity.body) sprites.add(identity.body.sprite);
    if (identity.ribbons) sprites.add(identity.ribbons.sprite);
  }
  await Promise.all([...sprites].map(ensureVfxSprite));
}

export function drawVfxAction(
  ctx: ActionDrawContext,
  selection: TechniqueVfxSelection,
  cast: VfxCast,
  age: number,
  accent: boolean,
  realTime = age,
) {
  if (selection.choreography.sequence?.kind === 'annihilation') {
    if (!cast.groundDrawn) drawAnnihilation(ctx, selection.choreography, cast, age, 'ground');
    drawAnnihilation(ctx, selection.choreography, cast, age, 'orb');
    return;
  }
  withBeamHeightLimit(ctx, cast.beamHeight ?? 90, () =>
    drawAction(ctx, selection, cast, age, accent, realTime),
  );
}

function drawAction(
  ctx: ActionDrawContext,
  selection: TechniqueVfxSelection,
  cast: VfxCast,
  age: number,
  accent: boolean,
  realTime: number,
) {
  const action = selection.choreography;
  if (
    selection.hideSupportParticle &&
    action.delivery === 'support' &&
    !action.sequence &&
    !action.punch
  )
    return;
  const sprite = selection.action.impact;
  const family = (
    phase: number,
    x: number,
    y: number,
    width: number,
    height: number,
    angle = 0,
    alpha = 1,
  ) => {
    if (action.punch) return;
    drawChoreographyMaterial(
      ctx,
      sprite,
      (phase / 5) * (sprite.frames - 1),
      x,
      y,
      width * (sprite.visualScale ?? 1),
      height * (sprite.visualScale ?? 1),
      angle,
      alpha,
      false,
      false,
    );
  };
  if (cast.impactOnly) {
    if (cast.contact === false) return;
    const after = age - action.charge - action.travel;
    if (after < 0) return;
    if (action.punch) {
      drawSignatureImpact(ctx, action, cast, age);
    } else if (after < 0.3) {
      const progress = after / 0.3;
      const size = action.impactSize ?? action.size;
      family(progress * 5, cast.tx, cast.ty, size, size, 0, 1 - progress);
    }
    return;
  }
  if (
    isSelfVfxCast(cast) &&
    (selection.support || selection.self || action.delivery === 'support')
  ) {
    if (drawSequenceChoreography(ctx, action, cast, age, family, accent)) {
      drawSignatureImpact(ctx, action, cast, age);
      return;
    }
    // Several prophecy marks can trigger on the same bearer during one technique.
    const bindingTrigger = selection.self && action.delivery === 'binding';
    const duration = bindingTrigger ? Math.min(action.duration, 0.35) : action.duration;
    const p = Math.max(0, Math.min(1, age / duration));
    const size = action.size * (bindingTrigger ? 0.55 : 1);
    const alpha = Math.min(1, age * 9) * Math.min(1, (1 - p) * 6) * (bindingTrigger ? 0.45 : 1);
    family(
      p * (action.impact.frames - 1),
      cast.x,
      cast.y - Math.sin(p * Math.PI) * 8,
      size * 1.1,
      size * 1.35,
      0,
      alpha,
    );
    if (cast.modifiers?.some((modifier) => modifier.kind === 'echo'))
      family(
        p * (action.impact.frames - 1),
        cast.x - 4,
        cast.y - 6,
        size * 1.1,
        size * 1.35,
        0,
        alpha * 0.2,
      );
    drawSignatureImpact(ctx, action, cast, age);
    return;
  }
  drawActionChoreography(ctx, action, cast, age, selection.strength, accent, family, realTime);
  drawSignatureImpact(ctx, action, cast, age);
  if (!selection.support && !selection.self) {
    const contact = action.charge + action.travel;
    const p = Math.max(0, Math.min(1, (age - action.charge) / Math.max(0.01, action.travel)));
    const after = age - contact;
    if (age >= action.charge && after < 0.16) {
      for (const modifier of cast.modifiers ?? []) {
        if (modifier.kind !== 'material') continue;
        const drive = p * p;
        const edge = modifier.position === 'edge';
        drawChoreographyMaterial(
          ctx,
          modifier.sprite,
          0,
          cast.x + (cast.tx - cast.x) * drive,
          cast.y + (cast.ty - cast.y) * drive - (edge ? 4 : 0),
          edge ? 24 : 15,
          edge ? 11 : 15,
          Math.atan2(cast.ty - cast.y, cast.tx - cast.x),
          (modifier.alpha ?? 0.35) *
            Math.min(1, (age - action.charge) * 30) *
            Math.min(1, (0.16 - after) * 12),
          false,
          false,
        );
      }
    }
  }
  if (cast.modifiers?.some((modifier) => modifier.kind === 'echo')) {
    ctx.save();
    ctx.translate(-4, -6);
    ctx.globalAlpha *= 0.2;
    // The echo overlays the same stroke, with no extra contact or delayed replay.
    drawActionChoreography(ctx, action, cast, age, selection.strength, true, () => {}, realTime);
    ctx.restore();
  }
}

let outlines = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>();
interface OutlineMask {
  image: HTMLCanvasElement;
  paddingX: number;
  paddingY: number;
  sourceWidth: number;
  sourceHeight: number;
}
let outlineMasks = new WeakMap<HTMLImageElement, Map<string, OutlineMask>>();
function silhouette(image: HTMLImageElement, colour: string, width: number, height: number) {
  let variants = outlines.get(image);
  if (!variants) {
    variants = new Map();
    outlines.set(image, variants);
  }
  const key = `${colour}:${width}:${height}`;
  let canvas = variants.get(key);
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(combatDrawSource(image), 0, 0, width, height);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  variants.set(key, canvas);
  return canvas;
}
function outlineMask(
  image: HTMLImageElement,
  colour: string,
  thickness: number,
  width: number,
  height: number,
  sourceWidth: number,
  sourceHeight: number,
): OutlineMask | undefined {
  // Breathing changes the drawn dimensions every frame. Quarter-pixel mask
  // buckets retain subpixel outline detail without generating a new bitmap.
  const radiusX = Math.round((thickness * sourceWidth * 4) / width) / 4;
  const radiusY = Math.round((thickness * sourceHeight * 4) / height) / 4;
  const key = `${colour}:${sourceWidth}:${sourceHeight}:${radiusX}:${radiusY}`;
  let variants = outlineMasks.get(image);
  if (!variants) {
    variants = new Map();
    outlineMasks.set(image, variants);
  }
  const cached = variants.get(key);
  if (cached) {
    variants.delete(key);
    variants.set(key, cached);
    return cached;
  }
  const mask = silhouette(image, colour, sourceWidth, sourceHeight);
  if (!mask) return;
  const paddingX = Math.ceil(radiusX) + 2;
  const paddingY = Math.ceil(radiusY) + 2;
  const canvas = document.createElement('canvas');
  canvas.width = sourceWidth + paddingX * 2;
  canvas.height = sourceHeight + paddingY * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.drawImage(mask, paddingX + Math.cos(angle) * radiusX, paddingY + Math.sin(angle) * radiusY);
  }
  const result = { image: canvas, paddingX, paddingY, sourceWidth, sourceHeight };
  variants.set(key, result);
  if (variants.size > 8) {
    const oldest = variants.keys().next();
    if (!oldest.done) variants.delete(oldest.value);
  }
  return result;
}
let bodies = new WeakMap<HTMLImageElement, WeakMap<ChoreographySheet, HTMLCanvasElement>>();
type IdentityRibbons = NonNullable<VfxIdentity['ribbons']>;
interface RibbonArtwork {
  time: number;
  reads: number;
  shared: boolean;
  painted: boolean;
  canvas?: HTMLCanvasElement;
}
let ribbonArtwork = new WeakMap<IdentityRibbons, Map<string, RibbonArtwork>>();

function paintIdentityRibbons(
  ctx: CanvasRenderingContext2D,
  ribbons: IdentityRibbons,
  time: number,
  seed: number,
): void {
  ctx.save();
  if (Object.values(GHOSTLY_EFFECTS).some((effect) => effect.filter === ctx.filter)) {
    const sheet = choreographySheet(ribbons.sprite);
    if (sheet) {
      const height = beamHeight(
        ctx,
        ribbons.sprite,
        sheet.core ? (ribbons.width * sheet.content.height) / sheet.core.height : ribbons.width,
      );
      const offset = sheet.core
        ? (-(sheet.core.y - sheet.content.y) / sheet.content.height) * height
        : -height / 2;
      const edge = Math.max(Math.abs(offset), Math.abs(offset + height)) + 2;
      clipEffectBounds(
        ctx,
        -Math.abs(ribbons.radius) - edge,
        Math.min(0, -ribbons.height) - edge,
        Math.abs(ribbons.radius) * 2 + edge * 2,
        Math.abs(ribbons.height) + edge * 2,
        30,
      );
    }
  }
  for (let i = 0; i < ribbons.count; i++) {
    const points = Array.from({ length: 25 }, (_, index) => {
      const p = index / 24,
        turn = p * Math.PI * ribbons.waves + time * ribbons.speed + i * 2.1;
      return { x: Math.sin(turn) * ribbons.radius, y: -p * ribbons.height };
    });
    drawChoreographyRibbon(
      ctx,
      ribbons.sprite,
      points,
      ribbons.width,
      time * 2 + seed,
      ribbons.alpha,
    );
  }
  ctx.restore();
}

function drawSpectralIdentityRibbons(
  ctx: CanvasRenderingContext2D,
  ribbons: IdentityRibbons,
  time: number,
  seed: number,
): boolean {
  if (
    !Object.values(GHOSTLY_EFFECTS).some((effect) => effect.filter === ctx.filter) ||
    ctx.globalCompositeOperation !== 'source-over' ||
    (ribbons.sprite.blend !== undefined && ribbons.sprite.blend !== 'source-over') ||
    ctx.shadowBlur !== 0 ||
    (ctx.shadowColor !== 'transparent' && ctx.shadowColor !== 'rgba(0, 0, 0, 0)')
  )
    return false;
  const sheet = choreographySheet(ribbons.sprite);
  if (!sheet || ribbons.count <= 0) return false;
  const { a, b, c, d, e, f } = ctx.getTransform();
  const height = beamHeight(
    ctx,
    ribbons.sprite,
    sheet.core ? (ribbons.width * sheet.content.height) / sheet.core.height : ribbons.width,
  );
  const offset = sheet.core
    ? (-(sheet.core.y - sheet.content.y) / sheet.content.height) * height
    : -height / 2;
  const edge = Math.max(Math.abs(offset), Math.abs(offset + height)) + 2;
  const x = -Math.abs(ribbons.radius) - edge;
  const y = Math.min(0, -ribbons.height) - edge;
  const w = Math.abs(ribbons.radius) * 2 + edge * 2;
  const h = Math.abs(ribbons.height) + edge * 2;
  const left = Math.floor(a * x + c * y + e + Math.min(0, a * w) + Math.min(0, c * h) - 32);
  const top = Math.floor(b * x + d * y + f + Math.min(0, b * w) + Math.min(0, d * h) - 32);
  const width = Math.ceil(Math.abs(a * w) + Math.abs(c * h) + 65);
  const canvasHeight = Math.ceil(Math.abs(b * w) + Math.abs(d * h) + 65);
  if (width * canvasHeight > 1024 * 1024) return false;
  const phase = ((seed % sheet.frames) + sheet.frames) % sheet.frames;
  const key = JSON.stringify([
    'spectral',
    a,
    b,
    c,
    d,
    e - left,
    f - top,
    width,
    canvasHeight,
    phase,
    ctx.globalAlpha,
    ctx.filter,
    ctx.imageSmoothingEnabled,
    ctx.imageSmoothingQuality,
  ]);
  let variants = ribbonArtwork.get(ribbons);
  if (!variants) {
    variants = new Map();
    ribbonArtwork.set(ribbons, variants);
  }
  let entry = variants.get(key);
  if (!entry) entry = { time, reads: 0, shared: false, painted: false };
  if (entry.time !== time) {
    entry.time = time;
    entry.painted = false;
  }
  variants.delete(key);
  variants.set(key, entry);
  if (!entry.painted) {
    const canvas = (entry.canvas ??= document.createElement('canvas'));
    if (canvas.width !== width || canvas.height !== canvasHeight) {
      canvas.width = width;
      canvas.height = canvasHeight;
    }
    const layer = canvas.getContext('2d');
    if (!layer) return false;
    layer.setTransform(1, 0, 0, 1, 0, 0);
    layer.clearRect(0, 0, width, canvasHeight);
    layer.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
    layer.imageSmoothingQuality = ctx.imageSmoothingQuality;
    layer.globalAlpha = ctx.globalAlpha;
    layer.filter = ctx.filter;
    layer.setTransform(a, b, c, d, e - left, f - top);
    // Preserve filtering and opacity on each segment before compositing the group.
    paintIdentityRibbons(layer, ribbons, time, seed);
    entry.painted = true;
    let bytes = [...variants.values()].reduce(
      (total, value) => total + (value.canvas ? value.canvas.width * value.canvas.height * 4 : 0),
      0,
    );
    for (const [oldKey, value] of variants) {
      if (variants.size <= 32 && bytes <= 8 * 1024 * 1024) break;
      if (value === entry) continue;
      if (value.canvas) bytes -= value.canvas.width * value.canvas.height * 4;
      variants.delete(oldKey);
    }
  }
  if (!entry.canvas) return false;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.filter = 'none';
  ctx.drawImage(entry.canvas, left, top);
  ctx.restore();
  return true;
}

function drawSharedIdentityRibbons(
  ctx: CanvasRenderingContext2D,
  ribbons: IdentityRibbons,
  time: number,
  seed: number,
): boolean {
  if (
    ctx.globalAlpha !== 1 ||
    ctx.globalCompositeOperation !== 'source-over' ||
    (ribbons.sprite.blend !== undefined && ribbons.sprite.blend !== 'source-over') ||
    ctx.filter !== 'none' ||
    ctx.shadowBlur !== 0 ||
    !ctx.imageSmoothingEnabled ||
    (ctx.shadowColor !== 'transparent' && ctx.shadowColor !== 'rgba(0, 0, 0, 0)')
  )
    return false;
  const sheet = choreographySheet(ribbons.sprite);
  if (!sheet || ribbons.count <= 0) return false;
  const transform = ctx.getTransform();
  // Supersampling retains the fine painted texture when the prepared curve is positioned subpixel.
  const scaleX = Math.hypot(transform.a, transform.b) * 4;
  const scaleY = Math.hypot(transform.c, transform.d) * 4;
  if (scaleX <= 0 || scaleY <= 0) return false;
  const stripHeight = sheet.core
    ? (ribbons.width * sheet.content.height) / sheet.core.height
    : ribbons.width;
  const offset = sheet.core
    ? (-(sheet.core.y - sheet.content.y) / sheet.content.height) * stripHeight
    : -stripHeight / 2;
  const padding = Math.max(Math.abs(offset), Math.abs(offset + stripHeight)) + 2;
  const left = -Math.abs(ribbons.radius) - padding;
  const top = -Math.max(0, ribbons.height) - padding;
  const width = Math.ceil((Math.abs(ribbons.radius) * 2 + padding * 2) * scaleX);
  const height = Math.ceil((Math.abs(ribbons.height) + padding * 2) * scaleY);
  if (width * height > 1024 * 1024) return false;
  const phase = ((seed % sheet.frames) + sheet.frames) % sheet.frames;
  const key = `${scaleX}:${scaleY}:${phase}`;
  let variants = ribbonArtwork.get(ribbons);
  if (!variants) {
    variants = new Map();
    ribbonArtwork.set(ribbons, variants);
  }
  let entry = variants.get(key);
  if (!entry) entry = { time, reads: 0, shared: false, painted: false };
  if (entry.time !== time) {
    entry.shared = entry.reads > 1;
    entry.reads = 0;
    entry.painted = false;
    entry.time = time;
  }
  entry.reads++;
  variants.delete(key);
  variants.set(key, entry);
  if (variants.size > 32) {
    const oldest = variants.keys().next();
    if (!oldest.done) variants.delete(oldest.value);
  }
  // A solitary ribbon keeps its direct path. Only repeated drawings prepare an intermediate image.
  if (!entry.shared && entry.reads < 2) return false;
  if (!entry.painted) {
    const canvas = (entry.canvas ??= document.createElement('canvas'));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const layer = canvas.getContext('2d');
    if (!layer) return false;
    layer.setTransform(1, 0, 0, 1, 0, 0);
    layer.clearRect(0, 0, width, height);
    layer.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
    layer.imageSmoothingQuality = ctx.imageSmoothingQuality;
    layer.setTransform(scaleX, 0, 0, scaleY, -left * scaleX, -top * scaleY);
    paintIdentityRibbons(layer, ribbons, time, seed);
    entry.painted = true;
    let bytes = [...variants.values()].reduce(
      (total, variant) =>
        total + (variant.canvas ? variant.canvas.width * variant.canvas.height * 4 : 0),
      0,
    );
    for (const [oldKey, variant] of variants) {
      if (variants.size <= 32 && bytes <= 8 * 1024 * 1024) break;
      if (variant === entry) continue;
      if (variant.canvas) bytes -= variant.canvas.width * variant.canvas.height * 4;
      variants.delete(oldKey);
    }
  }
  if (!entry.canvas) return false;
  ctx.drawImage(entry.canvas, left, top, width / scaleX, height / scaleY);
  return true;
}

let resourceOwners = 0;
let releaseTimer: ReturnType<typeof setTimeout> | undefined;

/** Share prepared art while combat screens overlap, then release all derived surfaces. */
export function retainCombatVfxResources(releaseDelay = 0): () => void {
  if (releaseTimer !== undefined) {
    clearTimeout(releaseTimer);
    releaseTimer = undefined;
  }
  resourceOwners++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--resourceOwners) return;
    const clear = () => {
      releaseTimer = undefined;
      clearChoreographyArt();
      clearVfxImages();
      clearActionSpriteRenderer();
      outlines = new WeakMap();
      outlineMasks = new WeakMap();
      bodies = new WeakMap();
      ribbonArtwork = new WeakMap();
    };
    if (releaseDelay > 0) releaseTimer = setTimeout(clear, releaseDelay);
    else clear();
  };
}
export function drawVfxIdentityBody(
  ctx: CanvasRenderingContext2D,
  identity: VfxIdentity,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  front: boolean,
) {
  if (front ? !identity.body : !identity.outline) return;
  const transform = ctx.getTransform();
  const pixels = Math.max(
    Math.abs(width) * Math.hypot(transform.a, transform.b),
    Math.abs(height) * Math.hypot(transform.c, transform.d),
  );
  // Keep two mask pixels per display pixel. Stable buckets avoid reallocating
  // masks as the portrait breathes, while zooming can still use the full source.
  const resolution = Math.max(64, 2 ** Math.ceil(Math.log2(Math.max(1, pixels * 2))));
  const scale = Math.min(1, resolution / Math.max(image.width, image.height));
  const sourceWidth = Math.max(1, Math.ceil(image.width * scale));
  const sourceHeight = Math.max(1, Math.ceil(image.height * scale));
  if (!front && identity.outline) {
    const outline = identity.outline;
    const mask = outlineMask(
      image,
      outline.colour,
      outline.thickness,
      width,
      height,
      sourceWidth,
      sourceHeight,
    );
    if (mask) {
      ctx.save();
      ctx.globalAlpha *= outline.alpha;
      const paddingX = (mask.paddingX * width) / mask.sourceWidth;
      const paddingY = (mask.paddingY * height) / mask.sourceHeight;
      // Build the silhouette at full opacity, then composite its outline once.
      ctx.drawImage(
        mask.image,
        x - paddingX,
        y - paddingY,
        width + paddingX * 2,
        height + paddingY * 2,
      );
      ctx.restore();
    }
  }
  if (!front || !identity.body) return;
  const sheet = choreographySheet(identity.body.sprite);
  if (!sheet) return;
  let variants = bodies.get(image);
  if (!variants) {
    variants = new WeakMap();
    bodies.set(image, variants);
  }
  let canvas = variants.get(sheet);
  if (!canvas || canvas.width < sourceWidth || canvas.height < sourceHeight) {
    canvas ??= document.createElement('canvas');
    canvas.width = sourceWidth;
    canvas.height = sourceHeight;
    const body = canvas.getContext('2d');
    if (!body) return;
    body.imageSmoothingQuality = 'high';
    body.translate(sourceWidth / 2, sourceHeight / 2);
    drawChoreographyMaterial(
      body,
      identity.body.sprite,
      0,
      0,
      0,
      sourceWidth * 0.8,
      sourceHeight * 0.9,
    );
    body.setTransform(1, 0, 0, 1, 0, 0);
    body.globalCompositeOperation = 'destination-in';
    body.drawImage(combatDrawSource(image), 0, 0, sourceWidth, sourceHeight);
    variants.set(sheet, canvas);
  }
  ctx.save();
  // Advanced blend modes otherwise inherit the whole battlefield's clip.
  // Keep their destination read and temporary surface inside the portrait.
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.globalAlpha *= identity.body.alpha;
  ctx.globalCompositeOperation = identity.body.blend ?? 'source-over';
  ctx.drawImage(canvas, x, y, width, height);
  ctx.restore();
}

export function drawVfxIdentity(
  ctx: CanvasRenderingContext2D,
  identity: VfxIdentity,
  time: number,
  seed: number,
  front: boolean,
) {
  for (const layer of identity.layers) {
    if ((layer.layer === 'front') !== front) continue;
    const phase = time * (layer.speed ?? 0.65) + seed * 0.51 + (layer.phase ?? 0);
    let frame = layer.loop
      ? time * (layer.sprite.framesPerSecond ?? 5.5) + seed
      : (layer.frame ?? 0);
    if (layer.frameDurations?.length) {
      const durations = layer.frameDurations;
      const period = durations.reduce((sum, value) => sum + value, 0);
      let age = (time + seed * 0.61) % period,
        index = 0;
      while (index < durations.length - 1 && age >= durations[index]) age -= durations[index++];
      const duration = durations[index],
        fade = Math.min(layer.blendDuration ?? 0.32, duration * 0.75);
      const p = Math.max(0, Math.min(1, (age - duration + fade) / fade));
      frame = index + p * p * (3 - 2 * p);
    }
    const sheet = choreographySheet(layer.sprite);
    const width = layer.scale && sheet ? sheet.frameWidth * layer.scale : layer.width;
    const height = layer.scale && sheet ? sheet.frameHeight * layer.scale : layer.height;
    ctx.save();
    if (layer.blend) ctx.globalCompositeOperation = layer.blend;
    drawChoreographyMaterial(
      ctx,
      layer.sprite,
      frame,
      layer.x,
      layer.y + Math.sin(phase) * (layer.drift ?? 0),
      width,
      height,
      (layer.angle ?? 0) + time * (layer.rotationSpeed ?? 0) + Math.sin(phase) * (layer.sway ?? 0),
      layer.alpha ?? 0.9,
      false,
      layer.loop,
    );
    ctx.restore();
  }
  const ribbons = identity.ribbons;
  if (ribbons && !front) {
    if (
      !drawSpectralIdentityRibbons(ctx, ribbons, time, seed) &&
      !drawSharedIdentityRibbons(ctx, ribbons, time, seed)
    )
      paintIdentityRibbons(ctx, ribbons, time, seed);
  }
  const particles = identity.particles;
  if (!particles?.sprites.length) return;
  for (let i = 0; i < particles.count; i++) {
    const offset = Math.sin((seed + i) * 12.9898) * 43758.5453;
    const random = offset - Math.floor(offset);
    const age = time * particles.speed + i * 0.37 + random * 3;
    const life = age - Math.floor(age);
    const turn = age * (2.2 + random) + i * 2.4;
    const depth = Math.cos(turn);
    if (depth >= 0 !== front) continue;
    const sprite = particles.sprites[i % particles.sprites.length];
    if (!sprite) continue;
    const size = particles.size * (0.65 + random * 0.7);
    drawChoreographyMaterial(
      ctx,
      sprite,
      0,
      Math.sin(turn) * particles.width * (0.65 + random * 0.35),
      -life * particles.height,
      size * (0.3 + Math.abs(Math.cos(age * 3 + i)) * 0.7),
      size,
      turn * 0.35 + random * 2,
      Math.min(1, life * 8, (1 - life) * 8) * particles.alpha,
    );
  }
}
