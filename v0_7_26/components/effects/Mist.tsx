import Prando from 'prando';
import React, { useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import GlowField, { GlowBlob } from './GlowField';

// lightgrey, rgb(211,211,211).
const LIGHT_GREY: [number, number, number] = [0.827, 0.827, 0.827];

const Mist: React.FC = () => {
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

        const sh = rng.next(-100, h + 100);

        output.push({
          // The old element was a 250px disc (radius 125) blurred by 150px,
          // drifting right to left. Peak alpha = r0^2 / (2 * blur^2).
          start: [w + 400, sh],
          end: [-400, sh],
          sigma: 150,
          color: LIGHT_GREY,
          alpha: (125 * 125) / (2 * 150 * 150),
          durationSec: rng.next(40, 90),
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

const MemoMist = React.memo(Mist);
export default MemoMist;
