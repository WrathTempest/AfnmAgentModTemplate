import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { Realm, RealmProgress, realmToName, realmToTier } from '../../types/realm';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { t } from '../../util/translation';

interface CombatNameplateProps {
  name: string;
  realm: Realm;
  realmProgress: RealmProgress;
  /** Left-anchored (player) plaques curve their top-right corner; right-anchored mirror it. */
  left: boolean;
  /** Number of additional opponents beyond the named one (shown as "+N"). */
  additionalCount?: number;
}

const TEXT_SHADOW = `
  -1px -1px 2px rgba(0,0,0,0.8),
  1px -1px 2px rgba(0,0,0,0.8),
  -1px 1px 2px rgba(0,0,0,0.8),
  1px 1px 2px rgba(0,0,0,0.8),
  0 0 4px rgba(212, 175, 55, 0.3)
`;

/**
 * The name + realm plaque shown in a bottom corner of the combat screen. Mirrors the
 * golden frame styling used by the header, anchored to the bottom (rounded top corner
 * facing the centre of the screen).
 */
const CombatNameplate: React.FC<CombatNameplateProps> = ({
  name,
  realm,
  realmProgress,
  left,
  additionalCount = 0,
}) => {
  const innerRadius = left ? 'borderTopRightRadius' : 'borderTopLeftRadius';

  return (
    <Box
      style={cssVariableStyle({
        '--afnm-combatnameplate-0-0': createGoldenCrosshatchPreset('smallBox'),
        alignItems: left ? 'flex-start' : 'flex-end',
      })}
      sx={{
        px: left ? 2 : 2,
        pl: left ? 2 : 6,
        pr: left ? 6 : 2,
        pt: 1.5,
        pb: 1,
        display: "flex",
        flexDirection: "column",
        position: 'relative',
        overflow: 'hidden',

        background: `
          radial-gradient(
            ellipse at center,
            rgba(40, 35, 30, 0.85) 0%,
            rgba(50, 42, 35, 0.8) 40%,
            rgba(60, 50, 40, 0.75) 60%,
            rgba(70, 58, 45, 0.7) 80%,
            rgba(80, 65, 50, 0.65) 100%
          ),
          linear-gradient(0deg,
            rgba(60, 50, 40, 0.75) 0%,
            rgba(50, 42, 35, 0.8) 100%
          )
        `,

        borderTop: '4px solid #d4af37',
        [left ? 'borderRight' : 'borderLeft']: '4px solid #d4af37',
        [innerRadius]: '50px',

        boxShadow: `
          inset 0 1px 2px rgba(0, 0, 0, 0.2),
          inset 0 -1px 2px rgba(0, 0, 0, 0.3),
          0 -1px 2px rgba(0, 0, 0, 0.2),
          0 0 8px rgba(212, 175, 55, 0.1)
        `,

        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          background: 'var(--afnm-combatnameplate-0-0)',
          mask: `
            linear-gradient(90deg, black 0%, transparent 15%, transparent 85%, black 100%),
            linear-gradient(180deg, black 0%, transparent 25%, transparent 75%, black 100%)
          `,
          maskComposite: 'intersect',
          WebkitMask: `
            linear-gradient(90deg, black 0%, transparent 15%, transparent 85%, black 100%),
            linear-gradient(180deg, black 0%, transparent 25%, transparent 75%, black 100%)
          `,
          WebkitMaskComposite: 'source-in',
          [innerRadius]: '50px',
          pointerEvents: 'none',
        }
      }}>
      <Typography
        style={{
          textShadow: TEXT_SHADOW,
        }}
        sx={{
          fontSize: "180%",
          fontWeight: 600,
          color: "#f4e4bc",
          position: 'relative',
          zIndex: 1
        }}>
        {name}
        {additionalCount > 0 && (
          <Box component="span" sx={{ ml: 1, fontSize: '80%', opacity: 0.9 }}>
            {t('+{count}', { count: additionalCount })}
          </Box>
        )}
      </Typography>
      <Typography
        style={{
          textShadow: TEXT_SHADOW,
        }}
        sx={{
          color: "#f4e4bc",
          position: 'relative',
          zIndex: 1
        }}>
        {t(`${realmToName[realm]} (${realmToTier[realm]}) ${realmProgress}`)}
      </Typography>
    </Box>
  );
};

export const MemoCombatNameplate = React.memo(CombatNameplate);
