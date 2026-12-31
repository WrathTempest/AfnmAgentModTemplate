import Prando from 'prando';
import React, { useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import GlowField, { GlowBlob } from './GlowField';

const WHITE: [number, number, number] = [1, 1, 1];

const Steam: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [blobs, setBlobs] = useState<GlowBlob[]>([]);

  const getQualityCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 10;
      case 'medium':
        return 20;
      case 'high':
        return 30;
    }
  };

  useEffect(() => {
    const createParticles = (): GlowBlob[] => {
      const rng = new Prando();
      const particleCount = getQualityCount();
      const output: GlowBlob[] = [];

      for (let i = 0; i < particleCount; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        const sw = rng.next(10, w - 10);
        const ew = rng.next(-50, 50) + sw;
        const sh = h + 200;
        const eh = -200;

        output.push({
          // The old 200x150 ellipse (radii 100x75) blurred by 90px rose from
          // below to above the screen. Peak alpha = (rx*ry) / (2 * blur^2).
          start: [sw, sh],
          end: [ew, eh],
          sigma: 90,
          color: WHITE,
          alpha: (100 * 75) / (2 * 90 * 90),
          durationSec: rng.next(7, 15),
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

  return blobs.length > 0 ? <GlowField blobs={blobs} blend="normal" /> : null;
};

const MemoSteam = React.memo(Steam);
export default MemoSteam;
