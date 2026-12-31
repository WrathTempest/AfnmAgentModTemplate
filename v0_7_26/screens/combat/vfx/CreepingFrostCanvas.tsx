import { useContext, useEffect, useRef } from 'react';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { frostEruption } from '../../../data/vfx/materials/frost-eruption';
import { avatarVfxBounds } from './avatarVfxBounds';
import { cancelCombatPaint, requestCombatPaint } from './combatPaint';
import { drawCreepingFrost } from './creepingFrost';
import { loadVfxImage } from './vfxImages';

export function CreepingFrostCanvas({ portrait, stacks }: { portrait: string; stacks: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const start = useRef<number | undefined>(undefined);
  const { accessibilityMode } = useContext(VfxContext);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let closed = false;
    let frame = 0;
    void Promise.all([loadVfxImage(portrait), loadVfxImage(frostEruption.image)])
      .then(([pose, sheet]) => {
        if (closed) return;
        const bounds = avatarVfxBounds(pose);
        if (!bounds) return;
        const scale = 384 / Math.max(pose.width, pose.height);
        canvas.width = Math.max(1, Math.round(pose.width * scale));
        canvas.height = Math.max(1, Math.round(pose.height * scale));
        const box = {
          x: bounds.left * scale,
          y: bounds.top * scale,
          width: (bounds.right - bounds.left + 1) * scale,
          height: (bounds.bottom - bounds.top + 1) * scale,
        };
        const paint = (now: number) => {
          start.current ??= now;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          drawCreepingFrost(
            ctx,
            sheet,
            box,
            stacks,
            accessibilityMode ? 2 : (now - start.current) / 1000,
          );
          if (!accessibilityMode) frame = requestCombatPaint(paint);
        };
        paint(performance.now());
      })
      .catch((error: unknown) => console.warn('Creeping Frost artwork could not load', error));
    return () => {
      closed = true;
      cancelCombatPaint(frame);
    };
  }, [portrait, stacks, accessibilityMode]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        pointerEvents: 'none',
      }}
    />
  );
}
