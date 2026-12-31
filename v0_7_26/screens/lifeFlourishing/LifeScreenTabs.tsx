import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { useContext } from 'react';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { ControllerGlyph } from '../../components/controller/ControllerGlyph';
import { Box, Typography } from '@mui/material';
import { Lock } from '@mui/icons-material';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t } from '../../util/translation';

export type LifeScreenTabKey = 'world' | 'evolution' | 'life' | 'manifestation';

interface TabConfig {
  key: LifeScreenTabKey;
  label: string;
  locked: boolean;
  lockReason: string;
}

interface LifeScreenTabsProps {
  current: LifeScreenTabKey;
  onChange: (tab: LifeScreenTabKey) => void;
  evolutionLocked: boolean;
  lifeLocked: boolean;
  manifestationVisible: boolean;
}

const PANEL_HEIGHT = 64;
const GOLD = '#d4b073';
const GOLD_GLOW = 'rgba(212, 176, 115, 0.65)';
const GOLD_DIM = 'rgba(212, 176, 115, 0.35)';
const PANEL_FILL = 'rgba(12, 9, 18, 0.92)';

/**
 * Decorative gold filigree that extends outward from the panel. Mirrored for
 * left and right sides via the flip prop.
 */
const Filigree: React.FC<{ flip?: boolean }> = ({ flip }) => (
  <svg
    width="180"
    height={PANEL_HEIGHT}
    viewBox="0 0 180 64"
    style={{
      transform: flip ? 'scaleX(-1)' : undefined,
      display: 'block',
      flexShrink: 0,
    }}
  >
    <defs>
      <linearGradient id="filFade" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0%" stopColor={GOLD} stopOpacity="1" />
        <stop offset="55%" stopColor={GOLD} stopOpacity="0.7" />
        <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
      </linearGradient>
    </defs>
    {/* The main top line continuing the panel border outward, then curling down */}
    <path
      d="M 180 8 L 90 8 Q 60 8 45 18 Q 28 30 18 28 Q 8 26 4 18"
      stroke="url(#filFade)"
      strokeWidth="1.5"
      fill="none"
    />
    {/* Secondary curl drifting further outward */}
    <path
      d="M 180 12 Q 130 14 105 22 Q 80 30 60 32 Q 38 34 22 42"
      stroke="url(#filFade)"
      strokeWidth="1"
      fill="none"
      opacity="0.75"
    />
    {/* Small ornament terminator on the outer end */}
    <g transform="translate(6 18)" opacity="0.8">
      <circle r="1.6" fill={GOLD} />
      <circle r="3" fill="none" stroke={GOLD} strokeWidth="0.5" opacity="0.55" />
    </g>
    <g transform="translate(22 42)" opacity="0.55">
      <circle r="1.2" fill={GOLD} />
    </g>
  </svg>
);

export const LifeScreenTabs: React.FC<LifeScreenTabsProps> = ({
  current,
  onChange,
  evolutionLocked,
  lifeLocked,
  manifestationVisible,
}) => {
  const playSfx = usePlaySfx();
  const controllerActive = useContext(ControllerContext).active;

  const tabs: TabConfig[] = [
    { key: 'world', label: t('World'), locked: false, lockReason: '' },
    {
      key: 'evolution',
      label: t('Evolution'),
      locked: evolutionLocked,
      lockReason: t('Pick a reality aspect first'),
    },
    {
      key: 'life',
      label: t('Life', {}, 'life'),
      locked: lifeLocked,
      lockReason: t('Open Evolution and unlock any species.'),
    },
    {
      key: 'manifestation',
      label: t('Manifest'),
      locked: !manifestationVisible,
      lockReason: t(
        "Unlock a tier 2 or higher species in Evolution, set it as a figment's primary species in Life, then spend qi to Manifest.",
      ),
    },
  ];

  return (
    <Box
      role="tablist"
      data-controller-tabs
      sx={{
        position: 'absolute',
        top: 0,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        zIndex: 50,
        pointerEvents: 'auto',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {controllerActive && <ControllerGlyph button="previous" />}
        <Filigree flip />

        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'stretch',
            // Subtle bevel on the slanted bottom edge via clip-path
            clipPath: 'polygon(0 0, 100% 0, calc(100% - 14px) 100%, 14px 100%)',
            paddingX: 3,
          }}
          style={{
            height: inlineCssLength(inlineDimension(PANEL_HEIGHT)),
            backgroundColor: PANEL_FILL,
            borderTop: `1px solid ${GOLD}`,
            boxShadow: `inset 0 1px 0 ${GOLD_DIM}, 0 2px 16px rgba(0, 0, 0, 0.55)`,
          }}
        >
          {tabs.map((tab, i) => {
            const isActive = current === tab.key;
            const button = (
              <Box
                role="tab"
                aria-selected={isActive}
                aria-disabled={tab.locked}
                tabIndex={controllerActive ? -1 : 0}
                key={tab.key}
                onClick={() => {
                  if (tab.locked) {
                    playSfx('Cancel');
                    return;
                  }
                  if (isActive) return;
                  onChange(tab.key);
                  playSfx('ChangeTab');
                }}
                onMouseEnter={() => !tab.locked && playSfx('Hover')}
                sx={{
                  position: 'relative',
                  px: 3.5,
                  display: 'flex',
                  alignItems: 'center',
                  userSelect: 'none',
                  transition: 'transform 0.2s ease',
                  '&:where([data-afnm-lifescreentabs-style-18-0="false"]):hover': {
                    transform: 'translateY(-1px)',
                  },
                }}
                style={{
                  cursor: tab.locked ? 'not-allowed' : 'pointer',
                  borderLeft: i > 0 ? `1px solid ${GOLD_DIM}` : undefined,
                }}
                data-afnm-lifescreentabs-style-18-0={tab.locked ? 'true' : 'false'}
              >
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '160%',
                    letterSpacing: '2px',
                    transition: 'color 0.2s ease, text-shadow 0.2s ease',
                  }}
                  style={{
                    color: tab.locked
                      ? 'rgba(212, 176, 115, 0.35)'
                      : isActive
                        ? '#fff5d6'
                        : 'rgba(212, 176, 115, 0.85)',
                    textShadow: isActive
                      ? `0 0 12px ${GOLD_GLOW}, 0 1px 2px #000`
                      : '0 1px 2px #000',
                  }}
                >
                  {tab.label}
                </Typography>

                {tab.locked && (
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <Lock
                      sx={{
                        fontSize: 34,
                        color: 'var(--afnm-ring-lifescreentabs-20-0)',
                        filter: 'drop-shadow(0 2px 4px #000)',
                        opacity: 0.95,
                      }}
                      style={cssVariableStyle({
                        '--afnm-ring-lifescreentabs-20-0': GOLD,
                      })}
                    />
                  </Box>
                )}

                {isActive && !tab.locked && (
                  <Box
                    sx={{
                      position: 'absolute',
                      left: '20%',
                      right: '20%',
                      bottom: 6,
                      height: '2px',
                    }}
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${GOLD} 50%, transparent 100%)`,
                      boxShadow: `0 0 10px ${GOLD_GLOW}`,
                    }}
                  />
                )}
              </Box>
            );

            return tab.locked ? (
              <GameTooltip
                key={tab.key}
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {tab.lockReason}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                {button}
              </GameTooltip>
            ) : (
              button
            );
          })}
        </Box>

        <Filigree />
        {controllerActive && <ControllerGlyph button="next" />}
      </Box>
    </Box>
  );
};
