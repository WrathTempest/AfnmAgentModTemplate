import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import type { IncursionKind } from '../../types/breakthrough';
import type { Translatable } from '../../types';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { KIND_VISUALS, renderIncursionSymbol } from './incursionVisuals';

interface IncursionClumpProps {
  kind: IncursionKind;
  /** Total active incursions of this kind. Drives the count badge and the
   *  stat-penalty text; the visible mass is capped at MAX_VISIBLE. */
  count: number;
  placementIndex: number;
  placementTotal: number;
  /** Greys out the clump and suppresses hover scale; click still fires so
   *  callers can play a Cancel sfx or surface guidance. */
  disabled?: boolean;
  /** Why the clump is disabled, shown in the tooltip. */
  disabledReason?: Translatable;
  onClick: () => void;
}

const RADIUS_X_PX = 430;
const RADIUS_Y_PX = 370;
const ARC_START_DEG = -150;
const ARC_END_DEG = -30;

// One large core instance sits in front; up to this many smaller duplicates
// scatter behind it. The true total is shown in the count badge.
const MAX_SATELLITES = 8;
const CONTAINER_PX = 220;
const CORE_SIZE_PX = 116;
const SATELLITE_SIZE_PX = 66;
const SATELLITE_RING_PX = 62;

/** Positions for the duplicate instances scattered behind the core, spread
 *  around a jittered ring so they peek out from behind the core on all sides.
 *  Deterministic (index-driven) so the mass is stable across renders. */
const satelliteOffsets = (n: number): { x: number; y: number; scale: number }[] => {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const points: { x: number; y: number; scale: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = i * goldenAngle - Math.PI / 2; // start above the core
    const r = SATELLITE_RING_PX + (i % 3) * 12; // 62..86, layered depth
    points.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      scale: 0.82 + (i % 2) * 0.18, // slight size variation for a swarming feel
    });
  }
  return points;
};

export const IncursionClump: React.FC<IncursionClumpProps> = ({
  kind,
  count,
  placementIndex,
  placementTotal,
  disabled = false,
  disabledReason,
  onClick,
}) => {
  const playSfx = usePlaySfx();
  const visual = KIND_VISUALS[kind];

  // Lay the clumps out along an arc above the central world aspect.
  const span = ARC_END_DEG - ARC_START_DEG;
  const frac = placementTotal <= 1 ? 0.5 : placementIndex / (placementTotal - 1);
  const angleDeg = ARC_START_DEG + span * frac;
  const angle = (angleDeg * Math.PI) / 180;
  const offsetX = Math.cos(angle) * RADIUS_X_PX;
  const offsetY = Math.sin(angle) * RADIUS_Y_PX;

  const satelliteCount = Math.min(count - 1, MAX_SATELLITES);
  const satellites = satelliteOffsets(satelliteCount);
  const statPenalty = count * 2;

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '150%',
              fontFamily: 'fancyFont',
              color: 'error.light',
            }}
          >
            {t(visual.title)}
            {count > 1 ? ` ×${count}` : ''}
          </Typography>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t(visual.description)}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              opacity: 0.8,
              mt: 0.5,
            }}
          >
            {parseTooltipLine(
              t('Whilst active, lose <num>{n}</num> from all physical statistics.', {
                n: statPenalty,
              }),
            )}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              opacity: 0.8,
              mt: 0.5,
            }}
          >
            {parseTooltipLine(t('Engaging takes <num>9</num> days.'))}
          </Typography>
          {!disabled && count > 1 && (
            <Typography
              sx={{
                fontSize: '100%',
                color: '#ffd98a',
                mt: 0.5,
              }}
            >
              {t('Click to fight one or all.')}
            </Typography>
          )}
          {disabled && disabledReason && (
            <Typography
              sx={{
                fontSize: '100%',
                color: 'error.light',
                mt: 0.5,
              }}
            >
              {t(disabledReason)}
            </Typography>
          )}
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={() => {
          playSfx(disabled ? 'Cancel' : 'Select');
          onClick();
        }}
        onMouseEnter={() => playSfx('Hover')}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'var(--afnm-incursionclump-8-0)',
          pointerEvents: 'auto',
          transition: 'transform 0.2s ease',
          '&:hover': {
            transform: 'var(--afnm-incursionclump-8-3)',
          },
        }}
        style={cssVariableStyle({
          width: inlineCssLength(inlineDimension(CONTAINER_PX)),
          height: inlineCssLength(inlineDimension(CONTAINER_PX)),
          '--afnm-incursionclump-8-0': `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`,
          '--afnm-incursionclump-8-3': disabled
            ? `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`
            : `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(1.1)`,
          cursor: disabled ? 'not-allowed' : 'pointer',
          filter: disabled ? 'grayscale(85%) brightness(55%)' : 'none',
          opacity: disabled ? 0.65 : 1,
        })}
      >
        {/* Duplicate instances scattered behind the core */}
        {satellites.map((pos, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              borderRadius: '50%',
              opacity: 0.9,
              '@keyframes afnm-incursionclump-9-animation-0': {
                '0%, 100%': { boxShadow: 'var(--afnm-incursionclump-9-1)' },
                '50%': { boxShadow: 'var(--afnm-incursionclump-9-2)' },
              },
            }}
            style={cssVariableStyle({
              boxShadow: visual.glowLow,
              '--afnm-incursionclump-9-1': visual.glowLow,
              '--afnm-incursionclump-9-2': visual.glowHigh,
              transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
              width: inlineDimension(SATELLITE_SIZE_PX * pos.scale),
              height: inlineDimension(SATELLITE_SIZE_PX * pos.scale),
              background: visual.bubbleBg,
              zIndex: i,
              animation: disabled
                ? 'none'
                : 'afnm-incursionclump-9-animation-0 2s ease-in-out infinite',
              animationDelay: `${i * 0.14}s`,
            })}
          >
            {renderIncursionSymbol(kind, visual.symbolFilter)}
          </Box>
        ))}

        {/* Core instance: large, front, strongest glow */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            '@keyframes afnm-incursionclump-10-animation-0': {
              '0%, 100%': {
                boxShadow: 'var(--afnm-incursionclump-10-4)',
                transform: 'translate(-50%, -50%) scale(1)',
              },
              '50%': {
                boxShadow: 'var(--afnm-incursionclump-10-5)',
                transform: 'translate(-50%, -50%) scale(1.05)',
              },
            },
          }}
          style={cssVariableStyle({
            width: inlineCssLength(inlineDimension(CORE_SIZE_PX)),
            height: inlineCssLength(inlineDimension(CORE_SIZE_PX)),
            boxShadow: visual.glowHigh,
            zIndex: MAX_SATELLITES + 1,
            '--afnm-incursionclump-10-4': visual.glowLow,
            '--afnm-incursionclump-10-5': visual.glowHigh,
            background: visual.bubbleBg,
            animation: disabled
              ? 'none'
              : 'afnm-incursionclump-10-animation-0 1.9s ease-in-out infinite',
          })}
        >
          {renderIncursionSymbol(kind, visual.symbolFilter)}
        </Box>

        {count > 1 && (
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              minWidth: 32,
              height: 30,
              px: 1,
              borderRadius: '15px',
              border: '2px solid rgba(255, 200, 110, 0.8)',
              background: 'rgba(15, 10, 22, 0.95)',
              color: '#ffe9a8',
              fontFamily: 'fancyFont',
              fontSize: '125%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.8)',
              pointerEvents: 'none',
            }}
            style={{
              zIndex: MAX_SATELLITES + 2,
            }}
          >
            {count}
          </Box>
        )}
      </Box>
    </GameTooltip>
  );
};
