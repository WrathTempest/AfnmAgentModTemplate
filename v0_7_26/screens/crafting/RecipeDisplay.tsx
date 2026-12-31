import { Box, Typography } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import ItemComponent from '../../components/game/ItemComponent';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import type { RootState } from '../../store';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { recipePerfectionEffect } from '../../util/recipePerfectionEffect';
import { getRecipeDisplayItem } from '../../util/recipeDisplayItem';
import { harmonyConfigs } from '../../harmony';
import { getBonusAndChance, getMaxQualityBoost, getMaxQualityTier } from '../../util/craftingUtils';
import { getBaseCraftTargets } from '../../util/getBaseCraftTargets';
import { t } from '../../util/translation';

const RecipeDisplay: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const crafting = useSelector((state: RootState) => state.crafting);
  const player = useSelector((state: RootState) => state.player.player);

  const isSublimeCraft = useSelector((state: RootState) => state.crafting.recipe?.isSublimeCraft);

  if (!crafting.recipe) {
    return null;
  }

  const recipe = crafting.recipe;

  const recipeItem = recipe.perfectItem;

  // Get perfection effect type. A recipe's perfectItem (or its .kind) can be
  // missing for malformed recipes (e.g. from mod hooks with unsafe return
  // values, or older saves). Fall back to 'none' rather than crashing.
  let perfectionEffect: 'none' | 'quality' | 'stacks' =
    recipe.perfectionEffectOverride ??
    (recipeItem?.kind ? recipePerfectionEffect[recipeItem.kind] : 'none');
  if (perfectionEffect === 'stacks' && recipeItem?.stacks === 1) {
    perfectionEffect = 'none';
  }

  const harmonyType = crafting.recipeStats?.harmonyType;

  const maxQualityBoost = crafting.player ? getMaxQualityBoost(crafting.player) : 0;

  // Recorded bests are stored against the unscaled recipe targets, so grade them
  // against those rather than the harmony-scaled targets this craft is using.
  const baseTargets = crafting.recipeStats
    ? getBaseCraftTargets(crafting.recipeStats, recipe.isSublimeCraft)
    : { completion: 10, perfection: 10 };

  const averageBestBasicScore = getBonusAndChance(
    recipe.basicBestResult ?? 0,
    baseTargets.completion,
  );
  const averageBestBasicPercentage = Math.floor(
    (averageBestBasicScore.guaranteed + averageBestBasicScore.bonusChance) * 100,
  );

  const averageBestPerfectScore = getBonusAndChance(
    recipe.perfectBestResult ?? 0,
    baseTargets.perfection,
  );
  const averageBestPerfectPercentage = Math.floor(
    (averageBestPerfectScore.guaranteed + averageBestPerfectScore.bonusChance) * 100,
  );

  const averageBestSublimeScore = getBonusAndChance(
    recipe.sublimeBestResult ?? 0,
    baseTargets.perfection,
  );
  const averageBestSublimePercentage = Math.floor(
    (averageBestSublimeScore.guaranteed + averageBestSublimeScore.bonusChance) * 100,
  );

  const averageBestSublimeCompletionScore = getBonusAndChance(
    recipe.sublimeBestCompletion ?? 0,
    baseTargets.completion,
  );
  const averageBestSublimeCompletionPercentage = Math.floor(
    (averageBestSublimeCompletionScore.guaranteed + averageBestSublimeCompletionScore.bonusChance) *
      100,
  );

  return (
    <Box
      sx={{
        alignSelf: 'center',
        width: '30vw',
        maxWidth: '435px',
        pointerEvents: 'all',
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Recipe Name and Type */}
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: '200%',
                  mb: 1,
                }}
              >
                {t(recipe.displayName ?? recipe.name)}
              </Typography>

              {crafting.recipe?.isSublimeCraft && (
                <Box
                  sx={{
                    display: 'flex',
                  }}
                >
                  <Typography>
                    <b>{t('Perfection Effect:')}</b>{' '}
                    {perfectionEffect === 'stacks'
                      ? t('Stacks')
                      : perfectionEffect === 'quality'
                        ? recipe.tournamentPill
                          ? t('Quality')
                          : t('Quality (Max {max})', {
                              max: getMaxQualityTier(recipe, player.realm, maxQualityBoost),
                            })
                        : t('None')}
                  </Typography>
                </Box>
              )}

              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Typography>
                  <b>{t('Condition Type:')}</b> {t(crafting.recipeStats?.conditionType?.name ?? '')}
                </Typography>
              </Box>

              {crafting.recipe?.isSublimeCraft && harmonyType && (
                <Box
                  sx={{
                    display: 'flex',
                    mb: 2,
                  }}
                >
                  <Typography>
                    <b>{t('Harmony Type:')}</b> {t(harmonyConfigs[harmonyType].name)}
                  </Typography>
                </Box>
              )}

              {/* Base Item */}
              <TooltipLine
                sx={{
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={recipe.baseItem}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player}
                        isAux
                      />
                    )}
                  >
                    <Box>
                      <ItemComponent item={recipe.baseItem} equipped={false} />
                    </Box>
                  </GameTooltip>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '110%',
                      }}
                    >
                      {t(recipe.baseItem.displayName ?? recipe.baseItem.name)}
                    </Typography>
                    <Typography>
                      {recipe.basicBestResult
                        ? t('Best: {percentage}%', {
                            percentage: averageBestBasicPercentage,
                          })
                        : t('Best: ---')}
                    </Typography>
                  </Box>
                </Box>
              </TooltipLine>

              {/* Perfect Item */}
              <TooltipLine
                sx={{
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={recipe.perfectItem}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player}
                        isAux
                      />
                    )}
                  >
                    <Box>
                      <ItemComponent item={recipe.perfectItem} equipped={false} />
                    </Box>
                  </GameTooltip>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '110%',
                      }}
                    >
                      {t(recipe.perfectItem.displayName ?? recipe.perfectItem.name)}
                    </Typography>
                    <Typography>
                      {recipe.perfectBestResult
                        ? t('Best: {percentage}%', {
                            percentage: averageBestPerfectPercentage,
                          })
                        : t('Best: ---')}
                    </Typography>
                  </Box>
                </Box>
              </TooltipLine>

              {/* Sublime Item (if available) */}
              {recipe.sublimeItem && isSublimeCraft && (
                <TooltipLine>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <GameTooltip
                      provider={() => (
                        <ItemTooltip
                          item={recipe.sublimeItem!}
                          equipped={undefined}
                          entity={getPlayerCombatEntity()}
                          craftingEntity={getPlayerCraftingEntity()}
                          player={player}
                          isAux
                        />
                      )}
                    >
                      <Box>
                        <ItemComponent item={recipe.sublimeItem} equipped={false} />
                      </Box>
                    </GameTooltip>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: 600,
                          fontSize: '110%',
                        }}
                      >
                        {t(recipe.sublimeItem.displayName ?? recipe.sublimeItem.name)}
                      </Typography>
                      <Typography>
                        {recipe.sublimeBestResult
                          ? t('Best: {percentage}%', {
                              percentage: averageBestSublimePercentage,
                            })
                          : t('Best: ---')}
                      </Typography>
                      <Typography>
                        {recipe.sublimeBestCompletion
                          ? t('Reclaim: {percentage}%', {
                              percentage: averageBestSublimeCompletionPercentage,
                            })
                          : t('Reclaim: ---')}
                      </Typography>
                    </Box>
                  </Box>
                </TooltipLine>
              )}
            </Box>
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            sx={{
              color: 'grey',
              fontSize: '120%',
              textAlign: 'center',
              fontWeight: 600,
              mb: '-10px',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t('Crafting', {}, 'screen')}
          </Typography>
          <ResponsiveTypography
            sizeToContent
            fontSize="150%"
            noWrap
            sx={{
              color: 'white',
              textAlign: 'center',
              fontWeight: 600,
              textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
            }}
          >
            {t(recipe.displayName ?? recipe.name)}
          </ResponsiveTypography>
          {isSublimeCraft && harmonyType && (
            <Typography
              sx={{
                color: 'white',
                fontSize: '120%',
                textAlign: 'center',
                fontWeight: 600,
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t('Harmony: {harmonyType}', {
                harmonyType: t(harmonyConfigs[harmonyType].name),
              })}
            </Typography>
          )}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mt: 1,
            }}
          >
            <ItemComponent item={getRecipeDisplayItem(recipe)} equipped={false} />
          </Box>
        </Box>
      </GameTooltip>
    </Box>
  );
};

export default RecipeDisplay;
