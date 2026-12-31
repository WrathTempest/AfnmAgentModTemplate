import { ensureVfxSprite } from './choreographyArt';
import { useContext, useLayoutEffect, useRef } from 'react';
import { CombatContext } from '../../../components/contexts/combat/combatContext';
import { VfxContext, type VfxQuality } from '../../../components/contexts/vfx/vfxContext';
import type { CombatVfxCue } from '../../../types/combatVfx';
import type { VfxCast } from '../../../types/vfx';
import { selectTechniqueVfx, vfxHash, type TechniqueVfxSelection } from './techniqueVfx';
import {
  SfxManagerContext,
  type SfxManagerContextProps,
} from '../../../components/audio/AudioManagerContext';
import { createCombatSoundPlan } from './combatAudio';
import { drawVfxAction, ensureActionArt } from './vfxRenderer';
import { COMBAT_VFX_TEMPO_MS } from './techniquePlayback';
import { duelVfxGeometry } from './duelVfxGeometry';
import { useAnimationQueueEffect } from '../useAnimationQueue';
import type { ActionDrawContext } from './actionDrawContext';
import { acquireActionSpriteRenderer, disableActionSpriteRenderer } from './actionSpriteRenderer';
import { choreographyDuration } from './projectileMotion';
interface PlayingEffect {
  effect: VfxCast;
  selection: TechniqueVfxSelection;
  start: number;
  tempo: number;
  scale: number;
  origin: { x: number; y: number };
  quality: VfxQuality;
  accessible: boolean;
}
let canvas: HTMLCanvasElement | undefined;
let frame = 0;
let spriteRenderer: ReturnType<typeof acquireActionSpriteRenderer>;
const playing = new Set<PlayingEffect>();
const preparedActions = new WeakMap<
  CombatVfxCue,
  {
    selections: readonly TechniqueVfxSelection[];
    ready: Promise<void>;
  }
>();
const cueReads = new Map<object, () => void>();
let readFrame = 0;

function cancelCueRead(key: object): void {
  cueReads.delete(key);
  if (!cueReads.size && readFrame) {
    cancelAnimationFrame(readFrame);
    readFrame = 0;
  }
}

function scheduleCueRead(key: object, read: () => void): void {
  cueReads.set(key, read);
  if (readFrame) return;
  readFrame = requestAnimationFrame(() => {
    readFrame = 0;
    const reads = [...cueReads.values()];
    cueReads.clear();
    // All anchors are sampled together, before React commits or bump writes
    // can invalidate layout between the individual buff-stack releases.
    for (const run of reads) run();
  });
}

function paint(now: number) {
  if (!canvas) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.ceil(window.innerWidth * ratio);
  const height = Math.ceil(window.innerHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  for (const item of playing) {
    if (
      (now - item.start) / 1000 >=
      choreographyDuration(item.selection.choreography, item.tempo / 1000)
    )
      playing.delete(item);
  }
  let batched = false;
  let hybrid = false;
  let needsCanvasShadow = false;
  for (const { selection } of playing) {
    if (
      selection.choreography.delivery === 'lightning-bolt' ||
      (selection.choreography.delivery === 'lightning' &&
        selection.choreography.lightning?.glowColour &&
        selection.choreography.lightning.glowColour !== 'transparent')
    ) {
      needsCanvasShadow = true;
      break;
    }
  }
  if (spriteRenderer) {
    const gpuCanvas = spriteRenderer.canvas;
    if (gpuCanvas.width !== width || gpuCanvas.height !== height) {
      gpuCanvas.width = width;
      gpuCanvas.height = height;
    }
    const { renderer } = spriteRenderer;
    try {
      if (needsCanvasShadow) hybrid = drawHybridScene(canvas, spriteRenderer, now, ratio);
      else {
        renderer.commands.reset(ratio);
        drawScene(renderer.commands, now);
        batched = renderer.render(renderer.commands, now);
      }
    } catch (error: unknown) {
      console.warn('Combat sprite batching fell back to canvas', error);
      disableActionSpriteRenderer();
      spriteRenderer = undefined;
    }
  }
  if (spriteRenderer) spriteRenderer.canvas.style.visibility = batched ? 'visible' : 'hidden';
  canvas.style.visibility = batched ? 'hidden' : 'visible';
  if (!batched && !hybrid) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      playing.clear();
      stop();
      return;
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawScene(ctx, now);
  }
  if (playing.size) frame = requestAnimationFrame(paint);
  else stop();
}

function drawScene(ctx: ActionDrawContext, now: number): void {
  for (const item of playing) drawItem(ctx, item, now);
}

function drawItem(ctx: ActionDrawContext, item: PlayingEffect, now: number): void {
  const age = (now - item.start) / item.tempo;
  const textureTime = (now - item.start) / 1000;
  ctx.save();
  ctx.translate(item.origin.x, item.origin.y);
  ctx.scale(item.scale, item.scale);
  ctx.globalAlpha = item.accessible ? 0.58 : 1;
  const accent = item.quality === 'low' || item.accessible;
  ctx.globalAlpha *= Math.pow(item.selection.share, 0.72);
  drawVfxAction(ctx, item.selection, item.effect, age, accent, textureTime);
  ctx.restore();
}

function hasCanvasShadow(item: PlayingEffect): boolean {
  const action = item.selection.choreography;
  return (
    action.delivery === 'lightning-bolt' ||
    (action.delivery === 'lightning' &&
      Boolean(action.lightning?.glowColour && action.lightning.glowColour !== 'transparent'))
  );
}

/** Preserve painter order around authored shadows without rasterising the other sprites. */
function drawHybridScene(
  canvas: HTMLCanvasElement,
  batch: NonNullable<ReturnType<typeof acquireActionSpriteRenderer>>,
  now: number,
  ratio: number,
): boolean {
  let groups = 0;
  let pending = false;
  for (const item of playing) {
    if (hasCanvasShadow(item)) {
      if (pending) groups++;
      pending = false;
    } else pending = true;
  }
  if (pending) groups++;
  // Heavily interleaved mod effects should keep the original single-canvas path.
  if (groups > 4) return false;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.imageSmoothingQuality = 'high';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const { commands } = batch.renderer;
  commands.reset(ratio);
  const flush = (): boolean => {
    if (!commands.length) return true;
    if (!batch.renderer.render(commands, now)) return false;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(batch.canvas, 0, 0);
    ctx.restore();
    commands.reset(ratio);
    return true;
  };
  for (const item of playing) {
    if (hasCanvasShadow(item)) {
      if (!flush()) return false;
      drawItem(ctx, item, now);
    } else drawItem(commands, item, now);
  }
  return flush();
}
function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  canvas?.remove();
  spriteRenderer?.canvas.remove();
  spriteRenderer = undefined;
  canvas = undefined;
}
function start() {
  if (frame) return;
  canvas = document.createElement('canvas');
  canvas.dataset.combatVfx = 'actions';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '1200',
  });
  spriteRenderer = acquireActionSpriteRenderer();
  if (spriteRenderer) {
    const gpuCanvas = spriteRenderer.canvas;
    gpuCanvas.dataset.combatVfx = 'actions-batched';
    gpuCanvas.setAttribute('aria-hidden', 'true');
    gpuCanvas.style.cssText = canvas.style.cssText;
    gpuCanvas.style.visibility = 'hidden';
    document.body.append(gpuCanvas);
  }
  document.body.append(canvas);
  frame = requestAnimationFrame(paint);
}

export interface CombatTechniqueVfxProps {
  cue: CombatVfxCue;
  source: DOMRect;
  target: DOMRect;
  seed: string;
  audioGain?: number;
  projectileDensity?: number;
}
export interface PlaybackOptions extends CombatTechniqueVfxProps {
  speedMult: number;
  quality: VfxQuality;
  accessibilityMode: boolean;
}

export function playTechniqueSound(
  { cue, source, target, seed, speedMult, projectileDensity, audioGain = 1 }: PlaybackOptions,
  { playSfx, playSfxSequence }: SfxManagerContextProps,
  started = performance.now(),
): () => void {
  const pan = (bounds: DOMRect) => ((bounds.x + bounds.width / 2) / window.innerWidth - 0.5) * 1.1;
  const events = createCombatSoundPlan(cue, seed, speedMult, {
    sourcePan: pan(source),
    targetPan: pan(target),
    emitterScale: Math.sqrt(source.height / Math.max(1, window.innerWidth * 0.22)),
    projectileDensity,
  });
  // Rendering may already have advanced past release while bounds were batched.
  // Keep the sound on that same clock. The mixer catches up overdue recordings.
  const elapsed = Math.max(0, (performance.now() - started) / 1000);
  const sequence = events.map((event) => ({
    file: event.clip.file,
    volume: event.volume * audioGain,
    options: { ...event.options, delay: (event.options.delay ?? 0) - elapsed },
  }));
  if (playSfxSequence) {
    const stop = playSfxSequence(sequence, seed);
    return () => {
      if (typeof stop === 'function') stop(true);
    };
  }
  const stops = sequence.map((event) => playSfx(event.file, false, event.volume, event.options));
  return () => {
    for (const stop of stops) if (typeof stop === 'function') stop(true);
  };
}

export function playTechniqueVisual(
  {
    cue,
    source,
    target,
    seed,
    projectileDensity,
    speedMult,
    quality,
    accessibilityMode,
  }: PlaybackOptions,
  started = performance.now(),
): () => void {
  if (quality === 'off') return () => {};
  let cancelled = false;
  const handles: PlayingEffect[] = [];
  let prepared = preparedActions.get(cue);
  if (!prepared) {
    const selections = selectTechniqueVfx(cue);
    prepared = {
      selections,
      ready: Promise.all([
        ensureActionArt(selections),
        ...(cue.modifiers ?? []).flatMap((m) =>
          m.kind === 'material' ? [ensureVfxSprite(m.sprite)] : [],
        ),
      ]).then(() => {}),
    };
    preparedActions.set(cue, prepared);
  }
  const { selections, ready } = prepared;
  if (selections.length)
    void ready
      .then(() => {
        if (cancelled) return;
        for (const [index, selection] of selections.entries()) {
          const castSeed = vfxHash(seed + ':' + index);
          const { origin, destination, scale, projectileScale, sourceSize, targetSize } =
            duelVfxGeometry(source, target, castSeed);
          const item: PlayingEffect = {
            effect: {
              id: castSeed,
              modifiers: cue.modifiers,
              recipient: selection.support || selection.self ? 'self' : 'other',
              x: 0,
              y: 0,
              tx: selection.support || selection.self ? 0 : (destination.x - origin.x) / scale,
              ty: selection.support || selection.self ? 0 : (destination.y - origin.y) / scale,
              sourceSize,
              targetSize,
              projectileScale,
              projectileDensity,
            },
            selection,
            start: started,
            tempo: COMBAT_VFX_TEMPO_MS * Math.max(0.16, speedMult),
            scale,
            origin,
            quality,
            accessible: accessibilityMode,
          };
          playing.add(item);
          handles.push(item);
        }
        start();
      })
      .catch((error: unknown) => {
        preparedActions.delete(cue);
        console.error('Combat VFX could not load', error);
      });
  return () => {
    cancelled = true;
    handles.forEach((handle) => playing.delete(handle));
    if (!playing.size) stop();
  };
}

/** Keep every stack's release and sound, without a React commit for each cue. */
export function useQueuedTechniqueVfx({
  keyBase,
  source,
  target,
  delay,
  emitterId,
  audioGain,
  projectileDensity,
}: {
  keyBase: string[];
  source: DOMRect | (() => DOMRect | undefined);
  target: DOMRect | (() => DOMRect | undefined);
  delay?: number;
  emitterId?: string;
  audioGain?: number;
  projectileDensity?: number;
}): void {
  const { quality, accessibilityMode } = useContext(VfxContext);
  const { speedMult } = useContext(CombatContext);
  const audio = useContext(SfxManagerContext);
  const active = useRef(
    new Map<
      string,
      {
        options: PlaybackOptions;
        started: number;
        stopSound: () => void;
        stopVisual: () => void;
      }
    >(),
  );
  useLayoutEffect(() => {
    for (const item of active.current.values()) {
      item.stopVisual();
      item.stopVisual = playTechniqueVisual(
        { ...item.options, quality, accessibilityMode },
        item.started,
      );
    }
  }, [quality, accessibilityMode]);
  useAnimationQueueEffect(
    [...keyBase, 'vfx'],
    (entries, started) => {
      const ids = new Set(entries.map((entry) => entry.id));
      for (const [id, item] of active.current) {
        if (ids.has(id)) continue;
        item.stopSound();
        item.stopVisual();
        active.current.delete(id);
      }
      cancelCueRead(active);
      const pending = entries.filter((entry) => entry.vfx && !active.current.has(entry.id));
      if (!pending.length) return;
      scheduleCueRead(active, () => {
        const sourceBounds = typeof source === 'function' ? source() : source;
        const targetBounds = typeof target === 'function' ? target() : target;
        if (!sourceBounds || !targetBounds) return;
        for (const entry of pending) {
          if (!entry.vfx) continue;
          const options = {
            cue: entry.vfx,
            seed: emitterId === undefined ? entry.id : `${entry.id}:${emitterId}`,
            source: sourceBounds,
            target: targetBounds,
            speedMult,
            quality,
            accessibilityMode,
            projectileDensity,
            audioGain,
          };
          active.current.set(entry.id, {
            options,
            started,
            stopSound: playTechniqueSound(options, audio, started),
            stopVisual: playTechniqueVisual(options, started),
          });
        }
      });
    },
    delay,
  );
}
