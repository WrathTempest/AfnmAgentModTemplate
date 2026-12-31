import { Box, Typography, TextField, useTheme } from '@mui/material';
import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { useState, useEffect, useRef, useMemo } from 'react';
import { t } from '../../util/translation';
import {
  FurnaceRecipeType,
  getTierMultiplier,
  createFurnaceRecipe,
  getFurnaceConditionFlagKey,
  getFurnaceQualityFlagKey,
  getFurnaceRecipeDisplay,
  getFurnaceHarmonyComplexityMultiplier,
  getFurnaceScaledStat,
} from './furnaceRecipeData';
import { RecipeConditionEffect } from '../../types/crafting';
import { craftingConditions } from '../../data/crafting/conditions';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { RecipeConditionEffectTooltip } from '../../components/tooltip/RecipeConditionEffectTooltip';
import { formatNumber } from '../../util/formatNumber';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { deriveRecipeDifficulty, estimateRecipeStars } from '../../util/deriveRecipeDifficulty';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { DifficultyStars } from '../../components/game/DifficultyStars';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { AnimatedStars } from '../../components/tooltip/AnimatedStars';
import CraftingLoadoutSelector from '../../components/game/recipes/CraftingLoadoutSelector';

interface FurnacePreparationDialogProps {
  selectedRecipeType: FurnaceRecipeType;
  selectedTier: number;
  selectedCondition: RecipeConditionEffect;
  onClose: () => void;
  onChallenge: (
    recipeType: FurnaceRecipeType,
    tier: number,
    condition: RecipeConditionEffect,
  ) => void;
  onTierSelect: (tier: number) => void;
  onConditionSelect: (condition: RecipeConditionEffect) => void;
  getMaxTierForRecipeType: (recipeType: FurnaceRecipeType) => number;
  getRecipeTypeTier: (recipeTypeId: string) => number;
}

export const FurnacePreparationDialog: React.FC<FurnacePreparationDialogProps> = ({
  selectedRecipeType,
  selectedTier,
  selectedCondition,
  onClose,
  onChallenge,
  onTierSelect,
  onConditionSelect,
  getMaxTierForRecipeType,
  getRecipeTypeTier,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();

  const [isEditingTier, setIsEditingTier] = useState(false);
  const [tierInputValue, setTierInputValue] = useState(selectedTier.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingTier && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingTier]);

  useEffect(() => {
    setTierInputValue(selectedTier.toString());
  }, [selectedTier]);

  const handleTierClick = () => {
    setIsEditingTier(true);
    setTierInputValue(selectedTier.toString());
  };

  const handleTierInputChange = (value: string) => {
    if (value === '' || /^\d+$/.test(value)) {
      setTierInputValue(value);
    }
  };

  const maxTier = getMaxTierForRecipeType(selectedRecipeType);

  const handleTierInputBlur = () => {
    setIsEditingTier(false);
    const newTier = parseInt(tierInputValue, 10);
    if (!isNaN(newTier) && newTier >= 1 && newTier <= maxTier) {
      onTierSelect(newTier);
    } else {
      setTierInputValue(selectedTier.toString());
    }
  };

  const handleTierInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleTierInputBlur();
    } else if (e.key === 'Escape') {
      setIsEditingTier(false);
      setTierInputValue(selectedTier.toString());
    }
  };
  const canDecreaseTier = selectedTier > 1;
  const canIncreaseTier = selectedTier < maxTier;

  const tierMult = getTierMultiplier(selectedTier);
  const difficultyPercentage = Math.floor(tierMult * 100);

  // Get completed conditions for selected tier
  const completedConditions = useMemo(() => {
    return craftingConditions.filter((condition) => {
      const flagKey = getFurnaceConditionFlagKey(
        selectedRecipeType.id,
        selectedTier,
        condition.name,
      );
      return flags[flagKey] === 1;
    });
  }, [flags, selectedRecipeType.id, selectedTier]);

  // Get max quality achieved for selected tier
  const maxQualityForTier = useMemo(() => {
    const flagKey = getFurnaceQualityFlagKey(selectedRecipeType.id, selectedTier);
    return flags[flagKey] || 0;
  }, [flags, selectedRecipeType.id, selectedTier]);

  // Calculate recipe stats for display
  const recipeStats = useMemo(() => {
    const recipe = createFurnaceRecipe(
      selectedTier,
      player.realm,
      player.realmProgress,
      selectedRecipeType,
      selectedCondition,
    );
    const baseStats = deriveRecipeDifficulty(recipe, flags);

    // The dialog displays completion scaled by both the tier and the harmony
    // multiplier (see getFurnaceScaledStat below). Difficulty has to use the
    // same total multiplier, otherwise the stars describe the un-tiered recipe
    // while the number next to them describes the tier-scaled one, which is
    // why a tier 12 practice could show ~47k complexity next to 2 stars while
    // the same recipe in the journal rendered 4 stars (issue #9712).
    const tierMult = getTierMultiplier(selectedTier);
    const harmonyMult = getFurnaceHarmonyComplexityMultiplier(selectedRecipeType);
    const difficulty = estimateRecipeStars(
      recipe,
      getPlayerCraftingEntity(),
      flags,
      tierMult * harmonyMult,
    );

    // Apply tier and harmony multipliers to completion (stability stays
    // constant), mirroring the initiated craft via the shared helper.
    return {
      completion: getFurnaceScaledStat(baseStats.completion, selectedTier, selectedRecipeType),
      stability: baseStats.stability,
      difficulty: difficulty.base + difficulty.perfect,
    };
  }, [selectedTier, selectedRecipeType, selectedCondition, player, breakthrough, flags]);

  // Condition selector
  const currentConditionIndex = craftingConditions.findIndex(
    (c) => c.name === selectedCondition.name,
  );
  const canDecreaseCondition = currentConditionIndex > 0;
  const canIncreaseCondition = currentConditionIndex < craftingConditions.length - 1;

  const primaryTextColor = theme.palette.mode === 'dark' ? '#d4a574' : '#5d4e37';
  const secondaryTextColor = theme.palette.mode === 'dark' ? '#c49a6c' : '#8b4513';
  const accentColor = selectedRecipeType.harmonyType ? '#d4af37' : '#8B4513';

  const display = getFurnaceRecipeDisplay(selectedRecipeType);
  const Icon = display.icon;

  return (
    <GameDialog
      id="furnace-preparation"
      onClose={onClose}
      title={t('Practice {name}', { name: t(display.name) })}
      width="md"
      height="70vh"
      showBackdrop
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: 2,
          gap: 1.5,
          height: '100%',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            overflowY: 'auto',
          }}
        >
          {/* Header Section */}
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              style={{
                background: `radial-gradient(circle, ${accentColor}33 0%, rgba(0,0,0,0.6) 70%)`,
                border: `2px solid ${accentColor}`,
              }}
            >
              <Icon
                sx={{
                  fontSize: 44,
                  strokeWidth: '1px',
                }}
                style={{
                  color: display.iconColour,
                  stroke: display.iconBorderColour,
                }}
              />
            </Box>

            <Box
              sx={{
                flexGrow: 1,
                ml: 1,
              }}
            >
              <Typography
                style={{
                  color: secondaryTextColor,
                }}
                sx={{
                  fontSize: '250%',
                  fontFamily: 'fancyFont',
                }}
              >
                {t(display.name)}
              </Typography>
              <Typography
                sx={{
                  fontSize: '110%',
                  color: 'text.secondary',
                }}
              >
                {t(display.shortDescription)}
              </Typography>
            </Box>
          </Box>

          {/* Recipe Stats */}
          <OldPaper sx={{ p: 1.5, borderRadius: '8px' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
              }}
            >
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(
                        t(
                          'The amount of <name>Completion</name> and <name>Perfection</name> required to craft and perfect the recipe.',
                        ),
                      )}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                  >
                    {t('Complexity')}
                  </Typography>
                  <Typography
                    style={{
                      color: secondaryTextColor,
                    }}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '130%',
                    }}
                  >
                    {formatNumber(recipeStats.completion)}
                  </Typography>
                </Box>
              </GameTooltip>
              <Box sx={{ width: '1px', height: '30px', background: '#c4a575' }} />
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(
                        t(
                          'The stability you have available to craft the recipe. When stability reaches <num>0</num> the craft ends.',
                        ),
                      )}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                  >
                    {t('Stability')}
                  </Typography>
                  <Typography
                    style={{
                      color: secondaryTextColor,
                    }}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '130%',
                    }}
                  >
                    {formatNumber(recipeStats.stability)}
                  </Typography>
                </Box>
              </GameTooltip>
              <Box sx={{ width: '1px', height: '30px', background: '#c4a575' }} />
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(
                        t(
                          'Based on your current statistics, this recipe is rated at a difficulty of <num>{difficulty}</num>.',
                          { difficulty: recipeStats.difficulty },
                        ),
                      )}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                  >
                    {t('Difficulty')}
                  </Typography>
                  <DifficultyStars
                    difficulty={recipeStats.difficulty}
                    showNumber={true}
                    compact={true}
                    maxWidth="100px"
                  />
                </Box>
              </GameTooltip>
            </Box>
          </OldPaper>

          {/* Condition Type Selector */}
          <OldPaper sx={{ p: 1.5, borderRadius: '8px' }}>
            <Typography
              style={{
                color: primaryTextColor,
              }}
              sx={{
                mb: 1,
                fontWeight: 'bold',
                textAlign: 'center',
              }}
            >
              {t('Condition Type')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <GameIconButton
                onClick={() =>
                  canDecreaseCondition &&
                  onConditionSelect(craftingConditions[currentConditionIndex - 1])
                }
                disabled={!canDecreaseCondition}
              >
                <KeyboardArrowLeft fontSize="small" />
              </GameIconButton>

              <GameTooltip
                provider={() => <RecipeConditionEffectTooltip conditionType={selectedCondition} />}
              >
                <Box
                  sx={{
                    background:
                      'linear-gradient(180deg, rgba(60,50,40,0.95) 0%, rgba(30,25,20,0.98) 100%)',
                    border: '2px solid',
                    borderRadius: '8px',
                    px: 3,
                    py: 1,
                    minWidth: 140,
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                  style={{
                    borderColor:
                      selectedCondition.colour === 'white' ? '#8B7355' : selectedCondition.colour,
                  }}
                >
                  <Typography
                    style={{
                      color:
                        selectedCondition.colour === 'white'
                          ? secondaryTextColor
                          : selectedCondition.colour,
                      textShadow:
                        selectedCondition.colour === 'white'
                          ? '1px 1px 2px rgba(0,0,0,0.8)'
                          : `0 0 8px ${selectedCondition.colour}`,
                    }}
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '120%',
                    }}
                  >
                    {t(selectedCondition.name)}
                  </Typography>
                </Box>
              </GameTooltip>

              <GameIconButton
                onClick={() =>
                  canIncreaseCondition &&
                  onConditionSelect(craftingConditions[currentConditionIndex + 1])
                }
                disabled={!canIncreaseCondition}
              >
                <KeyboardArrowRight fontSize="small" />
              </GameIconButton>
            </Box>
          </OldPaper>

          {/* Tier Selector */}
          <OldPaper sx={{ p: 2, borderRadius: '8px' }}>
            <Typography
              style={{
                color: primaryTextColor,
              }}
              sx={{
                mb: 1,
                fontWeight: 'bold',
                textAlign: 'center',
              }}
            >
              {t('Select Difficulty Tier')}
            </Typography>
            {/* Tier Selector Row */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <GameIconButton
                onClick={() => canDecreaseTier && onTierSelect(selectedTier - 1)}
                disabled={!canDecreaseTier}
              >
                <KeyboardArrowLeft fontSize="small" />
              </GameIconButton>

              {/* Main tier circle */}
              <Box
                role="button"
                tabIndex={0}
                onClick={handleTierClick}
                sx={{
                  position: 'relative',
                  borderRadius: '50%',
                  width: '70px',
                  height: '70px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.1s',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                  '&:active': {
                    transform: 'scale(0.98)',
                  },
                }}
                style={{
                  background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}CC 100%)`,
                  border: `3px solid ${accentColor}`,
                }}
              >
                {isEditingTier ? (
                  <TextField
                    inputRef={inputRef}
                    value={tierInputValue}
                    onChange={(e) => handleTierInputChange(e.target.value)}
                    onBlur={handleTierInputBlur}
                    onKeyDown={handleTierInputKeyDown}
                    variant="standard"
                    sx={{
                      width: '50px',
                      '& .MuiInputBase-root': {
                        fontSize: '220%',
                        color: 'white',
                        fontWeight: 'bold',
                        fontFamily: 'fancyFont',
                        textAlign: 'center',
                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      },
                      '& .MuiInput-underline:before, & .MuiInput-underline:after': {
                        borderBottom: '2px solid white',
                      },
                      '& input': {
                        textAlign: 'center',
                      },
                    }}
                  />
                ) : (
                  <>
                    <Typography
                      sx={{
                        color: 'white',
                        fontSize: '220%',
                        fontWeight: 'bold',
                        fontFamily: 'fancyFont',
                        lineHeight: 1,

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {selectedTier}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '70%',
                        color: 'rgba(255, 255, 255, 0.9)',
                        lineHeight: 1,

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {t('TIER')}
                    </Typography>
                  </>
                )}
                {/* Tier completed checkmark */}
                {!isEditingTier && selectedTier <= getRecipeTypeTier(selectedRecipeType.id) && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      background: '#ffd700',
                      border: '2px outset goldenrod',
                      borderRadius: '50%',
                      width: 22,
                      height: 22,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: 'black',
                    }}
                  >
                    ✓
                  </Box>
                )}
              </Box>

              <GameIconButton
                onClick={() => canIncreaseTier && onTierSelect(selectedTier + 1)}
                disabled={!canIncreaseTier}
              >
                <KeyboardArrowRight fontSize="small" />
              </GameIconButton>
            </Box>

            {/* Quality & Conditions Row */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 3,
                mt: 1,
              }}
            >
              {/* Quality (only for sublime recipes) */}
              {selectedRecipeType.harmonyType && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                  }}
                >
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                    sx={{
                      fontSize: '85%',
                    }}
                  >
                    {t('Quality:')}
                  </Typography>
                  {maxQualityForTier > 0 ? (
                    <AnimatedStars starCount={maxQualityForTier} potentialCount={0} size="140%" />
                  ) : (
                    <Typography
                      sx={{
                        color: 'rgba(100, 100, 100, 0.6)',
                        fontSize: '85%',
                      }}
                    >
                      {t('None')}
                    </Typography>
                  )}
                </Box>
              )}

              {/* Conditions */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <Typography
                  style={{
                    color: primaryTextColor,
                  }}
                  sx={{
                    fontSize: '85%',
                  }}
                >
                  {t('Conditions:')}
                </Typography>
                <Typography
                  style={{
                    color: secondaryTextColor,
                  }}
                  sx={{
                    fontSize: '85%',
                    fontWeight: 'bold',
                  }}
                >
                  {completedConditions.length}/{craftingConditions.length}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 0.3,
                  }}
                >
                  {craftingConditions.map((condition) => {
                    const isCompleted = completedConditions.some((c) => c.name === condition.name);
                    const badgeColor = condition.colour === 'white' ? '#8B7355' : condition.colour;

                    return (
                      <GameTooltip
                        key={condition.name}
                        provider={() => (
                          <GameTooltipBox>
                            <TooltipLine>
                              <Typography
                                component="span"
                                sx={{ fontWeight: 'bold' }}
                                style={{
                                  color: badgeColor,
                                }}
                              >
                                {t(condition.name)}
                              </Typography>
                              {' - '}
                              {isCompleted ? (
                                <Typography component="span" sx={{ color: '#4caf50' }}>
                                  {t('Completed')}
                                </Typography>
                              ) : (
                                <Typography component="span" sx={{ color: '#888' }}>
                                  {t('Not completed')}
                                </Typography>
                              )}
                            </TooltipLine>
                          </GameTooltipBox>
                        )}
                      >
                        <Box
                          sx={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            cursor: 'pointer',
                            '&:hover': {
                              transform: 'scale(1.2)',
                            },
                          }}
                          style={{
                            background: isCompleted ? badgeColor : 'rgba(60, 60, 60, 0.8)',
                            border: `1.5px solid ${isCompleted ? badgeColor : 'rgba(80, 80, 80, 0.6)'}`,
                            boxShadow: isCompleted ? `0 0 4px ${badgeColor}` : 'none',
                          }}
                        />
                      </GameTooltip>
                    );
                  })}
                </Box>
              </Box>
            </Box>

            {/* Tier Multiplier Info */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 1,
              }}
            >
              <Typography
                style={{
                  color: primaryTextColor,
                }}
                sx={{
                  fontSize: '90%',
                }}
              >
                {t('Tier Multiplier: {percentage}% (+20% per tier)', {
                  percentage: difficultyPercentage,
                })}
              </Typography>
            </Box>
          </OldPaper>

          {/* Training Notice */}
          <OldPaper sx={{ p: 1, borderRadius: '8px', textAlign: 'center' }}>
            <Typography
              style={{
                color: primaryTextColor,
              }}
              sx={{
                fontSize: '90%',
              }}
            >
              {t('Training mode: No materials consumed, no rewards given')}
            </Typography>
          </OldPaper>

          <CraftingLoadoutSelector />
        </Box>

        {/* Begin Button */}
        <Box
          sx={{
            textAlign: 'center',
            mt: 0.5,
            flexShrink: 0,
          }}
        >
          <GameButton
            onClick={() => onChallenge(selectedRecipeType, selectedTier, selectedCondition)}
            keybinding="Enter"
            sx={{
              px: 4,
              py: 1,
              fontFamily: 'fancyFont',
            }}
            fancyBorder
          >
            {t('Begin Practice')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
