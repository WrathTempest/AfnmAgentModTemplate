import { ArrowRightAlt } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { getIconStroke } from '../../util/getIconStroke';
import { CraftingConditionTooltip } from '../../components/tooltip/CraftingConditionTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { craftingCondition, harmonyBar } from '../../data/tutorial/tutorialIds';
import type { RootState } from '../../store';
import { RecipeConditionEffectTooltip } from '../../components/tooltip/RecipeConditionEffectTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import {
  craftingConditionToColour,
  craftingConditionToName,
  craftingConditionToIcon,
} from '../../types/crafting';
import { harmonyConfigs } from '../../harmony';
import { t } from '../../util/translation';

const ConditionComponent: React.FC = () => {
  const theme = useTheme();
  const currentCondition = useSelector(
    (state: RootState) => state.crafting.progressState?.condition,
  );
  const nextConditions = useSelector(
    (state: RootState) => state.crafting.progressState?.nextConditions,
  );
  const conditionType = useSelector(
    (state: RootState) => state.crafting.recipeStats?.conditionType,
  );
  const isSublimeCraft = useSelector((state: RootState) => state.crafting.recipe?.isSublimeCraft);
  const harmonyType = useSelector((state: RootState) => state.crafting.recipeStats?.harmonyType);
  const harmony = useSelector((state: RootState) => state.crafting.progressState?.harmony ?? 0);

  if (!currentCondition || !nextConditions || !conditionType) {
    return null;
  }

  return (
    <>
      <TutorialWrapper elementId={craftingCondition}>
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            px: 3,
            mt: 2,
            color: 'white',
          }}
        >
          <GameTooltip
            provider={() => (
              <CraftingConditionTooltip
                condition={currentCondition}
                conditionType={conditionType}
              />
            )}
          >
            <Box
              sx={{
                width: '33%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Typography
                sx={{
                  textAlign: 'center',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('Current')}
              </Typography>
              <ResponsiveTypography
                sizeToContent
                fontSize="150%"
                noWrap
                sx={{
                  textAlign: 'center',
                  fontWeight: 600,
                  color: craftingConditionToColour[currentCondition],
                  width: '100%',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t(craftingConditionToName[currentCondition], {}, 'craftingCondition')}
              </ResponsiveTypography>
            </Box>
          </GameTooltip>
          <Box
            aria-hidden="true"
            sx={{
              width: '33%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              mt: -2,
            }}
          >
            <GameTooltip
              provider={() => <RecipeConditionEffectTooltip conditionType={conditionType} />}
            >
              <Box
                sx={{
                  position: 'relative',
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontSize: '150%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t('Condition')}
                </Typography>
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: 0,
                    width: '100%',
                    transform: 'translateY(20%)',
                  }}
                >
                  <ResponsiveTypography
                    sizeToContent
                    noWrap
                    sx={{
                      textAlign: 'center',
                      fontWeight: 600,
                      color: 'transparent',
                      textShadow: 'none',
                    }}
                    style={{
                      background: conditionType.colour,
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                    }}
                  >
                    {t(conditionType.displayName ?? conditionType.name)}
                  </ResponsiveTypography>
                </Box>
              </Box>
            </GameTooltip>
            <ArrowRightAlt sx={{ alignSelf: 'center', transform: 'translateY(10%)' }} />
          </Box>
          <Box
            sx={{
              width: '33%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t('Next')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                justifyContent: 'center',
              }}
            >
              {nextConditions.map((condition) => {
                const Icon = craftingConditionToIcon[condition];
                return (
                  <GameTooltip
                    provider={() => (
                      <CraftingConditionTooltip
                        condition={condition}
                        conditionType={conditionType}
                      />
                    )}
                  >
                    <Box
                      style={{
                        background: craftingConditionToColour[condition],
                      }}
                      sx={{
                        display: 'flex',
                        alignSelf: 'center',
                        border: '3px outset gold',
                        borderRadius: '50%',
                      }}
                    >
                      <Icon
                        style={{
                          color: craftingConditionToColour[condition],
                          stroke: getIconStroke(theme),
                        }}
                      />
                    </Box>
                  </GameTooltip>
                );
              })}
            </Box>
          </Box>
        </Box>
      </TutorialWrapper>
      {isSublimeCraft && harmonyType && (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  mx: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                  }}
                >
                  {t('Harmony', {}, 'crafting')}
                </Typography>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'The harmony of the recipe. Positive harmony will lead to more positive conditions, while negative harmony will lead to more negative conditions. Your current harmony is <num>{harmony}</num>.',
                      { harmony },
                    ),
                  )}
                </TooltipLine>
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                    mt: 1,
                  }}
                >
                  {t(harmonyConfigs[harmonyType].name)}
                </Typography>
                <TooltipLine>
                  {parseTooltipLine(t(harmonyConfigs[harmonyType].description))}
                </TooltipLine>
              </Box>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={harmonyBar}>
            <Box
              sx={{
                width: '100%',
                height: '20px',
                mt: 1,
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  height: '100%',
                }}
              >
                {/* Background bar */}
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    background: 'linear-gradient(to right, #333 0%, #666 50%, #333 100%)',
                    border: '1px solid black',
                  }}
                />

                {/* Center line */}
                <Box
                  sx={{
                    position: 'absolute',
                    left: '50%',
                    top: '0',
                    width: '2px',
                    height: '100%',
                    background: 'gold',
                    transform: 'translateX(-50%)',
                    zIndex: 2,
                  }}
                />

                {/* Harmony fill - extends from center */}
                {harmony !== 0 && (
                  <Box
                    style={{
                      left: harmony < 0 ? `${50 + (harmony / 100) * 50}%` : '50%',
                      width: `${Math.abs(harmony) / 2}%`,
                      background:
                        harmony < 0
                          ? 'linear-gradient(to left, #333 0%, darkred 100%)' // Yin - black gradient
                          : 'linear-gradient(to right, #fff 0%, #fff 50%, cyan 100%)',
                      borderLeft: harmony < 0 ? '1px solid gold' : 'none',
                      borderRight: harmony >= 0 ? '1px solid gold' : 'none',
                    }}
                    sx={{
                      position: 'absolute',
                      top: '0',
                      height: '100%',
                      borderTop: '1px solid black',
                      borderBottom: '1px solid black',
                      transition: 'all 0.5s ease-in-out',
                      zIndex: 1,
                      opacity: 0.8,
                    }}
                  />
                )}

                {/* Value display */}
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 3,
                  }}
                >
                  <Typography
                    sx={{
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '80%',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t('Harmony', {}, 'crafting')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </TutorialWrapper>
        </GameTooltip>
      )}
    </>
  );
};
export const MemoConditionComponent = React.memo(ConditionComponent);
