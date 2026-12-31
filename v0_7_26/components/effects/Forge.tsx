import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import GlowField, { GlowBlob } from './GlowField';

const YELLOW: [number, number, number] = [1, 1, 0];

const Forge: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [elements, setElements] = useState<ReactNode[]>([]);
  const [glows, setGlows] = useState<GlowBlob[]>([]);

  useEffect(() => {
    const createEmbers = () => {
      const rng = new Prando();

      let emberCount = 15;
      if (vfxQuality === 'low') {
        emberCount = 7;
      }

      const output: ReactNode[] = [];
      for (let i = 0; i < emberCount; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        const d = rng.next(0.1, 1);
        const invd = 1 / d;

        const sw = rng.next(50, w - 50);
        const ew = rng.next(-50, 50) + sw;
        const sh = h + 10;
        const eh = sh * rng.next(0.2, 0.5);

        const r = 0.12;
        const er = r + rng.next(-0.1, 0.1);
        const animDur = rng.next(4, 13) * invd;

        output.push(
          <Box
            key={`ember-${i}`}
            style={cssVariableStyle({
              animation: `afnm-forge-0-animation-0 ${animDur}s linear infinite`,
              animationDelay: `-${rng.next(5, 30)}s`,
              '--afnm-finish-forge-0-2': `translate3d(${sw}px, ${sh}px, 0) scale3d(${d}, ${d}, 1) rotate3d(0,0,1,${r}turn)`,
              '--afnm-finish-forge-0-3': `translate3d(${ew}px, ${eh}px, 0) scale3d(${d}, ${d}, 1) rotate3d(0,0,1,${er}turn)`,
            })}
            sx={{
              position: 'absolute',
              width: '10px',
              height: '10px',
              borderRadius: '0 70px 70px',
              background: 'orange',
              border: '1px solid yellow',

              // Hardware acceleration properties
              transform: 'translateZ(0)',

              backfaceVisibility: 'hidden',
              willChange: 'transform',

              // CSS containment
              contain: 'paint',

              '@keyframes afnm-forge-0-animation-0': {
                '0%': {
                  transform: 'var(--afnm-finish-forge-0-2)',
                  opacity: 0.6,
                },
                '60%': {
                  opacity: 0.6,
                },
                '100%': {
                  transform: 'var(--afnm-finish-forge-0-3)',
                  opacity: 0,
                },
              },
            }}
          />,
        );
      }

      return output;
    };

    const createGlows = (): GlowBlob[] => {
      if (vfxQuality !== 'high') {
        return [];
      }

      const rng = new Prando();

      const output: GlowBlob[] = [];
      const count = 3;
      for (let i = 0; i < count; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        const wstep = w / count;
        const sw = wstep * i + rng.next(0, wstep);
        const ew = rng.next(-50, 50) + sw;
        const sh = h + 10;
        const eh = sh * rng.next(0.7, 0.8);

        output.push({
          // The old 150x100 ellipse (radii 75x50) blurred by 65px rose and
          // faded in/out. Peak alpha = (rx*ry) / (2 * blur^2).
          start: [sw, sh],
          end: [ew, eh],
          sigma: 65,
          color: YELLOW,
          alpha: (75 * 50) / (2 * 65 * 65),
          durationSec: rng.next(6, 10),
          phase: rng.next(0, 1),
        });
      }

      return output;
    };

    const updateElements = () => {
      setElements(createEmbers());
      setGlows(createGlows());
    };

    updateElements();

    // Create a resize handler to recreate elements when window dimensions change
    const handleResize = () => {
      updateElements();
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      setElements([]);
      setGlows([]);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return (
    <>
      {elements}
      {glows.length > 0 && <GlowField blobs={glows} blend="normal" fade />}
    </>
  );
};

const MemoForge = React.memo(Forge);
export default MemoForge;
