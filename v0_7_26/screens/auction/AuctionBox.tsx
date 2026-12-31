import { Diamond } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import Prando from 'prando';
import { useLayoutEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { auctionCurrentDesire } from '../../data/tutorial/tutorialIds';
import type { RootState } from '../../store';
import { Speech } from '../../types/auction';
import { getBowOutChance } from '../../util/getBowOutChance';
import { getIconStroke } from '../../util/getIconStroke';
import { substituteTextVariables } from '../../util/substituteTextVariables';
import { t } from '../../util/translation';

import image from '../../assets/ui/auctionBooth.png';

interface AuctionBoxProps {
  image: string;
  flipX?: boolean;
  name: string;
  allegiance: string | undefined;
  inBidding: boolean;
  funds: number;
  desire: number | undefined;
  speech: Speech | undefined;
  markDesire?: boolean;

  boxIndex: number;
  setBoxPos: (index: number, pos: DOMRect) => void;
}

export const AuctionBox: React.FC<AuctionBoxProps> = (props) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const rng = new Prando(props.name + props.allegiance + props.image);
  const player = useSelector((state: RootState) => state.player.player);
  const flags = useSelector((state: RootState) => state.gameData.flags);

  const ref = useRef<HTMLElement | undefined>(undefined);
  useLayoutEffect(() => {
    if (ref.current) {
      props.setBoxPos(props.boxIndex, ref.current.getBoundingClientRect());
    }
  });

  const characterLabel = props.allegiance
    ? t('{name} of the {allegiance}', {
        name: t(props.name),
        allegiance: t(props.allegiance),
      })
    : t(props.name);

  return (
    <Box
      ref={ref}
      sx={{
        flexGrow: 1,
        position: 'relative',
        width: '175px',
        height: '175px',
        overflow: 'visible',
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>{characterLabel}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            width: '100%',
            height: '100%',
            position: 'relative',
          }}
        >
          <Box
            component="img"
            src={image}
            style={{
              filter: props.inBidding ? 'brightness(100%)' : 'brightness(25%)',
            }}
            sx={{
              width: '200%',
              height: '200%',
              top: '-50%',
              left: '-50%',
              p: '30px',
              pb: '0',
              objectFit: 'cover',
              transition: '500ms filter',
              transformOrigin: 'bottom center',
              position: 'absolute',
            }}
          />
          <Box
            component="img"
            src={props.image}
            style={{
              filter: props.inBidding ? 'brightness(100%)' : 'brightness(25%)',
              animation: `breathing ${rng.next(6, 8)}s infinite normal`,
              animationDelay: `-${rng.next(0, 7)}s`,
            }}
            sx={{
              width: '100%',
              height: '100%',
              p: '30px',
              pb: '0',
              bottom: '-20px',
              position: 'absolute',
              objectFit: 'cover',
              transition: '500ms filter',
              transformOrigin: 'bottom center',
              clipPath: 'inset(0 0 36% 0)',

              '@keyframes breathing': {
                '0%': {
                  transform: `scaleX(${props.flipX ? -1 : 1}) scale3d(1,1,1)`,
                },
                '25%, 30%': {
                  transform: `scaleX(${props.flipX ? -1 : 1}) scale3d(1.01,1.01,1)`,
                },
                '60%': {
                  transform: `scaleX(${props.flipX ? -1 : 1}) scale3d(1,1,1)`,
                },
                '100%': {
                  transform: `scaleX(${props.flipX ? -1 : 1}) scale3d(1,1,1)`,
                },
              },
            }}
          />

          <Box
            sx={{
              display: 'flex',
              position: 'absolute',
              width: '100%',
              bottom: '38px',
            }}
          >
            <Box
              sx={{
                width: '35px',
                display: 'flex',
                flexDirection: 'column',
                mb: 0.5,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {t('The remaining funds available to be spent in this auction.')}{' '}
                      {props.boxIndex > 0
                        ? t(
                            'The lower the remaining funds, the more price increases will lower their desire.',
                          )
                        : ''}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {[0, 1, 2, 3, 4, 5]
                    .filter((e) => e / 5 < props.funds)
                    .map((e) => (
                      <Diamond
                        key={e}
                        sx={{
                          width: '12px',
                          height: '12px',
                          color: 'gold',
                          alignSelf: 'center',
                          strokeWidth: '1px',
                        }}
                        style={{
                          stroke: getIconStroke(theme),
                        }}
                      />
                    ))}
                </Box>
              </GameTooltip>
            </Box>
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              {props.desire !== undefined && props.inBidding && (
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>
                        {parseTooltipLine(
                          t(
                            'The desire this character has for the current item. As it lowers, the percentage chance they will drop out after each bid increases. Currently <num>{chance}%</num>.',
                            {
                              chance: getBowOutChance(props.desire!),
                            },
                          ),
                        )}
                      </TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <TutorialWrapper elementId={auctionCurrentDesire} enabled={props.markDesire}>
                    <Box
                      sx={{
                        height: '10px',
                        m: 0.5,
                        display: 'flex',
                      }}
                    >
                      <Box
                        sx={{
                          flexGrow: 1,
                          position: 'relative',
                          height: '100%',
                        }}
                      >
                        <Box
                          sx={{
                            width: '100%',
                            height: '100%',
                            position: 'absolute',
                            background: 'darkgrey',
                          }}
                        />
                        <Box
                          style={{
                            width: Math.min(100, Math.max(0, (props.desire + 60) / 2)) + '%',
                          }}
                          sx={{
                            height: '100%',
                            position: 'absolute',
                            background: 'grey',
                            transition: 'width 1s linear',
                            borderRight: '1px solid rgba(0,0,0,0.5)',
                          }}
                        />
                        <Box
                          style={{
                            width: Math.min(100, Math.max(0, (props.desire + 60) / 2)) + '%',
                          }}
                          sx={{
                            height: '100%',
                            position: 'absolute',
                            background: 'gold',
                            transition: 'width 0.1s linear',
                            borderRight: '1px solid rgba(0,0,0,0.5)',
                          }}
                        />
                        <Box
                          sx={{
                            width: '100%',
                            height: '100%',
                            position: 'absolute',
                            border: '1px solid black',
                          }}
                        />
                      </Box>
                      <Typography
                        sx={{
                          color: 'white',
                          fontSize: '80%',
                          alignSelf: 'center',
                          ml: 0.5,
                          mr: 1,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {t('{chance}%', {
                          chance: getBowOutChance(props.desire),
                        })}
                      </Typography>
                    </Box>
                  </TutorialWrapper>
                </GameTooltip>
              )}
            </Box>
          </Box>

          {props.speech && (
            <Box
              key={String(props.speech.text) + props.speech.id}
              style={{
                opacity: props.speech.persistent ? 1 : 0,
                animation: props.speech.persistent ? undefined : '5s fade',
                animationDelay: props.boxIndex === 0 ? undefined : rng.next(0, 750) + 'ms',
              }}
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                transform: 'translate3d(0, -50%, 0)',

                '@keyframes fade': {
                  '10%, 80%': {
                    opacity: 1,
                  },
                  '0%, 100%': {
                    opacity: 0,
                  },
                },
              }}
            >
              <Box
                sx={{
                  alignSelf: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  style={{
                    background: isDarkMode ? 'rgba(0, 0, 0, 1)' : 'rgba(200,200,200,0.8)',
                  }}
                  sx={{
                    p: 0.5,
                    borderRadius: '10px',
                    border: '1px solid black',
                  }}
                >
                  <Typography>
                    {substituteTextVariables(t(props.speech.text), player, flags)}
                  </Typography>
                </Box>
                <Box
                  style={{
                    borderTop: `8px solid ${isDarkMode ? 'rgba(0, 0, 0, 1)' : 'rgba(200,200,200,0.8)'}`,
                  }}
                  sx={{
                    alignSelf: 'center',
                    width: 0,
                    height: 0,
                    borderLeft: '8px solid transparent',
                    borderRight: '8px solid transparent',
                    marginTop: '-1px',
                  }}
                />
              </Box>
            </Box>
          )}
        </Box>
      </GameTooltip>
    </Box>
  );
};
