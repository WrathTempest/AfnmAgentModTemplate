import { Box, keyframes } from '@mui/material';
import { useContext, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import clouds from '../../../assets/worldShaping/terrain/atlas/clouds.webp';
import sky from '../../../assets/worldShaping/terrain/atlas/sky.webp';
import stars from '../../../assets/worldShaping/terrain/atlas/stars.webp';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { isWebGLEnabled } from '../../../components/contexts/vfx/webglGate';
import { GameButton } from '../../../components/mui/GameButton';
import type { RootState } from '../../../store';
import { navigateWithReturn } from '../../../store/slices/screenSlice';
import { safeUrlEncode } from '../../../util/safeUrlEncode';
import { soulWorldScreen } from '../../../util/soulWorldScreen';
import { t } from '../../../util/translation';
import { displayWorldGlobe } from './worldGlobe';
import { eclipse, orbits, planet } from './worldGlobeShader';

// Rotate in the orbital plane, then undo the stretch on the light itself.
// Only transform and opacity change, so the compositor can reuse the artwork.
const lights = orbits.map(({ angle, aspect, radius, phase, speed, intensity }) => {
  const position = (turn: number) =>
    `translate(-50%, -50%) rotate(${-angle}rad) scaleY(${aspect})
     rotate(${turn}turn) translateX(${radius * 200}%) rotate(${-turn}turn) scaleY(${1 / aspect})`;
  const travel = keyframes({ from: { transform: position(0) }, to: { transform: position(1) } });
  // Where the projected ellipse meets the planet, fade out on the far side.
  const edge = Math.asin(Math.sqrt((1 - 1 / radius ** 2) / (1 - aspect ** 2))) / (2 * Math.PI);
  const fade = keyframes({
    [`0%, ${50 + edge * 100}%, ${100 - edge * 100}%, 100%`]: { opacity: intensity },
    [`${51 + edge * 100}%, ${99 - edge * 100}%`]: { opacity: 0 },
  });
  const period = (2 * Math.PI) / Math.abs(speed);
  const timing = `${period}s linear ${-phase / speed - period}s infinite ${speed < 0 ? 'reverse' : 'normal'}`;
  return { radius, animation: `${travel} ${timing}, ${fade} ${timing}` };
});

function GlobeLights({ animate }: { animate: boolean }) {
  const animationPlayState = animate ? 'running' : 'paused';
  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: `${eclipse.y * 100}%`,
          width: `${eclipse.radius * 100}%`,
          aspectRatio: '1',
          translate: '-50% -50%',
          background:
            'repeating-conic-gradient(#ffcd6b 0deg, transparent 1deg 6.5deg, #ffcd6b 7.5deg)',
          maskImage: 'radial-gradient(closest-side, transparent 72%, black 78%, transparent 85%)',
          animation: 'shapingDial 670s linear infinite',
          animationPlayState,
          '@keyframes shapingDial': { to: { transform: 'rotate(-1turn)' } },
        }}
      />
      {lights.map(({ radius, animation }) => (
        <Box
          key={radius}
          sx={{
            position: 'absolute',
            left: '50%',
            top: `${planet.y * 100}%`,
            width: `${planet.radius * 50}%`,
            aspectRatio: '1',
            background:
              'radial-gradient(closest-side, white 3%, #fff4a7 9%, #ffcf5655 27%, transparent 100%)',
            animation,
            animationPlayState,
          }}
        />
      ))}
    </>
  );
}

export function WorldShapingBody({ animate }: { animate: boolean }) {
  const globe = useRef<HTMLCanvasElement>(null);
  const { quality } = useContext(VfxContext);
  const pillarAspect = useSelector(
    (s: RootState) =>
      s.worldShaping.pillarAspectId ?? s.breakthrough.lifeFlourishing?.worldAspectId,
  );
  const provinces = useSelector((s: RootState) => s.worldShaping.provinces);

  useEffect(() => {
    if (!globe.current || quality === 'off' || !isWebGLEnabled()) return;
    return displayWorldGlobe(globe.current, provinces, pillarAspect, quality);
  }, [quality, provinces, pillarAspect]);

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: `radial-gradient(ellipse at 50% 62%, #33959c88, #06112044 48%, #06091922), url(${safeUrlEncode(stars)}) center / cover`,
      }}
    >
      <Box
        component="img"
        src={sky}
        alt=""
        sx={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '45%',
          objectFit: 'cover',
          maskImage: 'linear-gradient(transparent, black 55%)',
        }}
      />
      <canvas
        data-world-globe=""
        hidden={quality === 'off'}
        ref={globe}
        aria-hidden="true"
        style={{ position: 'absolute', width: '56%', left: '22%', top: 0, height: '72%' }}
      />
      {quality !== 'off' && isWebGLEnabled() && <GlobeLights animate={animate} />}
      <Box
        component="img"
        src={clouds}
        alt=""
        sx={{
          position: 'absolute',
          width: '106%',
          left: '-3%',
          bottom: '-6%',
          opacity: 0.82,
          animation: animate ? 'shapingMist 24s ease-in-out infinite alternate' : undefined,
          '@keyframes shapingMist': {
            from: { transform: 'translate(-6%,0)' },
            to: { transform: 'translate(6%,3%)' },
          },
        }}
      />
    </Box>
  );
}

export function WorldShapingEntry() {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const target = useSelector((s: RootState) =>
    soulWorldScreen(s.player.player.realm, s.breakthrough.lifeFlourishing),
  );
  if (!target) return null;
  return (
    <GameButton
      onClick={() => {
        dispatch(navigateWithReturn({ target, from: 'cultivation' }));
        playSfx('Stabilize');
      }}
      sx={{
        position: 'absolute',
        left: '50%',
        top: '69%',
        transform: 'translate(-50%, -50%)',
        color: '#ffe7a4',
        borderColor: '#e1b764',
        textTransform: 'none',
        fontFamily: 'fancyFont',
        fontSize: 'clamp(16px, 2.7cqh, 24px)',
        lineHeight: 1.3,
        padding: '0.55em 1.15em',
        boxShadow: '0 2px 12px #090b18, 0 0 22px #fbc75e66, inset 0 0 12px #d19a4433',
      }}
    >
      {t('Enter Soul World')}
    </GameButton>
  );
}
