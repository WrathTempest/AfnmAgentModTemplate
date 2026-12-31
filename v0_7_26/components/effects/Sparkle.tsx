import Prando from 'prando';
import React, { useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import GlowField, { GlowBlob } from './GlowField';
import TwinkleStars from './TwinkleStars';

// orange, rgb(255,165,0).
const ORANGE: [number, number, number] = [1, 0.647, 0];

// The old bubble was a solid orange disc blurred by this many px.
const BUBBLE_BLUR = 80;

const Sparkle: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [bubbles, setBubbles] = useState<GlowBlob[]>([]);

  const getStarCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 15;
      case 'medium':
        return 30;
      case 'high':
        return 50;
    }
  };

  useEffect(() => {
    const createBubbles = (): GlowBlob[] => {
      if (vfxQuality !== 'high') {
        return [];
      }

      const output: GlowBlob[] = [];

      const w = window.innerWidth;
      const h = window.innerHeight;

      const w2 = w * 0.5;
      const h2 = h * 0.5;

      const rnd = new Prando();
      const steps = 40;
      const angleStep = 360 / steps;
      for (let i = 0; i < steps; i++) {
        const size = rnd.nextInt(50, 75);
        const angle = angleStep * i + rnd.next(0, angleStep);
        const radians = angle * (Math.PI / 180);
        const x = Math.cos(radians) * w + w2;
        const y = Math.sin(radians) * h + h2;

        const scale = rnd.next(1, 2);

        // The old element was a `size`-wide orange disc (radius size/2) blurred
        // by BUBBLE_BLUR. A small disc under a big blur is a faint, wide haze:
        // peak alpha = the disc's energy spread over the gaussian.
        const r0 = size * 0.5;
        const peakAlpha = (r0 * r0) / (2 * BUBBLE_BLUR * BUBBLE_BLUR);

        output.push({
          start: [w2, h2],
          end: [x, y],
          sigma: BUBBLE_BLUR,
          color: ORANGE,
          alpha: peakAlpha,
          scaleStart: 1,
          scaleEnd: scale,
          durationSec: rnd.next(5, 15),
          phase: rnd.next(3, 16) / 16,
        });
      }

      return output;
    };

    setBubbles(createBubbles());

    const handleResize = () => {
      setBubbles(createBubbles());
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      setBubbles([]);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return (
    <>
      <TwinkleStars count={getStarCount()} size={4} color="#ffde82" />
      {bubbles.length > 0 && <GlowField blobs={bubbles} blend="normal" fade />}
    </>
  );
};

const MemoSparkle = React.memo(Sparkle);
export default MemoSparkle;
