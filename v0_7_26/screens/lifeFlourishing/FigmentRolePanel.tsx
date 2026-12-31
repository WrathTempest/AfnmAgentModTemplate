import { cssVariableStyle } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { AutoAwesome, Star } from '@mui/icons-material';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { lifeformMap } from '../../data/life/forms/forms';
import { StoredFigment } from '../../types/breakthrough';
import { t } from '../../util/translation';
import { getFigmentCustomIdleUrl } from '../../util/getFigmentCustomImages';
import { FigmentPortrait } from './FigmentAvatar';

interface FigmentRolePanelProps {
  evokedFigmentId: string | undefined;
  manifestedFigmentId: string | undefined;
  figments: StoredFigment[];
  onSelect: (figmentId: string) => void;
}

type RoleKind = 'manifested' | 'evoked';

interface RoleTheme {
  border: string;
  glow: string;
  headerBg: string;
  accent: string;
  accentSoft: string;
  ring: string;
}

const THEME: Record<RoleKind, RoleTheme> = {
  manifested: {
    border: 'rgba(255, 205, 110, 0.55)',
    glow: '0 0 18px rgba(255, 190, 90, 0.22)',
    headerBg: 'linear-gradient(180deg, rgba(255, 200, 95, 0.22) 0%, rgba(0, 0, 0, 0) 100%)',
    accent: '#ffe2a6',
    accentSoft: '#caa463',
    ring: '0 0 0 2px rgba(255, 205, 110, 0.9), 0 0 14px rgba(255, 190, 90, 0.5)',
  },
  evoked: {
    border: 'rgba(125, 200, 255, 0.55)',
    glow: '0 0 18px rgba(110, 190, 255, 0.22)',
    headerBg: 'linear-gradient(180deg, rgba(120, 200, 255, 0.2) 0%, rgba(0, 0, 0, 0) 100%)',
    accent: '#c4e8ff',
    accentSoft: '#7fb6e0',
    ring: '0 0 0 2px rgba(125, 200, 255, 0.9), 0 0 14px rgba(110, 190, 255, 0.5)',
  },
};

function figmentName(figment: StoredFigment): string {
  return (
    figment.customName ??
    figment.autoName ??
    (figment.primarySpecies && lifeformMap[figment.primarySpecies]?.species) ??
    t('Unnamed Figment')
  );
}

function RoleSlot({
  kind,
  figment,
  onSelect,
}: {
  kind: RoleKind;
  figment: StoredFigment | undefined;
  onSelect: (figmentId: string) => void;
}) {
  const playSfx = usePlaySfx();
  const theme = THEME[kind];
  const isManifested = kind === 'manifested';
  const label = isManifested ? t('Manifested') : t('Evoked');
  const filledSubtitle = isManifested ? t('Leads incursion defence') : t('Fights as party member');
  const emptyTitle = isManifested ? t('Nothing manifested') : t('Nothing evoked');
  const emptyHint = isManifested
    ? t('Give a figment flesh to defend your world.')
    : t('Call a figment to fight beside you.');
  const RoleIcon = isManifested ? AutoAwesome : Star;
  const filled = !!figment;

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            style={{
              color: theme.accent,
            }}
            sx={{
              fontSize: "120%",
              fontFamily: "fancyFont"
            }}>
            {label}
          </Typography>
          <Typography sx={{
            fontSize: "100%"
          }}>
            {isManifested
              ? t(
                  'The manifested figment is born into your world and leads the defence against incursions.',
                )
              : t(
                  'The evoked figment is summoned to fight as a party member beside you and the manifested figment.',
                )}
          </Typography>
          {filled && figment && (
            <Typography
              sx={{
                fontSize: "95%",
                opacity: 0.8,
                mt: 0.5
              }}>
              {t('Currently: {name}. Click to edit it.', {
                name: figmentName(figment),
              })}
            </Typography>
          )}
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={() => {
          if (!figment) return;
          playSfx('ChangeTab');
          onSelect(figment.id);
        }}
        onMouseEnter={() => filled && playSfx('Hover')}
        data-hover-enabled={filled ? 'true' : 'false'}
        sx={{
          position: 'relative',
          borderRadius: '8px',
          overflow: 'hidden',
          transition: 'transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease',
          '&:where([data-hover-enabled="true"]):hover': {
            transform: 'translateX(-3px)',
            boxShadow: 'var(--afnm-figmentrolepanel-5-0)',
          },
          boxShadow: 'var(--afnm-cascade-figmentrolepanel-5-0)',
        }}
        style={cssVariableStyle({
          '--afnm-figmentrolepanel-5-0': filled
            ? `${theme.glow}, 0 0 22px rgba(0,0,0,0.5)`
            : undefined,
          border: `1px solid ${theme.border}`,
          background: filled
            ? 'linear-gradient(180deg, rgba(24, 19, 12, 0.92) 0%, rgba(12, 9, 6, 0.94) 100%)'
            : 'rgba(8, 7, 5, 0.6)',
          '--afnm-cascade-figmentrolepanel-5-0': filled
            ? theme.glow
            : 'inset 0 0 14px rgba(0, 0, 0, 0.5)',
          opacity: filled ? 1 : 0.78,
          cursor: filled ? 'pointer' : 'default',
        })}
      >
        {/* Role header strip */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.7,
            px: 1.1,
            py: 0.7,
          }}
          style={{
            background: theme.headerBg,
            borderBottom: `1px solid ${theme.border}`,
          }}
        >
          <RoleIcon
            sx={{ fontSize: 16 }}
            style={{
              color: theme.accent,
            }}
          />
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '92%',
              letterSpacing: '2px',
              textShadow: '0 1px 2px #000',
            }}
            style={{
              color: theme.accent,
            }}
          >
            {label}
          </Typography>
        </Box>

        {/* Body: filled figment or empty placeholder */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.1, px: 1.1, py: 1 }}>
          {filled && figment ? (
            <>
              <Box
                sx={{ height: '46px', borderRadius: '50%' }}
                style={{
                  boxShadow: theme.ring,
                }}
              >
                <FigmentPortrait
                  primarySpecies={figment.primarySpecies}
                  size={46}
                  overrideImage={getFigmentCustomIdleUrl(figment.customImages)}
                />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '108%',
                    color: '#f0e2bc',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {figmentName(figment)}
                </Typography>
                <Typography
                  sx={{ fontSize: '80%', lineHeight: 1.2 }}
                  style={{
                    color: theme.accentSoft,
                  }}
                >
                  {filledSubtitle}
                </Typography>
              </Box>
            </>
          ) : (
            <>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  flexShrink: 0,
                  borderRadius: '50%',
                  background: 'rgba(0, 0, 0, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                style={{
                  border: `1px dashed ${theme.border}`,
                }}
              >
                <RoleIcon
                  sx={{ fontSize: 22 }}
                  style={{
                    color: theme.border,
                  }}
                />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontFamily: 'fancyFont', fontSize: '102%', color: '#9c9070' }}>
                  {emptyTitle}
                </Typography>
                <Typography
                  sx={{ fontSize: '80%', color: 'rgba(180, 165, 120, 0.65)', lineHeight: 1.25 }}
                >
                  {emptyHint}
                </Typography>
              </Box>
            </>
          )}
        </Box>
      </Box>
    </GameTooltip>
  );
}

/**
 * Persistent left-side panel that surfaces the two global figment roles as
 * dedicated slots: which figment is Manifested (gold) and which is Evoked
 * (azure), or a clear empty state when a role is unfilled. Mirrors the figment
 * roster on the right so the screen reads as Roles | Figment editor | Roster.
 */
export const FigmentRolePanel: React.FC<FigmentRolePanelProps> = ({
  evokedFigmentId,
  manifestedFigmentId,
  figments,
  onSelect,
}) => {
  const manifestedFigment = manifestedFigmentId
    ? figments.find((f) => f.id === manifestedFigmentId)
    : undefined;
  const evokedFigment = evokedFigmentId
    ? figments.find((f) => f.id === evokedFigmentId)
    : undefined;

  return (
    <Box
      sx={{
        position: 'absolute',
        left: 24,
        top: 100,
        width: 240,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.2,
        zIndex: 5,
      }}
    >
      <Typography
        sx={{
          textAlign: 'center',
          fontFamily: 'fancyFont',
          fontSize: '150%',
          color: '#f3e3b8',
          letterSpacing: '3px',
          textShadow: '0 0 8px rgba(220, 180, 100, 0.4)',
          mb: 0.2,
        }}
      >
        {t('Active Roles')}
      </Typography>
      <RoleSlot kind="manifested" figment={manifestedFigment} onSelect={onSelect} />
      <RoleSlot kind="evoked" figment={evokedFigment} onSelect={onSelect} />
    </Box>
  );
};
