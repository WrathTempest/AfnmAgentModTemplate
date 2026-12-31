import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ButtonShineGlow } from '../../components/mui/ButtonShineGlow';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import type { ActiveIncursion } from '../../types/breakthrough';
import { FIRMAMENT_GATES, getActiveFigment, type FirmamentGate } from '../../util/firmamentGates';

import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import crackImg from '../../assets/crack1.svg?url';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { worldExpansionBar } from '../../data/tutorial/tutorialIds';

const EMPTY_INCURSIONS: ActiveIncursion[] = [];

const GOLD = '#d4b073';
const GOLD_DIM = 'rgba(212, 176, 115, 0.4)';
const PANEL_FILL = 'rgba(8, 6, 14, 0.92)';

export const FirmamentProgressBar: React.FC = () => {
  const lifeFlourishing = useSelector((state: RootState) => state.breakthrough.lifeFlourishing);
  const progress = lifeFlourishing?.firmamentProgress ?? 0;
  const activeIncursions = lifeFlourishing?.activeIncursions ?? EMPTY_INCURSIONS;
  const pct = Math.max(0, Math.min(100, progress));

  // Compute per-gate status.
  // - passed: progress >= threshold AND precondition met (gold fill).
  // - blocking: progress is pinned at the threshold AND precondition NOT met,
  //   i.e. the bar is physically stopped here right now (shine).
  // - locked: progress has not yet reached this gate (dim, no animation).
  // showsPct: the end cap is overlapping this gate, so the gate hosts the
  // progress number instead (and the end cap hides its label).
  const figment = getActiveFigment(lifeFlourishing);
  type GateVisual = 'passed' | 'blocking' | 'locked';
  const GATE_OVERLAP_DELTA = 3;
  const gateStatuses: {
    gate: FirmamentGate;
    state: GateVisual;
    satisfied: boolean;
    showsPct: boolean;
  }[] = FIRMAMENT_GATES.map((gate) => {
    const satisfied = gate.satisfied(lifeFlourishing, figment);
    let state: GateVisual;
    if (pct >= gate.threshold) {
      state = satisfied ? 'passed' : 'blocking';
    } else {
      state = 'locked';
    }
    const showsPct = Math.abs(pct - gate.threshold) <= GATE_OVERLAP_DELTA;
    return { gate, state, satisfied, showsPct };
  });
  const endCapShowsPct = !gateStatuses.some((g) => g.showsPct);

  return (
    <TutorialWrapper elementId={worldExpansionBar}>
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 20,
          pointerEvents: 'auto',
        }}
      >
        {/* Floating title sits above the bar, like in the concept */}
        <Box
          sx={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            paddingBottom: '4px',
          }}
        >
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '150%',
              letterSpacing: '5px',
              mb: '-10px',
              color: '#f3e3b8',
              textShadow: '0 0 10px rgba(212, 176, 115, 0.55), 0 1px 2px #000',
            }}
          >
            {t('World Expansion')}
          </Typography>
        </Box>

        {/* Edge to edge dark panel. overflow visible so the end cap can pop above and below the bar. */}
        <Box
          sx={{
            position: 'relative',
            height: 34,
          }}
          style={{
            backgroundColor: PANEL_FILL,
            borderTop: `1px solid ${GOLD}`,
            borderBottom: `1px solid ${GOLD_DIM}`,
            boxShadow: `inset 0 1px 0 ${GOLD_DIM}, 0 -2px 18px rgba(0, 0, 0, 0.6)`,
          }}
        >
          {/* Track: dark inset strip the fill rides on, spans the full panel width */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: '#080408',
              boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.8)',
              overflow: 'hidden',
            }}
          >
            {/* Faint cracks tiled square across the full track width.
              The gold fill renders on top and covers cracks where filled, so they only show in the unfilled portion. */}
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                backgroundColor: '#a07a3a',
                opacity: 0.1,
                WebkitMaskSize: '500px 500px',
                maskSize: '500px 500px',
                WebkitMaskRepeat: 'repeat-x',
                maskRepeat: 'repeat-x',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
              }}
              style={{
                WebkitMaskImage: `url(${safeUrlEncode(crackImg)})`,
                maskImage: `url(${safeUrlEncode(crackImg)})`,
              }}
            />
            {/* Filled portion: layered gold gradient matching TitledBar / DelveProgressBar.
              minWidth ensures the fill always reaches at least the cap centre (24px).
              The raw pct% width lets it extend all the way to 100% even though the cap clamps inward. */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                minWidth: '24px',
                background: 'linear-gradient(90deg, #3a2200 0%, #8a5800 55%, #c8920a 100%)',
                transition:
                  'width 0.6s ease, border-top-right-radius 0.3s ease, border-bottom-right-radius 0.3s ease',
                overflow: 'hidden',
                boxShadow: '0 0 8px rgba(200, 150, 10, 0.5)',
              }}
              style={{
                width: `${pct}%`,
                borderTopRightRadius: pct >= 97 ? '0px' : '14px',
                borderBottomRightRadius: pct >= 97 ? '0px' : '14px',
              }}
            >
              {/* Vertical sheen: highlight on top, shadow at bottom */}
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to bottom, rgba(255, 230, 170, 0.35) 0%, transparent 45%, rgba(0, 0, 0, 0.35) 100%)',
                  pointerEvents: 'none',
                }}
              />
              {/* Soft horizontal shimmer band */}
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255, 235, 180, 0.22) 50%, transparent 100%)',
                  backgroundSize: '200% 100%',
                  pointerEvents: 'none',
                }}
              />
              {/* Static energy overlay */}
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  backgroundSize: '500px auto',
                  backgroundRepeat: 'repeat-x',
                  backgroundPosition: '50% 50%',
                  mixBlendMode: 'overlay',
                  opacity: 0.3,
                  pointerEvents: 'none',
                }}
                style={{
                  backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
                }}
              />
              {/* Twinkling gold sparkles */}
              {Array.from({ length: 8 }, (_, si) => (
                <Box
                  key={si}
                  sx={{
                    position: 'absolute',
                    width: '3px',
                    height: '3px',
                    background: '#ffd060',
                    borderRadius: '50%',
                    boxShadow: '0 0 5px rgba(255, 200, 80, 0.9)',
                    opacity: 0,
                    pointerEvents: 'none',
                    '@keyframes afnm-firmamentprogressbar-11-animation-0': {
                      '0%': { opacity: 0, transform: 'scale(0.5)' },
                      '50%': { opacity: 1, transform: 'scale(1.5)' },
                      '100%': { opacity: 0, transform: 'scale(0.5)' },
                    },
                  }}
                  style={{
                    left: `${6 + si * 12}%`,
                    top: `${15 + (si % 3) * 25}%`,
                    animation: `afnm-firmamentprogressbar-11-animation-0 ${2.5 + si * 0.35}s infinite ease-in-out`,
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* Gate pips: circles sitting on the bar at 30/60/90. Satisfied gates
            fill golden, the current blocking gate gets a shine, later
            unmet gates render dim. Each pip carries its own tooltip. */}
          {gateStatuses.map(({ gate, state, satisfied, showsPct }) => {
            const isPassed = state === 'passed';
            const isBlocking = state === 'blocking';
            return (
              <GameTooltip
                key={gate.id}
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '150%',
                        fontFamily: 'fancyFont',
                        color: '#f3e3b8',
                      }}
                    >
                      {t(gate.title)}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t(gate.reason)}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '90%',
                        opacity: 0.7,
                        mt: 0.5,
                      }}
                    >
                      {isPassed
                        ? t('Bottleneck passed.')
                        : isBlocking
                          ? t(
                              'Your expansion has reached a bottleneck. Meet the condition to continue.',
                            )
                          : satisfied
                            ? t('Condition already met. Keep expanding to reach this bottleneck.')
                            : t('Condition not yet met.')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    zIndex: 5,
                    pointerEvents: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  style={{
                    left: `${gate.threshold}%`,
                    border: `2px solid ${isPassed ? GOLD : 'rgba(80, 60, 30, 0.85)'}`,
                    background: isPassed
                      ? 'radial-gradient(circle, #ffe18a 0%, #c8920a 60%, #5a3a00 100%)'
                      : 'radial-gradient(circle, rgba(20, 15, 10, 1) 0%, rgba(5, 3, 1, 1) 100%)',
                    boxShadow: isPassed
                      ? '0 0 12px rgba(255, 215, 100, 0.85), inset 0 0 8px rgba(255, 235, 170, 0.7)'
                      : '0 0 6px rgba(0, 0, 0, 0.7), inset 0 0 6px rgba(0, 0, 0, 0.55)',
                  }}
                >
                  {isBlocking && <ButtonShineGlow shape="circle" padding={14} />}
                  {showsPct && (
                    <Typography
                      sx={{
                        fontFamily: 'normalFont',
                        fontSize: '95%',
                        fontWeight: 700,
                        color: '#fff5d0',
                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        lineHeight: 1,
                        pointerEvents: 'none',
                      }}
                    >
                      {Math.floor(pct)}%
                    </Typography>
                  )}
                </Box>
              </GameTooltip>
            );
          })}

          {/* End cap: circular gold knob at the right edge of the fill, holding the percentage.
            Clamped to the panel width so it stays on screen at 0% and 100%. */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              transition: 'left 0.6s ease',
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #ffd060 0%, #a06800 70%, #3a2200 100%)',
              boxShadow: '0 0 12px rgba(200, 150, 10, 0.7), inset 0 0 8px rgba(255, 220, 140, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 4,
              pointerEvents: 'none',
            }}
            style={{
              border: `2px solid ${GOLD}`,
              left: `clamp(24px, ${pct}%, calc(100% - 24px))`,
            }}
          >
            {endCapShowsPct && (
              <Typography
                sx={{
                  fontFamily: 'normalFont',
                  fontSize: '95%',
                  fontWeight: 700,
                  color: '#fff5d0',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  lineHeight: 1,
                }}
              >
                {Math.floor(pct)}%
              </Typography>
            )}
          </Box>

          {/* Incursion pips sit on the right end of the bar, inside the panel */}
          {activeIncursions.length > 0 && (
            <Box
              sx={{
                position: 'absolute',
                right: 56,
                top: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                pointerEvents: 'auto',
              }}
            >
              {activeIncursions.map((incursion) => (
                <GameTooltip
                  key={incursion.id}
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '150%',
                          fontFamily: 'fancyFont',
                          color: 'error.light',
                        }}
                      >
                        {t('Firmament Incursion', {}, 'lifeScreen')}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {t(
                          'The firmament has breached into your budding soul world. Push it back.',
                        )}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '90%',
                          opacity: 0.8,
                          mt: 1,
                        }}
                      >
                        {parseTooltipLine(
                          t(
                            'Whilst active, lose <num>2</num> from all physical statistics for each active incursion.',
                          ),
                        )}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background:
                        'radial-gradient(circle at 35% 35%, #ff8a7a 0%, #d23030 55%, #5a0a0a 100%)',
                      boxShadow: '0 0 8px rgba(255, 60, 60, 0.9), 0 0 16px rgba(220, 30, 30, 0.45)',
                      animation: 'firmamentPipPulse 1.2s ease-in-out infinite',
                      '@keyframes firmamentPipPulse': {
                        '0%, 100%': { transform: 'scale(1)', opacity: 1 },
                        '50%': { transform: 'scale(1.18)', opacity: 0.85 },
                      },
                    }}
                  />
                </GameTooltip>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </TutorialWrapper>
  );
};
