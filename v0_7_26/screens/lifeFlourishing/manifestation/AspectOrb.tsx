import React from 'react';
import { Box, Typography } from '@mui/material';
import type { ManifestationAspect } from '../../../types/breakthrough';
import { AspectSigilCanvas } from './shaders/AspectSigilCanvas';
import { ASPECT_COLOUR, ASPECT_GLOW, ASPECT_MAX } from '../../../data/life/manifestationAspects';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { ButtonShineGlow } from '../../../components/mui/ButtonShineGlow';

const ASPECT_LABEL: Record<ManifestationAspect, string> = {
  creativity: 'Creativity',
  empathy: 'Empathy',
  agency: 'Agency',
};

const ASPECT_ADVANCED_BY: Record<ManifestationAspect, string> = {
  creativity: 'Advanced by crafting, foraging, art, and learning from others.',
  empathy: 'Advanced by sparring, helping, gifting, healing, and conversation.',
  agency:
    'Advanced by combat, request board tasks, mining, planting, and challenging fallen stars.',
};

const ASPECT_BONUS: Record<ManifestationAspect, string> = {
  creativity:
    '<name>Capstone</name>: Brings you crafted gifts (replicas of what you used most, plus a local find).',
  empathy:
    '<name>Capstone</name>: Occasionally joins you in combat while exploring, or at the forge.',
  agency: '<name>Capstone</name>: Rewards you earn are occasionally boosted.',
};

interface AspectOrbProps {
  aspect: ManifestationAspect;
  value: number;
  focused: boolean;
  onClick?: () => void;
  size?: number;
}

export const AspectOrb: React.FC<AspectOrbProps> = ({
  aspect,
  value,
  focused,
  onClick,
  size = 130,
}) => {
  const playSfx = usePlaySfx();
  const colour = ASPECT_COLOUR[aspect];
  const glow = ASPECT_GLOW[aspect];
  const ratio = value / ASPECT_MAX;
  const filled = value >= ASPECT_MAX;

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            style={{
              color: colour,
            }}
            sx={{
              fontSize: '150%',
              fontFamily: 'fancyFont',
            }}
          >
            {t(ASPECT_LABEL[aspect])}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t('<num>{cur}</num> / <num>{max}</num>', {
                cur: value,
                max: ASPECT_MAX,
              }),
            )}
          </TooltipLine>
          <TooltipLine>{parseTooltipLine(t(ASPECT_ADVANCED_BY[aspect]))}</TooltipLine>
          <TooltipLine>{parseTooltipLine(t(ASPECT_BONUS[aspect]))}</TooltipLine>
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        id="orb"
        onClick={() => {
          if (!onClick) return;
          playSfx('Select');
          onClick();
        }}
        onMouseEnter={() => playSfx('Hover')}
        sx={{
          position: 'relative',
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          transition: 'transform 0.2s ease',
          '&:where([data-afnm-aspectorb-style-7-0="true"]):hover': { transform: 'scale(1.04)' },
        }}
        style={{
          cursor: onClick ? 'pointer' : 'default',
        }}
        data-afnm-aspectorb-style-7-0={onClick ? 'true' : 'false'}
      >
        {/* Gilt frame */}
        <Box
          sx={{
            position: 'relative',
          }}
          style={{
            width: size + 'px',
            height: size + 'px',
          }}
        >
          {focused && <ButtonShineGlow shape="circle" color={colour} />}
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.85) 100%)',
              transition: 'box-shadow 0.4s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
            style={{
              border: `3px solid ${colour}`,
              boxShadow: focused
                ? `0 0 22px ${glow}, inset 0 0 12px ${glow}`
                : `0 0 10px rgba(0,0,0,0.55), inset 0 0 10px rgba(0,0,0,0.45)`,
            }}
          >
            <AspectSigilCanvas aspect={aspect} value={ratio} focused={focused} size={size - 12} />
            {filled && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: -6,
                  borderRadius: '50%',
                  opacity: 0.6,
                  animation: 'aspectRingSlow 22s linear infinite',
                  '@keyframes aspectRingSlow': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                  },
                  pointerEvents: 'none',
                }}
                style={{
                  border: `1px solid ${colour}`,
                }}
              />
            )}
          </Box>
        </Box>

        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            textAlign: 'center',
            transform: 'translateY(100%)',
          }}
        >
          <Typography
            sx={{
              mt: 0.5,
              fontFamily: 'fancyFont',
              fontSize: '110%',
              letterSpacing: '2px',
              textShadow: '0 1px 2px #000',
            }}
            style={{
              color: colour,
            }}
          >
            {t(ASPECT_LABEL[aspect])}
          </Typography>
          <Typography
            sx={{
              fontSize: '100%',
              color: '#f3e3b8',
              opacity: 0.9,
              textShadow: '0 1px 2px #000',
            }}
          >
            {value} / {ASPECT_MAX}
          </Typography>
        </Box>
      </Box>
    </GameTooltip>
  );
};
