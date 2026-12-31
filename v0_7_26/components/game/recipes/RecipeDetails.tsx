import { Box, Typography } from '@mui/material';
import { useLayoutEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Realm, realmScaling } from '../../../types/realm';
import { createPlayerCraftingEntity } from '../../../util/createPlayerCraftingEntity';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import {
  deriveRecipeDifficulty,
  estimateRecipeStars,
  applyRecipeIngredientsHook,
} from '../../../util/deriveRecipeDifficulty';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { formatNumber } from '../../../util/formatNumber';
import { RecipeConditionEffectTooltip } from '../../tooltip/RecipeConditionEffectTooltip';
import { DifficultyStars } from '../DifficultyStars';
import { pathOfSublimeCraftingComplete } from '../../../data/quests/pathOfSublimeCrafting';
import { recipePerfectionEffect, supportsSublimeCraft } from '../../../util/recipePerfectionEffect';
import RecipeIngredients from './RecipeIngredients';
import { t } from '../../../util/translation';
import RecipeResultColumns from './RecipeResultColumns';
import RecipePinButton from './RecipePinButton';
import RecipeCraftingBuffs from './RecipeCraftingBuffs';
import { useGameFlags } from '../../hooks/useGameFlags';
import { getCraftSkillCap, isRecipeUnderCap } from '../../../util/getCraftSkillCap';
import {
  getCraftTimeReduction,
  getMaxQualityBoost,
  getMaxQualityTier,
} from '../../../util/craftingUtils';
import type { RecipeDetailsProps } from '../../../types/components';
import { ResponsiveTypography } from '../../mui/ResponsiveTypography';
import { cssVariableStyle } from '../../../util/inlineStyles';

/** Match RecipesComponent's room discount when presenting the base time. */
const getRoomAdjustedBaseDays = (realm: keyof typeof realmScaling, hasRoom: boolean): number => {
  const realmDays = Math.floor(realmScaling[realm]);
  return hasRoom ? Math.ceil(realmDays * 0.5) : realmDays;
};

const RecipeDetails: React.FC<RecipeDetailsProps> = ({
  selected,
  pinnedRecipes,
  setPinnedRecipes,
  setSelected,
  virtuosoRef,
  groupedRecipes,
  recipesForLookup,
  onJumpToOutsideFilter,
  craftingBuffs,
  roomName,
  craftingCost,
  openBulkCraft,
  getInstantCraftDisabled,
  getInstantCraftButtonContent,
  days,
  breadcrumb,
  onNavigateBreadcrumb,
  allowInstantCraft,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();
  const detailsScrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scrollContainer = detailsScrollRef.current;
    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }, [selected?.name]);

  if (!selected) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <i>{t('No recipe selected')}</i>
      </Box>
    );
  }

  // Apply onModifyRecipeIngredients hook to allow mods to modify recipe ingredients
  const modifiedSelected = applyRecipeIngredientsHook(selected, flags);
  const recipeStats = deriveRecipeDifficulty(modifiedSelected, flags);
  const craftingEntity = getPlayerCraftingEntity();
  const difficulty = estimateRecipeStars(modifiedSelected, craftingEntity, flags);
  // Pull the equipped flame's bonusMaximumQuality so the preview matches the cap.
  const maxQualityBoost = getMaxQualityBoost(
    createPlayerCraftingEntity(player, breakthrough, undefined, {
      includeEquipmentBuffsForPreview: true,
    }),
  );
  const isPinned = pinnedRecipes.includes(modifiedSelected.name);

  const recipeItem = modifiedSelected.perfectItem;
  let perfectionEffect: 'none' | 'quality' | 'stacks' =
    modifiedSelected.perfectionEffectOverride ??
    (recipeItem?.kind ? recipePerfectionEffect[recipeItem.kind] : 'none');
  if (perfectionEffect === 'stacks' && recipeItem?.stacks === 1) {
    perfectionEffect = 'none';
  }

  const canSublime =
    selected.forceSublimeCrafting === true ||
    (flags[pathOfSublimeCraftingComplete] === 1 && supportsSublimeCraft(selected));

  const baseDays = getRoomAdjustedBaseDays(
    selected.realm as keyof typeof realmScaling,
    roomName !== undefined,
  );
  const bestCompletion = Math.max(
    modifiedSelected.basicBestCompletion ?? 0,
    modifiedSelected.perfectBestCompletion ?? 0,
    modifiedSelected.sublimeBestCompletion ?? 0,
  );
  const craftTimeReduction = getCraftTimeReduction(bestCompletion, recipeStats.completion);
  const craftTimeTooltip =
    craftTimeReduction.percentage > 0
      ? t(
          'Every <num>100%</num> <name>Completion</name> cuts crafting time by <good>3%</good> (minimum <num>1</num> day). Estimate from your best: <num>{days}</num> [[{days} | 1 : day | days]] (base <num>{baseDays}</num>, <good>-{percentage}%</good>).',
          { percentage: craftTimeReduction.percentage, days, baseDays },
        )
      : t(
          'Every <num>100%</num> <name>Completion</name> cuts crafting time by <good>3%</good> (minimum <num>1</num> day). Current time: <num>{days}</num> [[{days} | 1 : day | days]]. First reduction at <num>100%</num> Completion.',
          { days },
        );
  const craftingCostValue = craftingCost === undefined ? '' : formatNumber(craftingCost);
  const craftingCostText =
    craftingCost === undefined
      ? ''
      : t('{roomName} Cost: {craftingCost} spirit stones', {
          roomName: t('Crafting', {}, 'screen'),
          craftingCost: craftingCostValue,
        });
  const craftingCostValueStart = craftingCostText.indexOf(craftingCostValue);
  const craftingCostValueEnd = craftingCostValueStart + craftingCostValue.length;
  const craftingCostDetails =
    craftingCostValueStart >= 0
      ? `<num>${craftingCostValue}</num>${craftingCostText.slice(craftingCostValueEnd)}`
      : craftingCostText;

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        mx: 1,
        minWidth: 0,
        position: 'relative',
      }}
    >
      <RecipePinButton
        isPinned={isPinned}
        selected={selected}
        pinnedRecipes={pinnedRecipes}
        setPinnedRecipes={setPinnedRecipes}
      />

      {breadcrumb.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: 0.75,
            justifyContent: 'center',
            mb: 1,
          }}
        >
          {breadcrumb.map((item, index) => (
            <Box
              key={item.name}
              sx={{
                display: 'flex',
                alignItems: 'center',
                columnGap: 0.75,
              }}
            >
              <Typography
                role="button"
                tabIndex={0}
                onClick={() => onNavigateBreadcrumb(index)}
                sx={{
                  fontSize: '85%',
                  cursor: 'pointer',
                  opacity: 0.7,
                  textDecoration: 'underline',
                  '&:hover': { opacity: 1 },
                }}
              >
                {t(item.displayName ?? item.name)}
              </Typography>
              <Typography
                sx={{
                  fontSize: '85%',
                  opacity: 0.5,
                }}
              >
                {'>'}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      <Box
        sx={{
          width: '100%',
          minWidth: 0,
        }}
      >
        <ResponsiveTypography
          sizeToContent
          fontSize="200%"
          sx={{
            textAlign: 'center',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {t(selected.displayName ?? selected.name)}
        </ResponsiveTypography>
      </Box>

      <Box
        ref={detailsScrollRef}
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
          flexBasis: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            columnGap: 1,
            rowGap: 0.5,
            mt: 0.5,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'The amount of <name>Completion</name> and <name>Perfection</name> required to craft and perfect the recipe. Based on your current statistics, this recipe is rated at a difficulty of <num>{difficulty}</num>.',
                      { difficulty: difficulty.base + difficulty.perfect },
                    ),
                  )}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                minWidth: 0,
                px: 0.5,
                py: 0.75,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontSize: '100%',
                  lineHeight: 1,
                  opacity: 0.7,
                }}
              >
                {t('Complexity')}
              </Typography>
              <Box
                sx={{
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatNumber(recipeStats.completion)}
                </Typography>
                <DifficultyStars
                  difficulty={difficulty.base + difficulty.perfect}
                  showNumber
                  compact
                  maxWidth="90px"
                />
              </Box>
            </Box>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{parseTooltipLine(craftTimeTooltip)}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                minWidth: 0,
                px: 0.5,
                py: 0.75,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontSize: '100%',
                  lineHeight: 1,
                  opacity: 0.7,
                }}
              >
                {t('Crafting Time')}
              </Typography>
              <Typography
                sx={{
                  fontSize: '120%',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {t('{days} [[{days} | 1 : day | days]]', { days })}
                {craftTimeReduction.percentage > 0 && (
                  <Typography component="span" sx={{ color: 'lime', ml: 0.5, fontSize: '85%' }}>
                    {t('(-{percentage}%)', {
                      percentage: craftTimeReduction.percentage,
                    })}
                  </Typography>
                )}
              </Typography>
            </Box>
          </GameTooltip>

          {canSublime && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(
                      t(
                        'The effect that going beyond <num>100%</num> perfection will have on the result. {effect}',
                        {
                          effect:
                            perfectionEffect === 'stacks'
                              ? t('This recipe will grant you bonus stacks of the item.')
                              : perfectionEffect === 'quality'
                                ? t(
                                    'This recipe will increase the quality of the item (Max <num>{maxQuality}</num>).',
                                    {
                                      maxQuality: getMaxQualityTier(
                                        modifiedSelected,
                                        player.realm,
                                        maxQualityBoost,
                                      ),
                                    },
                                  )
                                : t('This recipe has no additional effect.'),
                        },
                      ),
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  minWidth: 0,
                  px: 0.5,
                  py: 0.75,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '100%',
                    lineHeight: 1,
                    opacity: 0.7,
                  }}
                >
                  {t('Perfection Effect')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {perfectionEffect === 'stacks'
                    ? t('Stacks')
                    : perfectionEffect === 'quality'
                      ? t('Quality (Max {maxQuality})', {
                          maxQuality: getMaxQualityTier(
                            modifiedSelected,
                            player.realm,
                            maxQualityBoost,
                          ),
                        })
                      : t('None')}
                </Typography>
              </Box>
            </GameTooltip>
          )}

          <GameTooltip
            provider={() => (
              <RecipeConditionEffectTooltip conditionType={recipeStats.conditionType} />
            )}
          >
            <Box
              sx={{
                minWidth: 0,
                px: 0.5,
                py: 0.75,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontSize: '100%',
                  lineHeight: 1,
                  opacity: 0.7,
                }}
              >
                {t('Condition Type')}
              </Typography>
              <Typography
                style={cssVariableStyle({
                  '--recipe-condition-colour': recipeStats.conditionType.colour,
                })}
                sx={{
                  fontSize: '120%',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  background: 'var(--recipe-condition-colour)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                  WebkitTextFillColor: 'transparent',
                  textShadow: 'none',
                }}
              >
                {t(recipeStats.conditionType.displayName ?? recipeStats.conditionType.name)}
              </Typography>
            </Box>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              mt: 0.5,
              gap: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                fontWeight: 600,
              }}
            >
              {t('Ingredients')}
            </Typography>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(
                      t(
                        "Your current <name>Craft Skill</name> compared to this recipe's cap. Recipes will only award craft skill if your skill is below the cap. Your current craft skill is <num>{currentSkill}</num> and the cap for this recipe is <num>{skillCap}</num>.",
                        {
                          currentSkill: formatNumber(player.socialStats.craftskill, {
                            notation: 'standard',
                          }),
                          skillCap: formatNumber(
                            getCraftSkillCap(selected.realm as Realm, selected.realmProgress),
                            { notation: 'standard' },
                          ),
                        },
                      ),
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Typography
                style={{
                  color: isRecipeUnderCap(
                    selected.realm as Realm,
                    selected.realmProgress,
                    player.socialStats.craftskill,
                  )
                    ? '#66bb6a'
                    : '#ef5350',
                }}
                sx={{
                  fontSize: '100%',
                  whiteSpace: 'nowrap',
                  mr: 1,
                }}
              >
                {t('Craft Skill', undefined, 'socialStat')}:{' '}
                {t('{player_socialStats_craftskill} / {getCraftSkillCap_result}', {
                  player_socialStats_craftskill: formatNumber(player.socialStats.craftskill, {
                    notation: 'standard',
                  }),
                  getCraftSkillCap_result: formatNumber(
                    getCraftSkillCap(selected.realm as Realm, selected.realmProgress),
                    { notation: 'standard' },
                  ),
                })}
              </Typography>
            </GameTooltip>
          </Box>

          <RecipeIngredients
            selected={modifiedSelected}
            setSelected={setSelected}
            virtuosoRef={virtuosoRef}
            groupedRecipes={groupedRecipes}
            recipesForLookup={recipesForLookup}
            onJumpToOutsideFilter={onJumpToOutsideFilter}
            breadcrumb={breadcrumb}
          />
        </Box>
      </Box>

      <Typography
        sx={{
          fontSize: '120%',
          fontWeight: 600,
          mt: 0.25,
        }}
      >
        {t('Produces')}
      </Typography>

      <RecipeResultColumns
        selected={modifiedSelected}
        openBulkCraft={openBulkCraft}
        getInstantCraftDisabled={getInstantCraftDisabled}
        getInstantCraftButtonContent={getInstantCraftButtonContent}
        days={days}
        allowInstant={allowInstantCraft}
      />

      {(craftingBuffs || craftingCost !== undefined) && (
        <Box
          style={{
            gridTemplateColumns:
              craftingBuffs && craftingCost !== undefined
                ? 'repeat(2, minmax(0, 1fr))'
                : 'minmax(0, 1fr)',
          }}
          sx={{
            display: 'grid',
            alignItems: 'center',
            columnGap: 1,
            mt: 0.5,
          }}
        >
          {craftingCost !== undefined && (
            <Box
              sx={{
                minWidth: 0,
                px: 0.5,
                py: 0.5,
              }}
            >
              <ResponsiveTypography
                sizeToContent
                fontSize="100%"
                sx={{
                  lineHeight: 1,
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  color: 'text.primary',
                }}
              >
                {craftingCostValueStart >= 0 ? (
                  <>
                    <Box component="span" sx={{ opacity: 0.7 }}>
                      {craftingCostText.slice(0, craftingCostValueStart)}
                    </Box>
                    {parseTooltipLine(craftingCostDetails)}
                  </>
                ) : (
                  craftingCostText
                )}
              </ResponsiveTypography>
            </Box>
          )}
          {craftingBuffs && (
            <Box
              sx={{
                minWidth: 0,
                px: 0.5,
                py: 0.5,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <RecipeCraftingBuffs craftingBuffs={craftingBuffs} />
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default RecipeDetails;
