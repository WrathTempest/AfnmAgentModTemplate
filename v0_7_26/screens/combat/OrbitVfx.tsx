import { getDropletArt } from './dropletArt';
import { useLayoutEffect, useMemo, useRef } from 'react';
import type { Buff } from '../../types/buff';
import { orbitExtent, orbitPosition, orbitSprites } from './orbitMotion';
import { loadVfxImage } from './vfx/vfxImages';
import { requestCombatPaint, cancelCombatPaint } from './vfx/combatPaint';

const NO_BUFFS: readonly Buff[] = [];
/** Paint all orbits in two retained layers, with no per-frame DOM mutations. */
export function OrbitVfx({
  droplets,
  formationBuffs = NO_BUFFS,
}: {
  droplets: number;
  formationBuffs?: readonly Buff[];
}) {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const clocks = useRef(new Map<string, number>());
  const sprites = useMemo(() => orbitSprites(droplets, formationBuffs), [droplets, formationBuffs]);
  const { width, height } = useMemo(() => orbitExtent(sprites), [sprites]);
  useLayoutEffect(() => {
    const now = performance.now();
    clocks.current = new Map(
      sprites.map((sprite) => [sprite.key, clocks.current.get(sprite.key) ?? now]),
    );
    const backCanvas = back.current;
    const frontCanvas = front.current;
    const backCtx = backCanvas?.getContext('2d');
    const frontCtx = frontCanvas?.getContext('2d');
    if (!backCanvas || !frontCanvas || !backCtx || !frontCtx) return;
    const images = new Map<string, HTMLImageElement>();
    let cancelled = false;
    for (const image of new Set(
      sprites.flatMap((sprite) => (sprite.kind === 'formation' ? [sprite.image] : [])),
    ))
      void loadVfxImage(image)
        .then((art) => {
          if (!cancelled) images.set(image, art);
        })
        .catch((error: unknown) => console.error('Formation orbit image could not load', error));
    let frame = 0;
    const positioned = sprites.map((sprite) => ({ sprite, position: orbitPosition(sprite, 0) }));
    const paint = (time: number) => {
      if (cancelled) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const backingW = Math.ceil(width * ratio);
      const backingH = Math.ceil(height * ratio);
      for (const [canvas, ctx] of [
        [backCanvas, backCtx],
        [frontCanvas, frontCtx],
      ] satisfies [HTMLCanvasElement, CanvasRenderingContext2D][]) {
        if (canvas.width !== backingW || canvas.height !== backingH) {
          canvas.width = backingW;
          canvas.height = backingH;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, backingW, backingH);
        ctx.setTransform(backingW / width, 0, 0, backingH / height, backingW / 2, backingH / 2);
      }
      const glow = sprites.some((sprite) => sprite.kind === 'droplet')
        ? getDropletArt(ratio)
        : undefined;
      for (const entry of positioned)
        entry.position = orbitPosition(
          entry.sprite,
          Math.max(0, time - (clocks.current.get(entry.sprite.key) ?? now)),
        );
      for (const depth of [1, 2, 3]) {
        const ctx = depth === 3 ? frontCtx : backCtx;
        for (const { sprite, position } of positioned) {
          if (position.depth !== depth) continue;
          if (sprite.kind === 'droplet') {
            if (glow) ctx.drawImage(glow, position.x - 45, position.y - 45, 90, 90);
          } else {
            const image = images.get(sprite.image);
            if (!image || !image.width || !image.height) continue;
            const scale = Math.min(75 / image.width, 75 / image.height) * Math.abs(sprite.scale);
            const w = image.width * scale;
            const h = image.height * scale;
            ctx.save();
            ctx.translate(position.x, position.y);
            if (position.angle !== undefined) ctx.rotate(position.angle);
            if (sprite.scale < 0) ctx.scale(-1, -1);
            ctx.drawImage(image, -w / 2, -h / 2, w, h);
            ctx.restore();
          }
        }
      }
      frame = requestCombatPaint(paint);
    };
    frame = requestCombatPaint(paint);
    return () => {
      cancelled = true;
      cancelCombatPaint(frame);
    };
  }, [sprites, width, height]);
  if (!sprites.length) return null;
  const style = {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width,
    height,
    pointerEvents: 'none',
  } satisfies React.CSSProperties;
  return (
    <>
      <canvas
        ref={back}
        aria-hidden="true"
        data-orbit-layer="back"
        style={{ ...style, zIndex: 1 }}
      />
      <canvas
        ref={front}
        aria-hidden="true"
        data-orbit-layer="front"
        style={{ ...style, zIndex: 3 }}
      />
    </>
  );
}
