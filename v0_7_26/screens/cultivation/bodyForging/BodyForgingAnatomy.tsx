import { Box } from '@mui/material';
import { AvatarCanvas } from '../../../components/game/AvatarCanvas';
import type { BreakthroughState } from '../../../types/breakthrough';
import { forgingImages, forgingLayerImages } from './bodyForgingLayout';
import './bodyForgingShader';
import '../meridianOpening/meridianEnergy';

interface Patch {
  stat: keyof typeof forgingImages;
  x: number;
  y: number;
  w: number;
  h: number;
  mask?: string;
  clip?: string;
  transform?: string;
  origin?: string;
}
interface Props {
  female: boolean;
  forging: BreakthroughState['bodyForging'];
  animate: boolean;
  auraOnly?: boolean;
  forgedOnly?: boolean;
  energyFlow?: boolean;
  openingReveal?: boolean;
}

export const BodyForgingAnatomy = ({
  female,
  forging,
  animate,
  auraOnly = false,
  forgedOnly = false,
  energyFlow = false,
  openingReveal = false,
}: Props) => {
  const patches: Patch[] = [
    {
      stat: 'flesh',
      x: 2,
      y: 4,
      w: 96,
      h: 96,
      mask: 'linear-gradient(transparent 77%,#000 81%)',
    },
    // The paired fibre image includes transparent space above the shoulders.
    // Keep its square proportions so the strands follow the original arms.
    {
      stat: 'muscles',
      x: 5,
      y: 4,
      w: 90,
      h: 90,
      clip: 'inset(0 50% 0 0)',
      transform: 'translateX(-1%) rotate(-7deg)',
      origin: '31.1% 42.2%',
    },
    {
      stat: 'muscles',
      x: 5,
      y: 4,
      w: 90,
      h: 90,
      clip: 'inset(0 0 0 50%)',
      transform: 'translateX(1%) rotate(7deg)',
      origin: '68.9% 42.2%',
    },
    {
      stat: 'meridians',
      x: 0,
      y: 0,
      w: 100,
      h: 100,
      mask: 'linear-gradient(transparent 31%,#000 35%,#000 61%,transparent 65%), linear-gradient(to right,transparent 28%,#000 37%,#000 63%,transparent 72%)',
    },
    {
      stat: 'dantian',
      x: 0,
      y: 3.5,
      w: 100,
      h: 100,
      mask: 'linear-gradient(transparent 45%,#000 59%,#000 76%,transparent 91%), linear-gradient(to right,transparent 31%,#000 40%,#000 60%,transparent 69%)',
    },
    {
      stat: 'digestion',
      x: 0,
      y: female ? -1.5 : 0,
      w: 100,
      h: 100,
      mask: 'linear-gradient(#000 33%,transparent 37%)',
    },
    { stat: 'eyes', x: 40, y: 18.8, w: 20, h: 7.5 },
  ];
  return (
    <>
      {patches.map((patch, index) => {
        const active = forging?.forging?.forgedStats[patch.stat] ?? false;
        if ((auraOnly || forgedOnly) && !active) return null;
        return (
          <Box
            key={`${patch.stat}-${index}`}
            data-anatomy-layer={auraOnly ? undefined : patch.stat}
            data-forged={active}
            sx={{
              position: 'absolute',
              left: `${patch.x}%`,
              top: `${patch.y}%`,
              width: `${patch.w}%`,
              height: `${patch.h}%`,
              maskImage: patch.mask,
              maskComposite: 'intersect',
              clipPath: patch.clip,
              transform: patch.transform,
              transformOrigin: patch.origin,
              pointerEvents: 'none',
              filter: active
                ? 'contrast(1.05) drop-shadow(0 0 2px #ffbd4633)'
                : 'grayscale(1) brightness(.84)',
              opacity: active ? 0.98 : 0.52,
              transition: animate ? 'filter 100ms ease-out, opacity 100ms ease-out' : 'none',
              [`[data-body-forging-diagram]:has([data-forging-stat="${patch.stat}"]:is(:hover, :focus-visible)) &`]:
                {
                  filter: active
                    ? 'brightness(1.06) contrast(1.05) drop-shadow(0 0 2px #ffbd4633)'
                    : 'brightness(.9) contrast(1.02)',
                  opacity: active ? 0.98 : 0.6,
                },
            }}
          >
            <AvatarCanvas
              currentImage={forgingImages[patch.stat]}
              allImages={forgingLayerImages[patch.stat]}
              fadeDurationMs={0}
              showImageUntilReady
              effect={
                active && animate && !auraOnly
                  ? energyFlow
                    ? openingReveal
                      ? 'meridianEnergyOpening'
                      : 'meridianEnergyFlow'
                    : `bodyForging:${patch.stat}`
                  : undefined
              }
              staticImage={auraOnly || !active || !animate}
              canvasStyle={{ objectFit: 'fill', borderRadius: 0 }}
            />
          </Box>
        );
      })}
    </>
  );
};
