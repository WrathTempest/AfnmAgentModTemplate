import Prando from 'prando';
import React, { useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import GlowField, { GlowBlob } from './GlowField';

/** Convert HSL (h in degrees, s/l in 0..1) to 0..1 RGB. */
const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = l - c / 2;
  return [r + m, g + m, b + m];
};

const Chromatic: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [blobs, setBlobs] = useState<GlowBlob[]>([]);

  const getQualityCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 20;
      case 'medium':
        return 40;
      case 'high':
        return 60;
    }
  };

  useEffect(() => {
    const createParticles = (): GlowBlob[] => {
      const rng = new Prando();
      const dustCount = getQualityCount();
      const output: GlowBlob[] = [];

      for (let i = 0; i < dustCount; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        const x1 = rng.next(0, w);
        const x3 = rng.next(0, w);
        const y1 = rng.next(0, h);
        const y3 = rng.next(0, h);

        const d = rng.next(0.6, 1);
        const size = rng.next(150, 250);
        const hue = rng.next(0, 360);
        const lightness = rng.next(0.6, 0.8);
        const colorAlpha = rng.next(0.4, 0.8);

        // The old disc (radius size/2) carried colour alpha 0.4..0.8 and was
        // blurred by 120px, drifting between two random points, depth-scaled by
        // d. Peak alpha = r0^2 / (2 * blur^2) * colorAlpha.
        const r0 = size * 0.5;
        output.push({
          start: [x1, y1],
          end: [x3, y3],
          sigma: 120,
          color: hslToRgb(hue, 1, lightness),
          alpha: ((r0 * r0) / (2 * 120 * 120)) * colorAlpha,
          scaleStart: d,
          scaleEnd: d,
          durationSec: rng.next(8, 20) / d,
          phase: rng.next(0, 1),
        });
      }

      return output;
    };

    setBlobs(createParticles());

    const handleResize = () => {
      setBlobs(createParticles());
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      setBlobs([]);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return blobs.length > 0 ? <GlowField blobs={blobs} blend="normal" fade /> : null;
};

const MemoChromatic = React.memo(Chromatic);
export default MemoChromatic;
