import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { Add } from '@mui/icons-material';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { ButtonShineGlow } from '../../components/mui/ButtonShineGlow';
import { lifeformMap } from '../../data/life/forms/forms';
import { t } from '../../util/translation';

interface FigmentEvolutionSlotProps {
  role: 'primary' | 'secondary';
  speciesName?: string;
  onClick: () => void;
  disabled?: boolean;
  /** Override the default size (130 for primary, 110 for secondary). */
  size?: number;
  /** Hide the label below the slot. Default true. */
  showLabel?: boolean;
  /**
   * Custom image to show in place of the species art (a figment's uploaded
   * idle pose). The species label/placeholder logic still uses speciesName.
   */
  overrideImage?: string;
}

export const FigmentEvolutionSlot: React.FC<FigmentEvolutionSlotProps> = ({
  role,
  speciesName,
  onClick,
  disabled,
  size: sizeOverride,
  showLabel = true,
  overrideImage,
}) => {
  const playSfx = usePlaySfx();
  const form = speciesName ? lifeformMap[speciesName] : null;
  const isPrimary = role === 'primary';
  const size = sizeOverride ?? (isPrimary ? 130 : 110);
  const accent = isPrimary ? '#ffd76e' : '#cdd2dc';
  const accentSoft = isPrimary ? 'rgba(255, 215, 110, 0.55)' : 'rgba(205, 210, 220, 0.5)';

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={() => {
        if (disabled) return;
        playSfx('Select');
        onClick();
      }}
      onMouseEnter={() => !disabled && playSfx('Hover')}
      sx={{
        position: 'relative',
        borderRadius: '50%',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:where([data-afnm-figmentevolutionslot-style-1-0="false"]):hover': {
          transform: 'scale(1.05)',
          boxShadow: 'var(--afnm-selector-figmentevolutionslot-0-0)',
        },
      }}
      style={cssVariableStyle({
        '--afnm-selector-figmentevolutionslot-0-0': `0 0 28px ${accentSoft}`,
        width: inlineDimension(size),
        height: inlineDimension(size),
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      })}
      data-afnm-figmentevolutionslot-style-1-0={disabled ? 'true' : 'false'}
    >
      {/* Animated WebGL shine glow drawn around an empty primary slot to
          call the player in. Uses the same renderer as GameIconButton's
          fancyBorder. Padding has to scale with the slot radius so the
          halo can fade to ~0 before the canvas edge (otherwise the cut
          off draws a hard line on the cardinal sides). */}
      {!form && isPrimary && (
        <ButtonShineGlow shape="circle" color={accent} padding={Math.round(size * 0.35)} />
      )}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        style={{
          border: form ? `3px solid ${accent}` : `3px dashed ${accentSoft}`,
          background: form
            ? isPrimary
              ? 'transparent'
              : 'rgba(0,0,0,0.7)'
            : isPrimary
              ? 'rgba(0,0,0,0.25)'
              : 'rgba(0,0,0,0.7)',
          boxShadow: form
            ? isPrimary
              ? `0 0 18px ${accentSoft}`
              : `0 0 16px ${accentSoft}, inset 0 0 12px rgba(0,0,0,0.5)`
            : 'none',
        }}
      >
        {form ? (
          <Box
            component="img"
            src={overrideImage ?? form.image}
            alt={form.species}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transformOrigin: 'bottom center',
              '@keyframes figmentPrimaryBreathing': {
                '0%': { transform: 'scale3d(1, 1, 1)' },
                '25%, 30%': { transform: 'scale3d(1.01, 1.01, 1)' },
                '60%': { transform: 'scale3d(1, 1, 1)' },
                '100%': { transform: 'scale3d(1, 1, 1)' },
              },
            }}
            style={{
              animation: isPrimary ? 'figmentPrimaryBreathing 5s infinite ease-in-out' : undefined,
            }}
          />
        ) : size >= 110 ? (
          // Big enough to fit a placeholder label inline with the plus.
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.5,
              px: 1.5,
              pointerEvents: 'none',
            }}
          >
            <Add
              style={{
                fontSize: size * 0.3,
                color: accentSoft,
              }}
            />
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '95%',
                textAlign: 'center',
                lineHeight: 1.1,
                letterSpacing: '1px',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
              style={{
                color: accentSoft,
              }}
            >
              {isPrimary ? t('Select Primary Species') : t('Select Secondary Species')}
            </Typography>
          </Box>
        ) : (
          // Small slot: just a centred plus sign. Context comes from the
          // tooltip / surrounding layout, not text crammed into 70 px.
          <Add
            sx={{
              opacity: 0.85,
            }}
            style={{
              fontSize: size * 0.5,
              color: accent,
              filter: `drop-shadow(0 0 6px ${accentSoft})`,
            }}
          />
        )}
      </Box>
      {/* Outside label. The caller can force it on via showLabel, and we
          ALSO force it on when the slot is too small to render an inline
          placeholder (small empty slots otherwise have no indication of
          what they're for). */}
      {(showLabel || (!form && size < 110)) && (
        <Typography
          sx={{
            position: 'absolute',
            bottom: -22,
            left: '50%',
            transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
            textAlign: 'center',
            fontFamily: 'fancyFont',
            fontSize: '95%',
            letterSpacing: '1px',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            pointerEvents: 'none',
          }}
          style={{
            color: form ? accent : accentSoft,
          }}
        >
          {form ? t(form.species) : isPrimary ? t('Select Primary') : t('Select Secondary')}
        </Typography>
      )}
    </Box>
  );
};
