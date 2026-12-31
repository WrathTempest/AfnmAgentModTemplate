import { Box } from '@mui/material';
import React from 'react';
import hpBarrierBarImg from '../../assets/ui/hpBar.png';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { AnimatedBarFill } from '../../components/game/AnimatedBarFill';

interface MiniHpBarProps {
  /** Current fill percentage (0-100). */
  hpPercent: number;
  /** Optional barrier fill percentage (0-100) drawn as a teal underlay bar below the hp bar. */
  barrierPercent?: number;
  /** Gradient palette for the fill. Defaults to the gold guardian palette. */
  palette?: { dark: string; mid: string; bright: string; border: string };
}

const GOLD_PALETTE = {
  dark: '#8B6914',
  mid: '#D4A30B',
  bright: '#E8C040',
  border: '#D4A30B',
};

/**
 * The compact ornamented HP bar used for guardian buffs and party-member previews.
 * Renders the golden frame plus a fast/afterimage fill, filling 100% of its parent
 * (the caller is responsible for sizing and positioning the parent Box).
 */
const MiniHpBar: React.FC<MiniHpBarProps> = ({ hpPercent, barrierPercent, palette }) => {
  const colours = palette ?? GOLD_PALETTE;
  const clamped = Math.max(0, Math.min(100, hpPercent));
  const clampedBarrier =
    barrierPercent !== undefined ? Math.max(0, Math.min(100, barrierPercent)) : undefined;

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'visible',
      }}
    >
      {/* Border frame */}
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(hpBarrierBarImg)})`,
        }}
        sx={{
          position: 'absolute',
          width: '300%',
          height: '400%',
          top: '-150%',
          left: '-100%',
          backgroundSize: '33.33% 50%',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '50% 50%',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />
      {/* HP bar content */}
      <Box
        sx={{
          position: 'absolute',
          left: '50.2%',
          top: '50%',
          width: '90.3%',
          height: '60%',
          transform: 'translate(-50%, -50%)',
          overflow: 'hidden',
        }}
      >
        {/* Background */}
        <Box
          sx={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            background: '#1a1a1a',
          }}
        />
        {/* Afterimage bar (slow transition) */}
        <AnimatedBarFill
          percentage={clamped}
          duration={1500}
          easing="ease-in-out"
          style={{
            background: `linear-gradient(90deg, ${colours.dark} 0%, ${colours.mid} 30%, ${colours.bright} 70%, ${colours.mid} 100%)`,
            borderRight: clamped < 100 ? '1px solid rgba(0,0,0,0.5)' : 'none',
            borderTop: `1px solid ${colours.border}`,
            borderBottom: `1px solid ${colours.border}`,
            borderLeft: `1px solid ${colours.border}`,
            boxShadow: `inset 0 0 8px ${colours.border}33`,
            height: '100%',
            position: 'absolute',
            filter: 'brightness(0.6) saturate(0.3)',
            overflow: 'hidden',
          }}
        />
        {/* Filled bar (fast transition) */}
        <AnimatedBarFill
          percentage={clamped}
          style={{
            background: `linear-gradient(90deg, ${colours.dark} 0%, ${colours.mid} 30%, ${colours.bright} 70%, ${colours.mid} 100%)`,
            borderRight: clamped < 100 ? '1px solid rgba(0,0,0,0.5)' : 'none',
            borderTop: `1px solid ${colours.border}`,
            borderBottom: `1px solid ${colours.border}`,
            borderLeft: `1px solid ${colours.border}`,
            boxShadow: `inset 0 0 8px ${colours.border}33`,
            height: '100%',
            position: 'absolute',
            overflow: 'hidden',
          }}
        >
          {/* Energy overlay */}
          <Box
            style={{
              backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundSize: '200px auto',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '50% 50%',
              pointerEvents: 'none',
              mixBlendMode: 'overlay',
              zIndex: 5,
              opacity: 0.3,
            }}
          />
        </AnimatedBarFill>
        {/* Barrier underlay (drawn as a thin teal strip along the bottom) */}
        {clampedBarrier !== undefined && clampedBarrier > 0 && (
          <AnimatedBarFill
            percentage={clampedBarrier}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              height: '28%',

              background:
                'linear-gradient(90deg, #004B4B 0%, #008B8B 30%, #40E0D0 70%, #008B8B 100%)',

              boxShadow: 'inset 0 0 4px rgba(64, 224, 208, 0.4)',
            }}
          />
        )}
      </Box>
    </Box>
  );
};

export const MemoMiniHpBar = React.memo(MiniHpBar);
