import React, { useMemo } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { motion } from 'motion/react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { PillarPalette } from '../../components/mui/ThemeProvider';
import { GameDialog } from '../../components/game/GameDialog';
import { getPillarFlowBreakdown } from '../../util/getPillarFlowBreakdown';
import { t } from '../../util/translation';
import { glow } from './pillarDialogTheme';
import { LedgerRow, GroupLabel, Panel } from './pillarDialogStyle';

interface PillarDetailedViewDialogProps {
  onClose: () => void;
}

/** Matches the thresholds used by the on-grid StabilityDisplay. */
const stabilityColor = (ratio: number, p: PillarPalette): string => {
  if (ratio >= 1) return p.jade;
  if (ratio >= 0.6) return p.stabilityWarn;
  if (ratio >= 0.4) return p.stabilityLow;
  return p.crimson;
};

export const PillarDetailedViewDialog: React.FC<PillarDetailedViewDialogProps> = ({ onClose }) => {
  const p = useTheme().palette.pillar;
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const breakdown = useMemo(() => getPillarFlowBreakdown(breakthrough), [breakthrough]);
  const { stability, qither } = breakdown;

  const totalTiles = breakthrough.pillarCreation?.grid?.length ?? 0;
  const qitherGenerated =
    qither.providedBySources + qither.createdByChanneling + qither.emittedByPortalExits;
  const qitherPerTile = totalTiles > 0 ? qitherGenerated / totalTiles : 0;

  const ratio =
    stability.totalRequirement > 0 ? stability.totalProvided / stability.totalRequirement : 0;
  const meterColor = stabilityColor(ratio, p);
  const fillPct = Math.min(ratio, 1) * 100;
  const surplus = stability.totalProvided - stability.totalRequirement;

  return (
    <GameDialog
      id="pillar-detailed-view"
      onClose={onClose}
      showBackdrop
      width="sm"
      height="80vh"
      removePad
      title={t('Pillar Details')}
    >
      <Box
        sx={{
          mt: "-10px",
          px: 4,
          flexGrow: 1,
          position: "relative",
          overflow: "hidden"
        }}>
        {/* Title clearance */}
        <Box
          sx={{
            flexShrink: 0,
            height: 40
          }} />
        <Box
          sx={{
            position: "absolute",
            top: 40,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            gap: 1.75,
            pr: 0.5,
            pb: 1,
            overflowY: 'auto'
          }}>
          {/* Stability */}
          <Panel title={t('Stability')} delay={0.05}>
            {/* Hero meter */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  mb: 0.75
                }}>
                <Typography
                  style={{
                    color: p.parchment,
                  }}
                  sx={{
                    fontSize: "70%",
                    fontWeight: 700,
                    opacity: 0.6,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase'
                  }}>
                  {ratio >= 1 ? t('Pillar Stabilised') : t('Stabilising')}
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 0.75
                  }}>
                  <Typography
                    style={{
                      color: meterColor,
                      textShadow: glow(meterColor, p.glowAlpha),
                    }}
                    sx={{
                      fontFamily: "fancyFont",
                      fontSize: "220%",
                      lineHeight: 1
                    }}>
                    {stability.totalProvided}
                  </Typography>
                  <Typography
                    style={{
                      color: p.parchment,
                    }}
                    sx={{
                      fontSize: "120%",
                      opacity: 0.6
                    }}>
                    / {stability.totalRequirement}
                  </Typography>
                </Box>
              </Box>
              <Box
                sx={{
                  position: 'relative',
                  height: 14,
                  borderRadius: '7px',
                  overflow: 'hidden',
                }}
                style={{
                  background: p.meterTrack,
                  border: `1px solid ${p.meterBorder}`,
                  boxShadow: `inset 0 2px 5px ${p.meterInsetShadow}`,
                }}
              >
                <Box
                  component={motion.div}
                  initial={{ width: 0 }}
                  animate={{ width: `${fillPct}%` }}
                  transition={{
                    delay: 0.3,
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    height: '100%',
                  }}
                  style={{
                    background: `linear-gradient(90deg, ${meterColor}99, ${meterColor})`,
                    boxShadow: `0 0 14px ${meterColor}aa`,
                  }}
                />
              </Box>
              {surplus !== 0 && (
                <Typography
                  style={{
                    color: surplus >= 0 ? p.jade : p.crimson,
                  }}
                  sx={{
                    fontSize: "78%",
                    mt: 0.5,
                    opacity: 0.9,
                    textAlign: 'right'
                  }}>
                  {surplus >= 0
                    ? t('{surplus} surplus stability', {
                        surplus: `+${surplus}`,
                      })
                    : t('{deficit} short of requirement', {
                        deficit: `${surplus}`,
                      })}
                </Typography>
              )}
            </Box>

            <GroupLabel color={p.ember}>{t('Requirement')}</GroupLabel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.6,
                mb: 1.5
              }}>
              <LedgerRow
                label={t('Base requirement')}
                value={stability.baseRequirement}
                color={p.gold}
              />
              <LedgerRow
                label={t('Used by absorbers')}
                value={stability.usedByAbsorbers}
                color={p.ember}
              />
              <LedgerRow
                label={t('Used by channeling shards')}
                value={stability.usedByChanneling}
                color={p.ember}
              />
            </Box>

            <GroupLabel color={p.jade}>{t('Provided')}</GroupLabel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.6
              }}>
              <LedgerRow
                label={t('Provided by stabilizers')}
                value={stability.providedByStabilizers}
                color={p.jade}
                signed
              />
              <LedgerRow
                label={t('Provided by channeling shards')}
                value={stability.providedByChanneling}
                color={p.jade}
                signed
              />
            </Box>
          </Panel>

          {/* Qither */}
          <Panel title={t('Qither')} delay={0.13}>
            <GroupLabel color={p.jade}>{t('Generated')}</GroupLabel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.6,
                mb: 1.5
              }}>
              <LedgerRow
                label={t('Provided by sources')}
                value={qither.providedBySources}
                color={p.jade}
                signed
              />
              <LedgerRow
                label={t('Created by channeling shards')}
                value={qither.createdByChanneling}
                color={p.jade}
                signed
              />
              <LedgerRow
                label={t('Emitted by portal exits')}
                value={qither.emittedByPortalExits}
                color={p.jade}
                signed
              />
            </Box>

            <GroupLabel color={p.ember}>{t('Spent')}</GroupLabel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.6,
                mb: 1.5
              }}>
              <LedgerRow
                label={t('Consumed by stabilizers')}
                value={qither.consumedByStabilizers}
                color={p.ember}
              />
              <LedgerRow
                label={t('Consumed by absorbers')}
                value={qither.consumedByAbsorbers}
                color={p.ember}
              />
              <LedgerRow label={t('Wasted')} value={qither.wasted} color={p.crimson} />
            </Box>

            <GroupLabel color={p.jade}>{t('Tiles')}</GroupLabel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.6,
                mb: 1.5
              }}>
              <LedgerRow label={t('Total tiles')} value={totalTiles} color={p.jade} />
              <LedgerRow
                label={t('Qither per tile')}
                value={qitherPerTile.toFixed(1)}
                color={p.jade}
              />
            </Box>
          </Panel>
        </Box>
      </Box>
    </GameDialog>
  );
};
