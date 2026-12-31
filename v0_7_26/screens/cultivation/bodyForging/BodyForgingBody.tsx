import { Box, useMediaQuery } from '@mui/material';
import { useContext, useRef, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import bodyShapeM from '../../../assets/screens/cultivation/maskM.png';
import bodyShapeF from '../../../assets/screens/cultivation/maskF.png';
import { BodyForgingAnatomy } from './BodyForgingAnatomy';
import { forgingCircle } from './bodyForgingLayout';
import { BodyForgingBodySlots } from './BodyForgingBodySlots';
interface Props {
  breakingThrough?: boolean;
  accessibilityMode?: boolean;
  forgedOnly?: boolean;
  energyFlow?: boolean;
  children?: ReactNode;
  showControls?: boolean;
  revealDelayMs?: number;
  bodyAnimation?: string;
}
export const BodyForgingBody = ({
  breakingThrough = false,
  accessibilityMode = false,
  forgedOnly = false,
  energyFlow = false,
  children,
  showControls = true,
  revealDelayMs = 0,
  bodyAnimation,
}: Props) => {
  const openingReveal = useRef(revealDelayMs > 0).current;
  const female = useSelector((state: RootState) => state.player.player.sex !== 'male');
  const forging = useSelector((state: RootState) => state.breakthrough.bodyForging);
  const vfx = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animate =
    !accessibilityMode && !vfx.accessibilityMode && !reducedMotion && vfx.quality !== 'off';
  return (
    <Box
      sx={{
        position: 'absolute',
        // The side panels span the diagram's height. Keep forging controls above
        // those panels while pointerEvents lets their uncovered controls work.
        zIndex: 1,
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      <Box
        data-body-forging-diagram
        sx={{
          // Expand the label coordinate system around the shared square body.
          // Its 750-unit body fills the frame, regardless of the outer ring.
          position: 'absolute',
          left: `${(-forgingCircle.x / forgingCircle.size) * 100}%`,
          top: `${(-forgingCircle.y / forgingCircle.size) * 100}%`,
          width: `${(1000 / forgingCircle.size) * 100}%`,
          aspectRatio: '1000 / 850',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: `${forgingCircle.x / 10}%`,
            top: `${forgingCircle.y / 8.5}%`,
            width: `${forgingCircle.size / 10}%`,
            aspectRatio: '1',
            pointerEvents: 'none',
            animation:
              [
                energyFlow && animate
                  ? `awakenedAnatomyReveal 1200ms ease-out ${openingReveal ? 900 : 0}ms both`
                  : undefined,
                bodyAnimation,
              ]
                .filter(Boolean)
                .join(', ') || undefined,
            '@keyframes awakenedAnatomyReveal': {
              from: { opacity: 0 },
              to: { opacity: 1 },
            },
          }}
        >
          {animate && (
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                filter: 'blur(3px) drop-shadow(0 0 5px #ffa72a)',
                animation: 'forgingAura 3.2s ease-in-out infinite',
                '@keyframes forgingAura': {
                  '0%,100%': { opacity: 0.06 },
                  '50%': { opacity: 0.12 },
                },
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  maskImage: `url(${female ? bodyShapeF : bodyShapeM})`,
                  maskSize: '100% 100%',
                  maskRepeat: 'no-repeat',
                }}
              >
                <BodyForgingAnatomy female={female} forging={forging} animate={false} auraOnly />
              </Box>
            </Box>
          )}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              maskImage: `url(${female ? bodyShapeF : bodyShapeM})`,
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
            }}
          >
            <BodyForgingAnatomy
              female={female}
              forging={forging}
              animate={animate}
              forgedOnly={forgedOnly}
              energyFlow={energyFlow}
              openingReveal={openingReveal}
            />
          </Box>
        </Box>
        {!breakingThrough &&
          showControls &&
          (children ?? <BodyForgingBodySlots animate={animate} />)}
      </Box>
    </Box>
  );
};
