import type { ReactNode } from 'react';
import { ArrowRightAlt, Done } from '@mui/icons-material';
import { Box, Divider, Typography, useTheme } from '@mui/material';
import { cssVariableStyle } from '../../util/inlineStyles';
import { getIconStroke } from '../../util/getIconStroke';
import { GameDialog } from './GameDialog';
import { createGrayCrosshatchPreset } from '../../util/crosshatchPatterns';
import { formatNumber } from '../../util/formatNumber';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { elementToName } from '../../types';
import { getYearElement } from '../../util/getYearElement';
import type { ManifestationAspect } from '../../types/breakthrough';
import { ASPECTS, ASPECT_COLOUR } from '../../data/life/manifestationAspects';
import { mineConfigs } from '../../data/mine/mineConfigs';
import type { MonthEndSummary } from '../../types/reduxState';
import { t } from '../../util/translation';

const ASPECT_LABEL: Record<ManifestationAspect, string> = {
  creativity: 'Creativity',
  empathy: 'Empathy',
  agency: 'Agency',
};

export function MonthEndSummaryDialog({
  month,
  onClose,
}: {
  month: MonthEndSummary;
  onClose: () => void;
}) {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const renderDate = (year: number, month: number) => {
    return (
      <Typography
        sx={{
          fontSize: '150%',
        }}
      >
        {parseTooltipLine(
          t(
            `Year <num>{year}</num> of <name>${elementToName[getYearElement(year)]}</name> Month <num>{month}</num>`,
            {
              year: String(year),
              month,
            },
          ),
        )}
      </Typography>
    );
  };

  const renderChange = (name: string, value: number, extraText?: ReactNode, isError?: boolean) => {
    if (value === 0) {
      return null;
    }

    return (
      <Box
        sx={{
          background: 'var(--afnm-monthenddialog-1-0)',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          borderRadius: '4px',
          px: 1.5,
          py: 0.5,
          display: 'inline-block',
          mr: 1,
          mb: 0.5,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '0',
            right: '0',
            bottom: '0',
            width: '50%',
            background: 'var(--afnm-monthenddialog-1-1)',
            mask: `
              linear-gradient(270deg,
                black 0%,
                black 30%,
                rgba(0,0,0,0.7) 60%,
                transparent 100%
              )
            `,
            WebkitMask: `
              linear-gradient(270deg,
                black 0%,
                black 30%,
                rgba(0,0,0,0.7) 60%,
                transparent 100%
              )
            `,
            pointerEvents: 'none',
            zIndex: 0,
          },
          '& > *': {
            position: 'relative',
            zIndex: 1,
          },
        }}
        style={cssVariableStyle({
          '--afnm-monthenddialog-1-0': isDarkMode
            ? `linear-gradient(90deg, rgba(60, 55, 45, 0.6) 0%, rgba(50, 45, 35, 0.4) 100%)`
            : `linear-gradient(90deg, rgba(240, 235, 220, 0.4) 0%, rgba(235, 225, 200, 0.2) 100%)`,
          '--afnm-monthenddialog-1-1': createGrayCrosshatchPreset('grayIcon'),
        })}
      >
        <Typography
          component="span"
          sx={{
            fontSize: '110%',
          }}
        >
          <span
            style={{
              color: isDarkMode ? '#c4b088' : '#6a5a3a',
              fontWeight: 500,
            }}
          >
            {t('{name}:', { name: name })}
          </span>{' '}
          <span
            style={{
              color: isError
                ? isDarkMode
                  ? '#ff6b6b'
                  : '#8b0000'
                : isDarkMode
                  ? '#90ee90'
                  : '#006400',
              fontWeight: 600,
              textShadow: isDarkMode
                ? '1px 1px 1px rgba(0, 0, 0, 0.8)'
                : '1px 1px 1px rgba(255, 255, 255, 0.6)',
            }}
          >
            {!isError && value > 0 ? '+' : ''}
            {formatNumber(value)}
          </span>{' '}
          {extraText}
        </Typography>
      </Box>
    );
  };

  const getAgeString = () => {
    if (month.remainingLife < 10) {
      return <i>({t('Dying')})</i>;
    }
    if (month.remainingLife < 20) {
      return <i>({t('Ancient', {}, 'ageState')})</i>;
    }
  };

  const renderMonth = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        {month.yearEnd && renderChange('Age', 1, getAgeString())}
        {renderChange(t('Qi', undefined, 'qi'), month.qi)}
        {renderChange(t('Qi Droplets', {}, 'stat'), month.droplets ?? 0)}
        {renderChange(t('Spirit Stones'), month.spiritStones)}
        {renderChange(t('Sect Favour'), month.sectFavour)}
        {month.readyServices > 0 && (
          <Box
            sx={{
              border: '1px solid #d4af37',
              borderRadius: '4px',
              px: 1.5,
              py: 0.5,
              fontWeight: 600,
            }}
            style={{
              color: isDarkMode ? '#FFD700' : '#8b6508',
            }}
          >
            {t('{count} sect service results ready to collect', {
              count: month.readyServices,
            })}
          </Box>
        )}
        {renderChange(t('Battle Sense', undefined, 'socialStat'), month.battlesense)}
        {renderChange(t('Craft Skill', undefined, 'socialStat'), month.craftskill)}
        {month.approvals.map((character) =>
          renderChange(
            t(`{character} approval`, {
              character: t(character),
            }),
            1,
          ),
        )}
        {Object.entries(month.reputations).map((e) =>
          renderChange(t('{name} Reputation', { name: e[0] }), e[1]),
        )}
      </Box>
    );
  };

  const getEvents = () => {
    const output = month.events.map((e) => (
      <Box
        key={e.key}
        style={{
          background: isDarkMode
            ? `
            radial-gradient(
              ellipse at center,
              rgba(70, 60, 45, 0.9) 0%,
              rgba(60, 50, 35, 0.85) 30%,
              rgba(50, 40, 25, 0.8) 50%,
              rgba(40, 30, 20, 0.75) 100%
            )
          `
            : `
            radial-gradient(
              ellipse at center,
              rgba(250, 240, 220, 0.9) 0%,
              rgba(235, 225, 200, 0.85) 30%,
              rgba(220, 210, 180, 0.8) 50%,
              rgba(205, 190, 160, 0.75) 100%
            )
          `,
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #d4af37',
          borderRadius: '4px',

          boxShadow: `
        inset 0 1px 2px rgba(0, 0, 0, 0.1),
        0 1px 3px rgba(0, 0, 0, 0.2)
      `,

          ml: 1,
          px: 1.5,
          py: 0.5,
          minWidth: '120px',
          position: 'relative',

          '&::after': {
            content: '""',
            position: 'absolute',
            top: '1px',
            left: '1px',
            right: '1px',
            bottom: '1px',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            borderRadius: '3px',
            pointerEvents: 'none',
          },
        }}
      >
        <Typography
          style={{
            color: isDarkMode ? '#c4b088' : '#7a6a4a',
            textShadow: isDarkMode
              ? '1px 1px 1px rgba(0, 0, 0, 0.8)'
              : '1px 1px 1px rgba(255, 255, 255, 0.8)',
          }}
          sx={{
            fontSize: '85%',
            lineHeight: '5px',
            mt: 1.5,
            whiteSpace: 'nowrap',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {t(e.location)}
        </Typography>
        <Typography
          style={{
            color: isDarkMode ? '#e8d4a0' : '#5a4a2a',
            textShadow: isDarkMode
              ? '1px 1px 1px rgba(0, 0, 0, 0.8)'
              : '1px 1px 1px rgba(255, 255, 255, 0.8)',
          }}
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            position: 'relative',
            zIndex: 1,
          }}
        >
          {t(e.name)}
        </Typography>
      </Box>
    ));

    if (output.length === 0) {
      return (
        <Box
          sx={{
            borderRadius: '4px',
            px: 2,
            py: 1,
            mt: 1,
          }}
          style={{
            background: isDarkMode
              ? `linear-gradient(90deg, rgba(60, 60, 60, 0.3) 0%, rgba(50, 50, 50, 0.2) 100%)`
              : `linear-gradient(90deg, rgba(235, 235, 235, 0.3) 0%, rgba(220, 220, 220, 0.2) 100%)`,
            border: isDarkMode
              ? '1px solid rgba(150, 150, 150, 0.3)'
              : '1px solid rgba(150, 150, 150, 0.3)',
          }}
        >
          <Typography
            style={{
              color: isDarkMode ? '#999' : '#666',
            }}
            sx={{
              fontSize: '110%',
              fontStyle: 'italic',
            }}
          >
            {t('No new events')}
          </Typography>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          mt: 1,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        {output}
      </Box>
    );
  };

  return (
    <GameDialog
      id="month-end"
      onClose={onClose}
      showBackdrop
      width="md"
      height="60vh"
      title={month.yearEnd ? t('Year End') : t('Month End')}
    >
      <Box
        aria-live="assertive"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 1,
          }}
        >
          {renderDate(month.startDate.year, month.startDate.month)}
          <ArrowRightAlt sx={{ mx: 3, alignSelf: 'center' }} />
          {renderDate(month.endDate.year, month.endDate.month)}
        </Box>
        <Divider sx={{ mt: 5, mx: 10 }} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            flexBasis: 0,
            pb: 2,
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          <Box
            sx={{
              my: 1,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            {month.completedEvents.map((e) => (
              <Box
                key={e}
                style={{
                  background: isDarkMode
                    ? `
                        radial-gradient(
                          ellipse at center,
                          rgba(70, 60, 45, 0.9) 0%,
                          rgba(60, 50, 35, 0.85) 30%,
                          rgba(50, 40, 25, 0.8) 50%,
                          rgba(40, 30, 20, 0.75) 100%
                        )
                      `
                    : `
                        radial-gradient(
                          ellipse at center,
                          rgba(250, 240, 220, 0.9) 0%,
                          rgba(235, 225, 200, 0.85) 30%,
                          rgba(220, 210, 180, 0.8) 50%,
                          rgba(205, 190, 160, 0.75) 100%
                        )
                      `,
                }}
                sx={{
                  position: 'relative',
                  border: '1px solid #d4af37',
                  borderRadius: '4px',

                  boxShadow: `
                    inset 0 1px 2px rgba(0, 0, 0, 0.1),
                    0 1px 3px rgba(0, 0, 0, 0.2)
                  `,

                  mr: 1,
                  px: 1.5,
                  py: 0.5,
                  minWidth: '120px',

                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: '1px',
                    left: '1px',
                    right: '1px',
                    bottom: '1px',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '3px',
                    pointerEvents: 'none',
                  },
                }}
              >
                <Typography
                  style={{
                    color: isDarkMode ? '#e8d4a0' : '#5a4a2a',
                    textShadow: isDarkMode
                      ? '1px 1px 1px rgba(0, 0, 0, 0.8)'
                      : '1px 1px 1px rgba(255, 255, 255, 0.8)',
                  }}
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {t(e.split('_')[0])}
                </Typography>
                <Box
                  sx={{
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <Done
                    sx={{
                      color: 'lime',
                      fontSize: '300%',
                      alignSelf: 'center',
                      strokeWidth: '0.5px',
                    }}
                    style={{
                      stroke: getIconStroke(theme),
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Box>
          {month.gardens && (
            <Box
              sx={{
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '4px',
                px: 1.5,
                py: 0.5,
                mb: 0.5,
                position: 'relative',
              }}
            >
              <Typography
                sx={{
                  fontSize: '110%',
                }}
              >
                <span
                  style={{
                    color: isDarkMode ? '#c4b088' : '#5a5a2a',
                    fontWeight: 500,
                  }}
                >
                  {t('Herb Gardens:')}
                </span>{' '}
                {month.gardens.map(
                  ({
                    location,
                    harvestableCount,
                    daysRemaining,
                    hasActiveCrops,
                    storedItemCount,
                  }) => {
                    return (
                      <span
                        key={location}
                        style={{
                          color:
                            harvestableCount > 0 || storedItemCount > 0
                              ? isDarkMode
                                ? '#FFD700'
                                : '#F59E0B'
                              : hasActiveCrops
                                ? isDarkMode
                                  ? '#90ee90'
                                  : '#2e7d32'
                                : isDarkMode
                                  ? '#ff6b6b'
                                  : '#b71c1c',
                          marginRight: '16px',
                          fontWeight: 600,
                        }}
                      >
                        {t(location)}:{' '}
                        {harvestableCount > 0 || storedItemCount > 0 ? (
                          <b>
                            {harvestableCount > 0 &&
                              t('{count} ready', {
                                count: Math.floor(harvestableCount),
                              })}
                            {harvestableCount > 0 && storedItemCount > 0 && ', '}
                            {storedItemCount > 0 &&
                              t('{count} stored', {
                                count: Math.floor(storedItemCount),
                              })}
                            {daysRemaining > 0 &&
                              t(', {days} [[{days} | 1 : day | days]]', {
                                days: Math.floor(daysRemaining),
                              })}
                          </b>
                        ) : hasActiveCrops ? (
                          <b>
                            {t('{daysRemaining} [[{daysRemaining} | 1 : day | days]]', {
                              daysRemaining: Math.floor(daysRemaining),
                            })}
                          </b>
                        ) : (
                          <b>{t('empty')}</b>
                        )}
                      </span>
                    );
                  },
                )}
              </Typography>
            </Box>
          )}
          {(() => {
            // Surface ore-extractor storage totals for each mine that has at
            // least one installed extractor. Colour shifts to green once an
            // extractor reaches its cap so the player knows it's paused.
            const mineLines: ReactNode[] = [];
            for (const { mineId, stored, capacity } of month.mines) {
              const isFull = stored >= capacity;
              const config = mineConfigs[mineId];
              const mineLabel = config ? t(config.locationName) : mineId;

              mineLines.push(
                <span
                  key={mineId}
                  style={{
                    color: isFull
                      ? isDarkMode
                        ? '#90ee90'
                        : '#2e7d32'
                      : isDarkMode
                        ? '#FFB74D'
                        : '#E65100',
                    marginRight: '16px',
                    fontWeight: 600,
                  }}
                >
                  {mineLabel}:{' '}
                  <b>
                    {t('Stored {stored}/{capacity}', {
                      stored,
                      capacity,
                    })}
                  </b>
                </span>,
              );
            }
            if (mineLines.length === 0) return null;
            return (
              <Box
                sx={{
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '4px',
                  px: 1.5,
                  py: 0.5,
                  mb: 0.5,
                  position: 'relative',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '110%',
                  }}
                >
                  <span
                    style={{
                      color: isDarkMode ? '#c4b088' : '#5a5a2a',
                      fontWeight: 500,
                    }}
                  >
                    {t('Mine Extractors:')}
                  </span>{' '}
                  {mineLines}
                </Typography>
              </Box>
            );
          })()}
          {(() => {
            const preview = month.research;
            if (preview.readyCount === 0 && !preview.hasQueue) return null;
            return (
              <Box
                sx={{
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '4px',
                  px: 1.5,
                  py: 0.5,
                  mb: 0.5,
                  position: 'relative',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '110%',
                  }}
                >
                  <span
                    style={{
                      color: isDarkMode ? '#c4b088' : '#5a5a2a',
                      fontWeight: 500,
                    }}
                  >
                    {t('Research:')}
                  </span>{' '}
                  {preview.readyCount > 0 && (
                    <span
                      style={{
                        color: isDarkMode ? '#FFD700' : '#F59E0B',
                        marginRight: '16px',
                        fontWeight: 600,
                      }}
                    >
                      <b>{t('{count} uncovered', { count: preview.readyCount })}</b>
                    </span>
                  )}
                  {preview.daysRemaining > 0 && (
                    <span
                      style={{
                        color: isDarkMode ? '#a8c8ff' : '#1d4ed8',
                        marginRight: '16px',
                        fontWeight: 600,
                      }}
                    >
                      <b>
                        {t('{days} [[{days} | 1 : day | days]] remaining', {
                          days: preview.daysRemaining,
                        })}
                      </b>
                    </span>
                  )}
                </Typography>
              </Box>
            );
          })()}
          {month.innerWorld && (
            <Box
              sx={{
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '4px',
                px: 1.5,
                py: 0.5,
                mb: 0.5,
              }}
            >
              <Typography
                sx={{
                  fontSize: '110%',
                }}
              >
                <span
                  style={{
                    color: isDarkMode ? '#c4b088' : '#5a5a2a',
                    fontWeight: 500,
                  }}
                >
                  {t('Inner World:')}
                </span>{' '}
                {(month.innerWorld.pendingEssences ?? [])
                  .filter((pe) => pe.count > 0)
                  .map((pe) => (
                    <span
                      key={pe.essenceItemName}
                      style={{
                        color: isDarkMode ? '#FFD700' : '#F59E0B',
                        marginRight: '16px',
                        fontWeight: 600,
                      }}
                    >
                      {t(pe.essenceItemName)}:{' '}
                      <b>
                        +{pe.count} {t('ready')}
                      </b>
                    </span>
                  ))}
                {(month.innerWorld.incursions ?? 0) > 0 && (
                  <span
                    style={{
                      color: isDarkMode ? '#ff6b6b' : '#b71c1c',
                      marginRight: '16px',
                      fontWeight: 700,
                    }}
                  >
                    {t('Firmament Incursions:')}{' '}
                    <b>
                      {month.innerWorld.incursions} {t('active')}
                    </b>
                  </span>
                )}
                {(month.innerWorld.firmamentReductionMonths ?? 0) > 0 && (
                  <span
                    style={{
                      color: isDarkMode ? '#a8c8ff' : '#1d4ed8',
                      marginRight: '16px',
                      fontWeight: 600,
                    }}
                  >
                    {t('Firmament Lull:')}{' '}
                    <b>
                      {month.innerWorld.firmamentReductionMonths} {t('months remaining')}
                    </b>
                    {month.innerWorld.firmamentLullAuto && (
                      <span style={{ marginLeft: '6px', fontStyle: 'italic', opacity: 0.85 }}>
                        {t('auto')}
                      </span>
                    )}
                    {(month.innerWorld.firmamentLullAutoConsumedThisMonth ?? 0) > 0 && (
                      <span style={{ marginLeft: '6px', fontStyle: 'italic', opacity: 0.7 }}>
                        ({month.innerWorld.firmamentLullAutoConsumedThisMonth}{' '}
                        {t('consumed this month')})
                      </span>
                    )}
                  </span>
                )}
              </Typography>
            </Box>
          )}
          {month.manifestation &&
            (() => {
              const manifestation = month.manifestation;
              const totals = manifestation.gains;
              const hasGains = ASPECTS.some((a) => totals[a] > 0);

              return (
                <Box
                  sx={{
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '4px',
                    px: 1.5,
                    py: 0.5,
                    mb: 0.5,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '110%',
                    }}
                  >
                    <span
                      style={{
                        color: isDarkMode ? '#c4b088' : '#5a5a2a',
                        fontWeight: 500,
                      }}
                    >
                      {manifestation.name}:
                    </span>{' '}
                    {hasGains &&
                      ASPECTS.filter((a) => totals[a] > 0).map((aspect) => (
                        <span
                          key={aspect}
                          style={{
                            color: ASPECT_COLOUR[aspect],
                            marginRight: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {t(ASPECT_LABEL[aspect])}: <b>+{totals[aspect]}</b>
                        </span>
                      ))}
                  </Typography>
                </Box>
              );
            })()}
          {renderMonth()}
          <Divider sx={{ mt: 7, mx: 10 }} />
          <Typography
            sx={{
              mt: 2,
              textAlign: 'center',
              fontSize: '150%',
            }}
          >
            {t('New Events')}
          </Typography>
          {getEvents()}
        </Box>
      </Box>
    </GameDialog>
  );
}
