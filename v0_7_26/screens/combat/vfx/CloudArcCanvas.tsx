import { useContext, useEffect, useRef } from 'react';
import { lightningOrbIdentity } from '../../../data/vfx/identities/lightning-orb';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { drawCloudArc } from './cloudArc';
import { cancelCombatPaint, requestCombatPaint } from './combatPaint';
import { ensureIdentityArt } from './vfxRenderer';

export function CloudArcCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { accessibilityMode, quality } = useContext(VfxContext);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    let closed = false;
    let frame = 0;
    const animate = !accessibilityMode && quality !== 'off';
    const paint = (now: number) => {
      if (closed) return;
      ctx.clearRect(0, 0, 192, 192);
      drawCloudArc(ctx, 96, 96, 172, animate ? now / 1000 : 0);
      if (animate) frame = requestCombatPaint(paint);
    };
    void ensureIdentityArt([lightningOrbIdentity])
      .then(() => paint(0))
      .catch((error: unknown) => console.warn('Combat orb could not load', error));
    return () => {
      closed = true;
      cancelCombatPaint(frame);
    };
  }, [accessibilityMode, quality]);
  return (
    <canvas
      ref={ref}
      width={192}
      height={192}
      aria-hidden="true"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
