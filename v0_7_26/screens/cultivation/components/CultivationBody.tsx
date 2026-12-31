import { Box, useMediaQuery } from '@mui/material';
import React, { ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Realm } from '../../../types/realm';
import { safeUrlEncode } from '../../../util/safeUrlEncode';
import { BreakthroughEffects } from './BreakthroughEffects';
import {
  BREAKTHROUGH_SHAKE,
  BREAKTHROUGH_DURATION_MS,
  BOTTLENECK_DURATION_MS,
} from './breakthroughShader';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { MemoBubbles } from '../MemoBubbles';
import { MundaneBody } from '../mundane/MundaneBody';
import { BodyForgingBody } from '../bodyForging/BodyForgingBody';
import { preloadForgingArtwork } from '../bodyForging/bodyForgingLayout';
import { MeridianOpeningBody } from '../meridianOpening/MeridianOpeningBody';
import { QiCondensationBody } from '../qiCondensation/QiCondensationBody';
import { CoreFormationBody } from '../coreFormation/CoreFormationBody';
import { PillarCreationBody } from '../pillarCreation/PillarCreationBody';
import { LifeFlourishingBody } from '../lifeFlourishing/LifeFlourishingBody';
import { WorldShapingBody, WorldShapingEntry } from '../worldShaping/WorldShapingBody';
import { MundaneBodySlots } from '../mundane/MundaneBodySlots';
import { MERIDIAN_NEEDLE_COUNT, getPlacedMeridianNeedleCount } from '../../../util/meridianOpening';
import { MERIDIAN_OPENING_IMPACT_MS } from '../meridianOpening/meridianOpeningUtils';
import { MeridianOpeningSlots } from '../meridianOpening/MeridianOpeningSlots';
import { QiCondensationBodySlots } from '../qiCondensation/QiCondensationBodySlots';
import { CoreFormationBodySlots } from '../coreFormation/CoreFormationBodySlots';
import { PillarCreationBodySlots } from '../pillarCreation/PillarCreationBodySlots';
import { LifeFlourishingBodySlots } from '../lifeFlourishing/LifeFlourishingBodySlots';

interface CultivationBodyProps {
  realm: Realm;
  silhoette: string;
  mask: string;
  doBreakthrough: boolean;
  doBottleneckBreakthrough: boolean;
  accessibilityMode: boolean;
}

export const CultivationBody: React.FC<CultivationBodyProps> = ({
  realm,
  silhoette,
  mask,
  doBreakthrough,
  doBottleneckBreakthrough,
  accessibilityMode,
}) => {
  const meridiansOpened = useSelector(
    (state: RootState) =>
      Boolean(state.breakthrough.greaterMeridianOpening?.open) &&
      getPlacedMeridianNeedleCount(state.breakthrough.meridianOpening) === MERIDIAN_NEEDLE_COUNT,
  );
  const [openingMeridians, setOpeningMeridians] = useState(false);
  const startOpeningMeridians = useCallback(() => setOpeningMeridians(true), []);
  const finishOpeningMeridians = useCallback(() => setOpeningMeridians(false), []);
  const showAwakeningBody = realm === 'meridianOpening' && meridiansOpened;
  const surfaceRef = useRef<HTMLDivElement>(null);
  const vfx = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animate =
    !accessibilityMode && !vfx.accessibilityMode && !reducedMotion && vfx.quality !== 'off';
  useEffect(() => {
    // AppRouter preloads for existing Body Forging players. Prepare the next
    // realm here too, before the mundane breakthrough reveals its artwork.
    if (realm === 'mundane') preloadForgingArtwork();
  }, [realm]);
  const bodyAnimation =
    (doBreakthrough || doBottleneckBreakthrough) && animate
      ? `cultivationBreakthroughShake ${doBreakthrough ? BREAKTHROUGH_DURATION_MS : BOTTLENECK_DURATION_MS}ms linear both`
      : undefined;
  const getBodyContent = (): ReactNode => {
    if (accessibilityMode) {
      return null;
    }

    if (realm === 'mundane') {
      return <MundaneBody />;
    } else if (realm === 'meridianOpening') {
      return <MeridianOpeningBody />;
    } else if (realm === 'qiCondensation') {
      return <QiCondensationBody />;
    } else if (realm === 'coreFormation') {
      return <CoreFormationBody />;
    } else if (realm === 'pillarCreation') {
      return <PillarCreationBody />;
    } else if (realm === 'lifeFlourishing') {
      return <LifeFlourishingBody />;
    } else if (realm === 'worldShaping') {
      return <WorldShapingBody animate={animate} />;
    }
  };

  const getBodySlots = (): ReactNode => {
    if (realm === 'mundane') {
      return <MundaneBodySlots />;
    } else if (realm === 'meridianOpening') {
      return (
        <MeridianOpeningSlots
          onOpeningStart={startOpeningMeridians}
          onOpeningComplete={finishOpeningMeridians}
        />
      );
    } else if (realm === 'qiCondensation') {
      return <QiCondensationBodySlots />;
    } else if (realm === 'coreFormation') {
      return <CoreFormationBodySlots />;
    } else if (realm === 'pillarCreation') {
      return <PillarCreationBodySlots />;
    } else if (realm === 'lifeFlourishing') {
      return <LifeFlourishingBodySlots />;
    } else if (realm === 'worldShaping') {
      return <WorldShapingEntry />;
    }
  };

  return (
    <Box
      data-controller-region="cultivation-body"
      data-controller-layout="spatial"
      sx={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        containerType: 'size',
        // Raise the whole body layer so stat buttons clear both sidebars.
        zIndex: realm === 'bodyForging' || showAwakeningBody ? 2 : undefined,
        pointerEvents: realm === 'bodyForging' || showAwakeningBody ? 'none' : undefined,
      }}
    >
      <Box
        inert={doBottleneckBreakthrough}
        data-cultivation-body-frame
        sx={{
          // Every realm uses the same body bounds. Labels and rings are overlays.
          width: 'min(100cqw, 100cqh)',
          height: 'min(100cqw, 100cqh)',
          flexShrink: 0,
          position: 'relative',
          '@keyframes cultivationBreakthroughShake': BREAKTHROUGH_SHAKE,
        }}
      >
        <Box
          data-cultivation-ring
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 50,

            background:
              'radial-gradient(circle, rgba(0,0,0,0.8) 0%, rgba(50,30,30,0.8) 40%, rgba(0,0,10,0) 69%)',

            border: '6px double black',
            borderRadius: '50%',
            clipPath: 'polygon(0 0, 100% 0, 100% 80%, 0 80%)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            containerType: 'size',
          }}
        >
          <MemoBubbles />
        </Box>
        {realm === 'bodyForging' && (
          <Box
            component="img"
            src={mask}
            alt=""
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              filter: 'brightness(0) invert(.105) sepia(.12)',
              animation: bodyAnimation,
            }}
          />
        )}
        <Box
          component="img"
          src={silhoette}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            animation: bodyAnimation,
          }}
        />
        <Box
          ref={surfaceRef}
          style={{
            maskImage: `url(${safeUrlEncode(mask)})`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            maskRepeat: 'no-repeat',
            maskSize: 'contain',
            maskPosition: 'center',
            containerType: 'size',
            animation: bodyAnimation,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              width: '100%',
              height: '100%',
              position: 'relative',
            }}
          >
            {getBodyContent()}
          </Box>
        </Box>
        {(realm === 'bodyForging' || showAwakeningBody) && (
          <BodyForgingBody
            bodyAnimation={bodyAnimation}
            breakingThrough={doBreakthrough}
            accessibilityMode={accessibilityMode}
            forgedOnly={showAwakeningBody}
            energyFlow={showAwakeningBody}
            showControls={!showAwakeningBody}
            revealDelayMs={openingMeridians ? MERIDIAN_OPENING_IMPACT_MS : 0}
          />
        )}
        {realm !== 'bodyForging' && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex' }}>
            {!doBreakthrough && getBodySlots()}
          </Box>
        )}
      </Box>
      <BreakthroughEffects
        active={doBreakthrough || doBottleneckBreakthrough}
        major={doBreakthrough}
        accessibilityMode={accessibilityMode}
        mask={mask}
        surfaceRef={surfaceRef}
      />
    </Box>
  );
};
