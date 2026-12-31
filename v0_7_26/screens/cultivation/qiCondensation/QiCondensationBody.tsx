import { Box, useMediaQuery } from '@mui/material';
import { useContext } from 'react';
import { useSelector } from 'react-redux';
import bodyFillM from '../../../assets/screens/cultivation/qiCondensationM.webp';
import bodyFillF from '../../../assets/screens/cultivation/qiCondensationF.webp';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import type { RootState } from '../../../store';
import { getFullItem } from '../../../util/getFullItem';

export const QiCondensationBody = () => {
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const female = useSelector((state: RootState) => state.player.player.sex !== 'male');
  const { quality, accessibilityMode } = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animate = quality !== 'off' && !accessibilityMode && !reducedMotion;
  const art = breakthrough.qiCondensation?.art
    ? getFullItem(breakthrough.qiCondensation.art)
    : undefined;

  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
        background: '#ebd8bb',
        pointerEvents: 'none',
        isolation: 'isolate',
      }}
    >
      <Box
        component="img"
        src={female ? bodyFillF : bodyFillM}
        alt=""
        aria-hidden
        draggable={false}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          // The fills are registered to the full mask canvas, including its margins.
          // CultivationBody applies the matching mask once, defining the exact edge.
          objectFit: 'fill',
          opacity: 0.6,
        }}
      />
      {art?.kind === 'condensation_art' && (
        <Box
          component="img"
          src={art.patternBg}
          alt=""
          aria-hidden
          style={{
            opacity: art.patternOpacity,
          }}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            mixBlendMode: 'overlay',
            animation: animate ? 'qiArtPattern 120s linear infinite' : 'none',
            '@keyframes qiArtPattern': {
              to: { transform: 'rotate(1turn)' },
            },
          }}
        />
      )}
    </Box>
  );
};
