import { useContext, useEffect, useMemo, useRef } from 'react';
import type { Technique } from '../../../types/technique';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { stanceVfxLayers, vfxHash } from './techniqueVfx';
import { loadVfxImage } from './vfxImages';
import {
  ensureIdentityArt,
  drawVfxIdentity,
  drawVfxIdentityBody,
  identityHasPass,
} from './vfxRenderer';
import { avatarVfxBounds } from './avatarVfxBounds';
import { requestCombatPaint, cancelCombatPaint } from './combatPaint';

interface Props {
  techniques: readonly Technique[];
  image: string;
  anchorImage?: string;
  front: boolean;
  identity: string;
}
export function CombatStanceVfx({
  techniques,
  image,
  anchorImage = image,
  front,
  identity,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const spriteRef = useRef<HTMLImageElement | undefined>(undefined);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const layers = useMemo(
    () =>
      quality === 'high'
        ? stanceVfxLayers(techniques).filter((layer) => identityHasPass(layer.identity, front))
        : [],
    [techniques, quality, front],
  );
  useEffect(() => {
    if (quality !== 'high' || !layers.length) return;
    let cancelled = false;
    void loadVfxImage(image)
      .then((sprite) => {
        if (!cancelled) spriteRef.current = sprite;
      })
      .catch((error: unknown) => console.error('Combat VFX pose could not load', error));
    return () => {
      cancelled = true;
    };
  }, [image, quality, layers.length]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || quality !== 'high' || !layers.length) return;
    let cancelled = false;
    let frame = 0;
    let width = 0;
    let height = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      width = entry.contentRect.width;
      height = entry.contentRect.height;
    });
    observer.observe(canvas);
    void Promise.all([
      loadVfxImage(anchorImage),
      ensureIdentityArt(layers.map((layer) => layer.identity)),
    ])
      .then(([anchor]) => {
        if (cancelled) return;
        const bounds = avatarVfxBounds(anchor);
        if (!bounds) return;
        const { top, bottom, left, right } = bounds;
        const paint = (now: number) => {
          if (cancelled) return;
          if (width <= 0 || height <= 0) {
            frame = requestCombatPaint(paint);
            return;
          }
          const sprite = spriteRef.current ?? anchor;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const ratio = Math.min(window.devicePixelRatio || 1, 2);
          const backingW = Math.max(1, Math.ceil(width * ratio));
          const backingH = Math.max(1, Math.ceil(height * ratio));
          if (canvas.width !== backingW || canvas.height !== backingH) {
            canvas.width = backingW;
            canvas.height = backingH;
          }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.scale(ratio, ratio);
          // Extra vertical room keeps overhead weather intact. Match object-fit: contain.
          const fit = Math.min(width / 2 / sprite.width, height / 3 / sprite.height);
          const w = sprite.width * fit;
          const h = sprite.height * fit;
          const imageLeft = (width - w) / 2;
          const imageTop = (height - h) / 2;
          const anchorFit = Math.min(width / 2 / anchor.width, height / 3 / anchor.height);
          const feet = (height - anchor.height * anchorFit) / 2 + bottom * anchorFit;
          const center = (width - anchor.width * anchorFit) / 2 + ((left + right) / 2) * anchorFit;
          const actorHeight = (bottom - top) * anchorFit;
          const scale = actorHeight / 90;
          const time = now / 1000;
          for (const layer of layers) {
            ctx.save();
            ctx.globalAlpha = Math.pow(layer.share, 0.72) * (accessibilityMode ? 0.45 : 0.8);
            ctx.translate(center, feet);
            ctx.scale(scale, scale);
            drawVfxIdentityBody(
              ctx,
              layer.identity,
              sprite,
              (imageLeft - center) / scale,
              (imageTop - feet) / scale,
              w / scale,
              h / scale,
              front,
            );
            drawVfxIdentity(ctx, layer.identity, time, vfxHash(identity) % 1000, front);
            ctx.restore();
          }
          frame = requestCombatPaint(paint);
        };
        frame = requestCombatPaint(paint);
      })
      .catch((error: unknown) => console.error('Combat stance VFX could not load', error));
    return () => {
      cancelled = true;
      observer.disconnect();
      cancelCombatPaint(frame);
    };
  }, [layers, anchorImage, front, identity, quality, accessibilityMode]);
  if (quality !== 'high' || !layers.length) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-combat-vfx={front ? 'stance-front' : 'stance-back'}
      style={{
        position: 'absolute',
        left: '-50%',
        top: '-100%',
        width: '200%',
        height: '300%',
        pointerEvents: 'none',
      }}
    />
  );
}
