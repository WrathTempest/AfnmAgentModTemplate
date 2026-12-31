import React, { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import type { RenderBounds } from './RenderBounds';
import { useAnimationQueueEffect } from './useAnimationQueue';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';
import { loadVfxImage } from './vfx/vfxImages';
import { requestCombatPaint, cancelCombatPaint } from './vfx/combatPaint';
import { scatterPosition, scatterSprites, type ScatterSprite } from './scatterMotion';

interface BuffScatterProps {
  stacks: number;
  name: string;
  image: string;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
}
interface ScatterLayer {
  canvas: HTMLCanvasElement | null;
  baseline: number;
  width: number;
  height: number;
  frame?: number;
  bounds?: DOMRect;
}
const padding = 12;
const floor = 112;

const ScatterEmitter = React.memo(function ScatterEmitter({
  sprite,
  layer,
  name,
  enemyBounds,
  needsFlip,
  audioGain,
}: Omit<BuffScatterProps, 'stacks' | 'image'> & {
  sprite: ScatterSprite;
  layer: ScatterLayer;
  audioGain: number;
}) {
  const speedMult = useContext(CombatContext).speedMult;
  useAnimationQueueEffect(
    [needsFlip ? 'enemy' : 'player', 'buff', name, 'bump'],
    (entries, started) => {
      if (!entries.length) sprite.bump = undefined;
      else sprite.bump ??= started;
    },
    sprite.delay,
  );
  const source = useCallback(() => {
    if (!layer.canvas) return;
    const time = document.timeline?.currentTime;
    if (typeof time !== 'number' || layer.frame !== time || !layer.bounds) {
      layer.bounds = layer.canvas.getBoundingClientRect();
      layer.frame = typeof time === 'number' ? time : undefined;
    }
    const bounds = layer.bounds;
    const position = scatterPosition(
      sprite,
      performance.now(),
      speedMult,
      window.innerWidth,
      layer.baseline,
    );
    const unit = window.innerWidth / 100;
    const scaleX = bounds.width / (33 * unit + padding * 2);
    const scaleY = bounds.height / (13 * unit + floor + padding);
    return new DOMRect(
      needsFlip
        ? bounds.right - (position.x + padding + position.size) * scaleX
        : bounds.left + (position.x + padding) * scaleX,
      bounds.bottom + (position.y - floor) * scaleY,
      position.size * scaleX,
      position.size * scaleY,
    );
  }, [sprite, layer, needsFlip, speedMult]);
  return (
    <MultiElementAttackComponent
      source={source}
      target={() => enemyBounds.current.technique}
      keyBase={[needsFlip ? 'enemy' : 'player', 'buff', name]}
      delay={sprite.delay}
      emitterId={String(sprite.index)}
      audioGain={audioGain}
      projectileDensity={0.2}
    />
  );
});

/** Retain every stack and release, without a DOM animation tree per sprite. */
const BuffScatter: React.FC<BuffScatterProps> = ({
  stacks,
  name,
  image,
  enemyBounds,
  needsFlip,
}) => {
  const speedMult = useContext(CombatContext).speedMult;
  const sprites = useMemo(() => scatterSprites(name, 25), [name]);
  const live = useRef<ScatterSprite[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const calibrationRef = useRef<HTMLSpanElement>(null);
  const wake = useRef<() => void>(() => {});
  const layer = useMemo<ScatterLayer>(
    () => ({ canvas: null, baseline: 0, width: 1, height: 1 }),
    [],
  );
  const speed = useRef(speedMult);
  useLayoutEffect(() => {
    speed.current = speedMult;
  }, [speedMult]);
  useLayoutEffect(() => {
    const now = performance.now();
    for (const sprite of sprites) {
      if (sprite.index < stacks) {
        if (sprite.born === undefined || sprite.removed !== undefined) sprite.born = now;
        sprite.removed = undefined;
      } else if (sprite.born !== undefined && sprite.removed === undefined) {
        sprite.removed = now;
      }
    }
    live.current = sprites.filter((sprite) => sprite.born !== undefined);
    wake.current();
  }, [sprites, stacks]);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    layer.canvas = canvas;
    let cancelled = false;
    let frame = 0;
    let art: HTMLImageElement | undefined;
    void loadVfxImage(image)
      .then((loaded) => {
        if (!cancelled) art = loaded;
      })
      .catch((error: unknown) => console.error('Scatter buff image could not load', error));
    const observer = new ResizeObserver(([entry]) => {
      // The original inline image leaves a font-dependent baseline below its box.
      // Measure one static sample, shared by every stack, when layout changes.
      layer.baseline = Math.max(0, (entry?.contentRect.height ?? 64) - 64);
      layer.bounds = undefined;
    });
    if (calibrationRef.current) observer.observe(calibrationRef.current);
    const paint = (now: number) => {
      frame = 0;
      if (cancelled) return;
      live.current = live.current.filter(
        (sprite) => sprite.removed === undefined || now - sprite.removed < 250 * speed.current,
      );
      if (!live.current.length) {
        // Zero-stack slots stay mounted for stable ordering. Release their
        // backing surface and stop repainting once their exits have finished.
        canvas.width = canvas.height = 1;
        layer.bounds = undefined;
        return;
      }
      const unit = window.innerWidth / 100;
      layer.width = 33 * unit + padding * 2;
      layer.height = 13 * unit + floor + padding;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.ceil(layer.width * ratio);
      const height = Math.ceil(layer.height * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        layer.bounds = undefined;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(
        width / layer.width,
        0,
        0,
        height / layer.height,
        (padding * width) / layer.width,
        ((layer.height - floor) * height) / layer.height,
      );
      for (const sprite of live.current) {
        const position = scatterPosition(
          sprite,
          now,
          speed.current,
          window.innerWidth,
          layer.baseline,
        );
        if (!art || position.finished || position.size <= 0) continue;
        const { x, y, size } = position;
        const fit = Math.min(size / art.width, size / art.height);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, Math.min((10 * size) / (sprite.size * unit), size / 2));
        ctx.clip();
        ctx.drawImage(
          art,
          x + (size - art.width * fit) / 2,
          y + (size - art.height * fit) / 2,
          art.width * fit,
          art.height * fit,
        );
        ctx.restore();
      }
      frame = requestCombatPaint(paint);
    };
    wake.current = () => {
      if (!cancelled && !frame) frame = requestCombatPaint(paint);
    };
    frame = requestCombatPaint(paint);
    return () => {
      cancelled = true;
      cancelCombatPaint(frame);
      observer.disconnect();
      wake.current = () => {};
      layer.canvas = null;
      layer.bounds = undefined;
    };
  }, [image, layer]);
  return (
    <div aria-hidden="true" style={{ transform: needsFlip ? 'scale3d(-1,1,1)' : undefined }}>
      <span
        ref={calibrationRef}
        style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}
      >
        <span style={{ display: 'inline-block', width: 64, height: 64 }} />
      </span>
      <canvas
        ref={canvasRef}
        data-scatter-layer={name}
        style={{
          position: 'absolute',
          zIndex: 2,
          pointerEvents: 'none',
          left: -padding,
          bottom: -floor,
          width: `calc(33vw + ${padding * 2}px)`,
          height: `calc(13vw + ${floor + padding}px)`,
        }}
      />
      {sprites.slice(0, stacks).map((sprite) => (
        <ScatterEmitter
          key={sprite.index}
          sprite={sprite}
          layer={layer}
          name={name}
          enemyBounds={enemyBounds}
          needsFlip={needsFlip}
          audioGain={1 / Math.sqrt(Math.max(1, Math.min(stacks, sprites.length)))}
        />
      ))}
    </div>
  );
};
export const MemoBuffScatter = React.memo(BuffScatter);
