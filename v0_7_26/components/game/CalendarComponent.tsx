import { cssVariableStyle } from '../../util/inlineStyles';
import { Done, East, FastForward, History, West } from '@mui/icons-material';
import { Box, IconButton, Typography, useTheme } from '@mui/material';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { advanceDays } from '../../store/slices/calendarSlice';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import { usePlaySfx } from '../audio/usePlaySfx';
import { realms } from '../../types/realm';
import { CalendarEvent } from '../../types/calendar';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { getYearElementColor, getYearElement } from '../../util/getYearElement';
import { elementToName } from '../../types';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { createGrayCrosshatchPreset } from '../../util/crosshatchPatterns';
import { TooltipLine } from '../tooltip/TooltipLine';
import { GameIconButton } from '../mui/GameIconButton';
import { t } from '../../util/translation';
import { shouldBlockCalendarSkip } from './calendarSkipGuard';
import { useControllerActions } from '../controller/useControllerActions';
import { MonthEndSummaryDialog } from './MonthEndSummaryDialog';
import type { MonthEndSummary } from '../../types/reduxState';

export const CalendarComponent: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const calendar = useSelector((state: RootState) => state.calendar);
  const month = useSelector((state: RootState) => state.month);
  const player = useSelector((state: RootState) => state.player.player);
  // Block the "skip to next month" button while the player is inside an
  // active event (e.g. the blossom festival menu). Without this guard, the
  // player can chain through the festival indefinitely by skipping months
  // and re-entering the reentrant festival event (issue #8122).
  const calendarSkipBlocked = useSelector(shouldBlockCalendarSkip);

  const [year, setYear] = useState<number>(calendar.year);
  const [selectedSummary, setSelectedSummary] = useState<MonthEndSummary>();
  const theme = useTheme();
  const controllerRef = useRef<HTMLDivElement>(null);
  useControllerActions(controllerRef, {
    scrollLabel: t('Scroll'),
    leftTrigger:
      year > calendar.year
        ? {
            label: t('Previous year'),
            run: () => {
              setYear(year - 1);
              playSfx('ChangeTab');
            },
          }
        : undefined,
    rightTrigger: {
      label: t('Next year'),
      run: () => {
        setYear(year + 1);
        playSfx('ChangeTab');
      },
    },
  });

  useEffect(() => {
    // Reset year when calendar year changes
    setYear(calendar.year);
  }, [calendar.year]);

  const { getEventsForYear } = useCalendarEvents();

  const getRowBg = (month: number) => {
    const isCurrent = year === calendar.year && month === calendar.month;
    const isPast = year === calendar.year && month < calendar.month;

    if (isCurrent) {
      return `
        linear-gradient(90deg,
          rgba(212, 175, 55, 0.25) 0%,
          rgba(212, 175, 55, 0.08) 20%,
          rgba(212, 175, 55, 0.03) 50%,
          rgba(212, 175, 55, 0.08) 80%,
          rgba(212, 175, 55, 0.25) 100%
        )
      `;
    }

    if (isPast) {
      return theme.palette.mode === 'dark'
        ? 'rgba(137, 158, 174, 0.135)'
        : 'rgba(64, 89, 108, 0.11)';
    }

    return 'transparent';
  };

  const createTable = () => {
    const output: ReactNode[] = [];

    // The calendar provider already gates conditions using the complete computed flags.
    const events = getEventsForYear(year);

    for (let i = 1; i <= 12; i++) {
      const isPast = year === calendar.year && i < calendar.month;
      const summary =
        isPast &&
        month.summaries?.find(
          ({ endDate }) => endDate.year === year && endDate.month === i + 1,
        );
      output.push(
        <Box
          key={i}
          style={cssVariableStyle({
            '--afnm-calendarcomponent-0-0': getRowBg(i),
            '--afnm-calendarcomponent-0-1': createGrayCrosshatchPreset('grayCalendar'),
          })}
          sx={{
            display: 'flex',
            width: '100%',
            mt: 1,
            background: 'var(--afnm-calendarcomponent-0-0)',
            position: 'relative',

            '&::before': {
              content: '""',
              position: 'absolute',
              top: '0',
              right: '0',
              bottom: '0',
              width: '400px',
              background: 'var(--afnm-calendarcomponent-0-1)',
              mask: `
                linear-gradient(270deg,
                  black 0%,
                  black 10%,
                  rgba(0,0,0,0.8) 25%,
                  rgba(0,0,0,0.5) 50%,
                  rgba(0,0,0,0.2) 75%,
                  transparent 100%
                )
              `,
              WebkitMask: `
                linear-gradient(270deg,
                  black 0%,
                  black 10%,
                  rgba(0,0,0,0.8) 25%,
                  rgba(0,0,0,0.5) 50%,
                  rgba(0,0,0,0.2) 75%,
                  transparent 100%
                )
              `,
              pointerEvents: 'none',
              zIndex: 0,
            },
          }}
        >
          <Box
            style={cssVariableStyle({
              '--afnm-calendarcomponent-1-0': createGrayCrosshatchPreset('grayCalendarSubtle'),
            })}
            sx={{
              width: '20%',
              display: 'flex',
              px: 2,
              py: 1,
              background: 'rgba(0,0,0,0.1)',
              border: '1px solid #d4af37',
              borderRadius: '4px',
              position: 'relative',
              zIndex: 1,

              '&::before': {
                content: '""',
                position: 'absolute',
                top: '0',
                right: '0',
                bottom: '0',
                width: '120px',
                background: 'var(--afnm-calendarcomponent-1-0)',
                mask: `
                  linear-gradient(270deg,
                    black 0%,
                    black 15%,
                    rgba(0,0,0,0.6) 40%,
                    rgba(0,0,0,0.3) 70%,
                    transparent 100%
                  )
                `,
                WebkitMask: `
                  linear-gradient(270deg,
                    black 0%,
                    black 15%,
                    rgba(0,0,0,0.6) 40%,
                    rgba(0,0,0,0.3) 70%,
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
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '150%',
                alignSelf: 'center',
              }}
            >
              {t('Month {i}', { i: i })}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {summary && (
              <IconButton
                data-controller-calendar-action
                aria-label={t('View summary for month {month}', { month: i })}
                title={t('View summary for month {month}', { month: i })}
                style={{ position: 'absolute' }}
                sx={{
                  right: 1,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  p: 0.5,
                  color: 'inherit',
                }}
                onClick={() => {
                  setSelectedSummary(summary);
                  playSfx('ChangeTab');
                }}
              >
                <History sx={{ fontSize: 18 }} />
              </IconButton>
            )}
            {year === calendar.year && i === calendar.month && (
              <Typography
                sx={{
                  alignSelf: 'center',
                  opacity: 0.7,
                }}
              >
                <i>{t('Current')}</i>
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              display: 'flex',
              gap: 1,
              px: 1,
              py: 0.5,
              ml: 1,
              background: 'rgba(0,0,0,0.1)',
              border: '1px solid #d4af37',
              borderRadius: '4px',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {events
              .filter((e) => e.month === i && (!e.realm || e.realm === player.realm))
              .map((e) => (
                <Box
                  key={e.name + '_' + (e.event?.location ?? e.location!)}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',

                    background: `
                      radial-gradient(
                        ellipse at center,
                        rgba(250, 240, 220, 0.9) 0%,
                        rgba(235, 225, 200, 0.85) 30%,
                        rgba(220, 210, 180, 0.8) 50%,
                        rgba(205, 190, 160, 0.75) 100%
                      )
                    `,

                    border: '1px solid #d4af37',
                    borderRadius: '4px',

                    boxShadow: `
                      inset 0 1px 2px rgba(0, 0, 0, 0.1),
                      0 1px 3px rgba(0, 0, 0, 0.2)
                    `,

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
                    sx={{
                      fontSize: '85%',
                      lineHeight: '5px',
                      mt: 1.5,
                      whiteSpace: 'nowrap',
                      color: '#7a6a4a',
                      textShadow: '1px 1px 1px rgba(255, 255, 255, 0.8)',
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    {t(e.event?.location ?? e.location!)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      color: '#5a4a2a',
                      textShadow: '1px 1px 1px rgba(255, 255, 255, 0.8)',
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    {t(e.name)}
                  </Typography>
                  {e.month === calendar.month &&
                    year === calendar.year &&
                    month.completedEvents.includes(
                      e.name + '_' + (e.event?.location ?? e.location!),
                    ) && (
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
                            color: '#32cd32',
                            fontSize: '300%',
                            alignSelf: 'center',
                            filter:
                              'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.8)) drop-shadow(0 0 4px rgba(50, 205, 50, 0.6))',
                          }}
                        />
                      </Box>
                    )}
                </Box>
              ))}
            {Object.values(
              events
                .filter(
                  (e) =>
                    e.month === i &&
                    e.realm &&
                    realms.indexOf(e.realm) < realms.indexOf(player.realm),
                )
                .reduce(
                  (acc, e) => {
                    acc[e.name] = e;
                    return acc;
                  },
                  {} as Record<string, CalendarEvent>,
                ),
            ).map((e) => (
              <Box
                key={e.name + '_' + (e.event?.location ?? e.location!)}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',

                  background: `
                    radial-gradient(
                      ellipse at center,
                      rgba(230, 220, 200, 0.8) 0%,
                      rgba(215, 205, 185, 0.75) 30%,
                      rgba(200, 190, 170, 0.7) 50%,
                      rgba(185, 175, 155, 0.65) 100%
                    )
                  `,

                  border: '1px solid rgba(212, 175, 55, 0.5)',
                  borderRadius: '4px',

                  boxShadow: `
                    inset 0 1px 2px rgba(0, 0, 0, 0.1),
                    0 1px 3px rgba(0, 0, 0, 0.2)
                  `,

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
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    borderRadius: '3px',
                    pointerEvents: 'none',
                  },
                }}
              >
                <Typography
                  sx={{
                    fontSize: '85%',
                    lineHeight: '5px',
                    mt: 1.5,
                    whiteSpace: 'nowrap',
                    color: '#8a7a5a',
                    textShadow: '1px 1px 1px rgba(255, 255, 255, 0.6)',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {t('+Multiple locations')}
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 600,
                    color: '#6a5a3a',
                    textShadow: '1px 1px 1px rgba(255, 255, 255, 0.6)',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {t(e.name)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>,
      );
    }

    return output;
  };

  return (
    <Box
      ref={controllerRef}
      data-controller-scope="calendar"
      data-controller-focus-selector="[data-controller-calendar-action]:not(:disabled)"
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        userSelect: 'none',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          // Reserve equal outer slots so the title and arrows stay centered when the skip button is hidden.
          gridTemplateColumns:
            'minmax(0, 1fr) 42px 42px minmax(0, min(560px, calc(100vw - 248px))) 42px 42px minmax(0, 1fr)',
          columnGap: 1,
          alignItems: 'center',
          mt: 3,
          mb: 2,
        }}
      >
        <Box
          sx={{
            gridColumn: 3,
            gridRow: 1,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <GameIconButton
            aria-label={t('Previous year')}
            disabled={year === calendar.year}
            onClick={() => {
              setYear(year - 1);
              playSfx('ChangeTab');
            }}
          >
            <West />
          </GameIconButton>
        </Box>
        <Box
          sx={{
            gridColumn: 4,
            gridRow: 1,
            display: 'flex',
            justifyContent: 'center',
            minWidth: 0,
          }}
        >
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '200%',
              lineHeight: 0,
              width: '100%',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              '& .tooltip-num, & .tooltip-name': {
                color: getYearElementColor(year, 'default', theme.palette.mode),
              },
            }}
          >
            {parseTooltipLine(
              t(`Year <num>{year}</num> of <name>${elementToName[getYearElement(year)]}</name>`, {
                year: String(year),
              }),
            )}{' '}
            {t('Day {day}', { day: String(calendar.day) })}
          </Typography>
        </Box>
        <Box
          sx={{
            gridColumn: 5,
            gridRow: 1,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <GameIconButton
            aria-label={t('Next year')}
            onClick={() => {
              setYear(year + 1);
              playSfx('ChangeTab');
            }}
          >
            <East />
          </GameIconButton>
        </Box>
        {year === calendar.year && (
          <Box
            sx={{
              gridColumn: 6,
              gridRow: 1,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  {calendarSkipBlocked ? (
                    <TooltipLine>{t('Cannot skip months while an event is active')}</TooltipLine>
                  ) : (
                    <TooltipLine>{t('Wait till start of next month')}</TooltipLine>
                  )}
                </GameTooltipBox>
              )}
            >
              <GameIconButton
                data-controller-calendar-action
                data-controller-default="true"
                aria-label={t('Wait till start of next month')}
                disabled={calendarSkipBlocked}
                onClick={() => {
                  if (calendarSkipBlocked) {
                    return;
                  }
                  const daysUntilNextMonth = 30 - calendar.day + 1;
                  dispatch(advanceDays(daysUntilNextMonth > 0 ? daysUntilNextMonth : 30));
                  playSfx('ChangeTab');
                }}
              >
                <FastForward />
              </GameIconButton>
            </GameTooltip>
          </Box>
        )}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            overflowY: 'auto',
          }}
        >
          {createTable()}
          {selectedSummary && (
            <MonthEndSummaryDialog
              month={selectedSummary}
              onClose={() => setSelectedSummary(undefined)}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
};
