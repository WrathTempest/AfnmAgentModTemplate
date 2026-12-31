import { addMetric } from '../../util/playerMetrics';
import { Box, IconButton, Typography } from '@mui/material';
import React, { useRef, useState } from 'react';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { AnimatedStars } from '../../components/tooltip/AnimatedStars';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { closeCraftResult } from '../../data/tutorial/tutorialIds';
import { finishCrafting } from '../../store/slices/crafting/craftingSlice';
import { completeCrafting } from '../../store/slices/event/eventSlice';
import {
  addItem,
  markRecipeSublimeCompleted,
  markRecipePerfectCompleted,
  markRecipeBasicCompleted,
  markRecipeSublimeMade,
  markRecipePerfectMade,
  markRecipeMade,
  markRecipeBestResult,
} from '../../store/slices/inventorySlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { inscribeResearchGlyph } from '../../store/slices/researchSlice';
import { navigate } from '../../store/slices/screenSlice';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { recordAddQi, recordCraftingChanceData } from '../../store/slices/monthSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { Realm } from '../../types';
import { ActionTracking } from '../../types/craftingState';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { getCraftingBonusRestoredDroplets } from '../../util/getBonusRestoredDroplets';
import { getRealmQi, attemptAddQi } from '../../util/getMaxQi';
import { getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { AppDispatch, RootState } from '../../store';
import { BarChart, List } from '@mui/icons-material';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { CraftCompleteStatsDialog } from './CraftCompleteStatsDialog';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { getFullItem } from '../../util/getFullItem';
import { GameDialog } from '../../components/game/GameDialog';
import { createCrosshatchPseudoElement, CROSSHATCH_PRESETS } from '../../util/crosshatchPatterns';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getCraftSkillCap } from '../../util/getCraftSkillCap';
import { t } from '../../util/translation';
import { getFurnaceConditionFlagKey, getFurnaceQualityFlagKey } from '../furnace/furnaceRecipeData';
import { getCraftQiMultiplier } from '../../util/craftQiMultipliers';
import {
  getCraftDaysForCompletion,
  getCraftTimeReduction,
  rescaleValueToTarget,
} from '../../util/craftingUtils';
import { getBaseCraftTargets } from '../../util/getBaseCraftTargets';
import { advanceDays } from '../../store/slices/calendarSlice';
import { TournamentCraftResultDialog } from '../tournament/TournamentCraftResultDialog';

/** Build per-action chance data from actionTracking for analytics and month-level aggregation */
const buildChanceData = (
  actionTracking: Record<string, ActionTracking>,
): Record<string, { total: number; success: number; fail: number }> => {
  const chanceData: Record<string, { total: number; success: number; fail: number }> = {};
  for (const [name, tracking] of Object.entries(actionTracking)) {
    if (tracking.chanceTrials > 0) {
      chanceData[name] = {
        total: tracking.chanceTrials,
        success: tracking.chanceSuccesses,
        fail: tracking.chanceTrials - tracking.chanceSuccesses,
      };
    }
  }
  return chanceData;
};

interface CraftCompleteDialogProps {
  onShowCraftingLog?: () => void;
}

export const CraftCompleteDialog: React.FC<CraftCompleteDialogProps> = ({ onShowCraftingLog }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  const [showStats, setShowStats] = useState<boolean>(false);

  const crafting = useSelector((state: RootState) => state.crafting);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const gameEvent = useSelector((state: RootState) => state.gameEvent);
  const craftChallenge = useSelector((state: RootState) => state.tournament.craftChallenge);
  const isEvent = crafting.eventStateSnapshot !== undefined || gameEvent.gameEvent !== undefined;
  const isTrainingMode = crafting.trainingMode !== undefined;
  const { flags } = useGameFlags();

  const craftingExitedRef = useRef(false);

  if (!crafting.craftResult) {
    return null;
  }

  // A tournament contest piece is scored against the mark on the board and handed straight
  // back to the bracket. Nothing about it is banked, so none of the bookkeeping below
  // applies. This has to be checked before the event branch: the tournament's own event is
  // still live underneath the bracket, and completeCrafting would go looking for a crafting
  // step it will never find.
  if (crafting.recipe?.tournamentPill && craftChallenge) {
    return <TournamentCraftResultDialog onShowCraftingLog={onShowCraftingLog} />;
  }

  const craftSuccess = crafting.craftResult.state !== 'failed';
  const craftState = crafting.craftResult.state;
  const craftQualityTiers = crafting.craftResult.qualityTiers ?? 0;
  const reclaimedItems = crafting.craftResult.refund ?? [];
  const replicatedPills = crafting.craftResult.replicatedPills ?? [];
  const returnReplicatedPills = () => {
    crafting.craftResult?.replicatedPills?.forEach((item) => {
      dispatch(
        addItem({
          name: item.name,
          stacks: item.stacks ?? 1,
        }),
      );
    });
  };
  const craftedItem = crafting.craftResult.item
    ? getFullItem(crafting.craftResult.item)
    : undefined;

  const mult = getCraftQiMultiplier(craftState);
  const rawQiReward = Math.floor(
    getRealmQi(crafting.recipe!.realm as Realm, 'Early') *
      mult *
      getQiAbsorptionMultiplier(player, breakthrough),
  );
  let qiReward = craftSuccess ? rawQiReward : Math.floor(rawQiReward / 2);
  if (isEvent || isTrainingMode) {
    qiReward = 0;
  }

  const newPlayer = { ...player };
  const addQiResult = attemptAddQi(qiReward, newPlayer);

  const craftTimeResult = (() => {
    if (
      crafting.baseDays === undefined ||
      !crafting.recipe ||
      !crafting.recipeStats ||
      !crafting.progressState
    ) {
      return undefined;
    }

    const baseTargets = getBaseCraftTargets(crafting.recipeStats, crafting.recipe.isSublimeCraft);
    const recordedCompletion = rescaleValueToTarget(
      crafting.progressState.completion,
      crafting.recipeStats.completion,
      baseTargets.completion,
    );

    return {
      days: getCraftDaysForCompletion(
        crafting.baseDays,
        recordedCompletion,
        baseTargets.completion,
      ),
      ...getCraftTimeReduction(recordedCompletion, baseTargets.completion),
    };
  })();

  // Persist the Qi Droplets spent during this craft and regenerate a portion,
  // mirroring combat (VictoryDialog). The crafting entity holds the post-craft
  // droplet count; the difference from the player's stored total is what was
  // spent. Half of that (plus equipment/breakthrough bonus regen) is restored,
  // capped so droplets never exceed the pre-craft total. Training mode refunds
  // everything, though its paths return before updatePlayer so nothing persists.
  const craftingDroplets = crafting.player?.stats.qiDroplets ?? player.qiDroplets ?? 0;
  const dropletsSpent = (player.qiDroplets ?? 0) - craftingDroplets;
  let dropletsRestored = 0;
  if (dropletsSpent > 0) {
    dropletsRestored = isTrainingMode
      ? dropletsSpent
      : Math.min(
          Math.ceil(dropletsSpent / 2) + getCraftingBonusRestoredDroplets(player, breakthrough),
          dropletsSpent,
        );
  }
  if (dropletsSpent > 0 || player.qiDroplets !== undefined) {
    newPlayer.qiDroplets = Math.max(0, craftingDroplets + dropletsRestored);
  }
  const dropletsSummary =
    dropletsSpent > 0
      ? parseTooltipLine(
          t('Qi Droplets: <num>{spent}</num> spent, <num>{restored}</num> restored', {
            spent: dropletsSpent,
            restored: dropletsRestored,
          }),
        )
      : undefined;

  if (craftSuccess) {
    let skillProgress = 0;

    // Vault of Infinite Reflections glyph recipes never bank Craft Skill: the
    // inscription itself is the only reward, and showing "+3 Craft Skill" on
    // the result screen used to let the player farm skill by perfecting one
    // glyph after another (issue #9120). Skill stays at 0 here so the dialog
    // matches what the early-return onClick path already does for these
    // recipes.
    const isResearchGlyphCraft = crafting.recipe?.researchGlyphHarmony !== undefined;

    // Calculate potential skill gain (skip in training mode and vault glyphs)
    if (!isTrainingMode && !isResearchGlyphCraft) {
      if (craftState === 'sublime') {
        if (!crafting.recipe?.sublimeCraftComplete) {
          skillProgress += crafting.recipe?.sublimeCraftSkillOverride ?? 4;
        }
        if (!crafting.recipe?.perfectCraftComplete) {
          skillProgress += crafting.recipe?.perfectCraftSkillOverride ?? 2;
        }
        if (!crafting.recipe?.craftComplete) {
          skillProgress += crafting.recipe?.basicCraftSkillOverride ?? 1;
        }
      } else if (craftState === 'perfect') {
        if (!crafting.recipe?.perfectCraftComplete) {
          skillProgress += crafting.recipe?.perfectCraftSkillOverride ?? 2;
        }
        if (!crafting.recipe?.craftComplete) {
          skillProgress += crafting.recipe?.basicCraftSkillOverride ?? 1;
        }
      } else {
        if (!crafting.recipe?.craftComplete) {
          skillProgress += crafting.recipe?.basicCraftSkillOverride ?? 1;
        }
      }

      // Cap skill gain so we don't exceed the recipe's cap (or go negative if already over)
      const recipeCap = getCraftSkillCap(
        crafting.recipe!.realm as Realm,
        crafting.recipe!.realmProgress,
      );
      const remainingRoom = recipeCap - player.socialStats.craftskill;
      skillProgress = Math.max(0, Math.min(skillProgress, remainingRoom));
    }

    return (
      <GameDialog
        id="craft-success"
        width="sm"
        height="70vh"
        title={t('Craft Success')}
        showBackdrop
      >
        <Box
          aria-live="assertive"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            pointerEvents: 'all',
            minHeight: 0,
          }}
        >
          {craftState !== 'basic' && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: '50%',

                background:
                  'radial-gradient(circle, rgba(39, 36, 36, 0.8) 0%, rgba(0, 0, 0, 0.8) 70%)',

                borderBottomLeftRadius: '10px',
                borderBottomRightRadius: '10px',
                border: '2px solid #d4af37',
                padding: '10px',
                px: 2,
                py: 1,
                transform: 'translateX(-50%)',

                '&::before': createCrosshatchPseudoElement({
                  ...CROSSHATCH_PRESETS.button,
                  mask: 'rectangle',
                  borderRadius: '4px',
                  inset: '0',
                }),

                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: '2px',
                  left: '2px',
                  right: '2px',
                  bottom: '2px',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  borderTop: 'none',
                  borderBottomLeftRadius: '10px',
                  borderBottomRightRadius: '10px',
                  pointerEvents: 'none',
                },
              }}
            >
              {craftState === 'perfect' && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '150%',
                    fontWeight: 700,

                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.6) 50%, transparent 100%), linear-gradient(45deg, #FFD700, #FFA500, #FFD700, #FFFF99)',

                    backgroundSize: '200% 100%, 100% 100%',
                    backgroundPosition: '-200% 0, 0 0',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',

                    filter:
                      'drop-shadow(0 0 8px rgba(255, 215, 0, 0.7)) drop-shadow(0 0 20px rgba(255, 215, 0, 0.4))',

                    animation: 'goldShine 3s infinite',

                    '@keyframes goldShine': {
                      '0%': {
                        backgroundPosition: '-200% 0, 0 0',
                      },
                      '100%': {
                        backgroundPosition: '200% 0, 0 0',
                      },
                    },
                  }}
                >
                  {t('Perfect Craft!')}
                </Typography>
              )}
              {craftState === 'sublime' && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '180%',
                    fontWeight: 700,

                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255, 248, 176, 0.9) 50%, transparent 100%), linear-gradient(45deg, #fff8b0, #f5f3a8, #fff8b0, #FFFF99)',

                    backgroundSize: '200% 100%, 100% 100%',
                    backgroundPosition: '-200% 0, 0 0',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',

                    filter:
                      'drop-shadow(0 0 10px rgba(255, 248, 176, 0.8)) drop-shadow(0 0 25px rgba(255, 248, 176, 0.5)) drop-shadow(0 0 40px rgba(255, 248, 176, 0.3))',

                    animation: 'whiteShine 2.5s infinite,  sublimeFloat 3s ease-in-out infinite',

                    '@keyframes whiteShine': {
                      '0%': {
                        backgroundPosition: '-200% 0, 0 0',
                      },
                      '100%': {
                        backgroundPosition: '200% 0, 0 0',
                      },
                    },

                    '@keyframes sublimeFloat': {
                      '0%, 100%': {
                        filter:
                          'drop-shadow(0 0 10px rgba(255, 248, 176, 0.8)) drop-shadow(0 0 25px rgba(255, 248, 176, 0.5)) drop-shadow(0 0 40px rgba(255, 248, 176, 0.3))',
                      },
                      '50%': {
                        filter:
                          'drop-shadow(0 0 15px rgba(255, 248, 176, 0.9)) drop-shadow(0 0 35px rgba(255, 248, 176, 0.6)) drop-shadow(0 0 50px rgba(255, 248, 176, 0.4))',
                      },
                    },
                  }}
                >
                  {t('Sublime Craft!')}
                </Typography>
              )}
            </Box>
          )}
          <Box
            sx={{
              flexGrow: 1,
              minHeight: 0,
              display: 'flex',
              justifyContent: 'center',
              overflowY: 'auto',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                my: 'auto',
                py: 1,
              }}
            >
              {craftedItem && (
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={craftedItem}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={crafting.player!}
                      player={player}
                    />
                  )}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      mb: 3,
                      mt: 8,
                    }}
                  >
                    <ItemComponent item={craftedItem} equipped={false} />
                    {isEvent && crafting.recipe?.customThreshold && craftQualityTiers > 0 && (
                      <Box
                        aria-label={t('{count}-star craft', {
                          count: craftQualityTiers,
                        })}
                        sx={{
                          mt: 1,
                        }}
                      >
                        <AnimatedStars
                          starCount={craftQualityTiers}
                          potentialCount={0}
                          size="140%"
                        />
                      </Box>
                    )}
                  </Box>
                </GameTooltip>
              )}
              {skillProgress > 0 && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    t('Craft Skill: <num>+{value}</num>', { value: skillProgress }),
                  )}
                </Typography>
              )}
              {qiReward > 0 && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    addQiResult.lost > 0
                      ? t('Qi: <num>+{added}</num> (<num>{lost}</num> overflowed)', {
                          added: addQiResult.added,
                          lost: addQiResult.lost,
                        })
                      : t('Qi: <num>+{added}</num>', { added: addQiResult.added }),
                  )}
                </Typography>
              )}
              {dropletsSummary && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {dropletsSummary}
                </Typography>
              )}
              {craftTimeResult && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    craftTimeResult.percentage > 0
                      ? t(
                          'Time: <num>{days}</num> [[{days} | 1 : day | days]] (<good>-{percentage}%</good>)',
                          craftTimeResult,
                        )
                      : t('Time: <num>{days}</num> [[{days} | 1 : day | days]]', {
                          days: craftTimeResult.days,
                        }),
                  )}
                </Typography>
              )}
              {!isTrainingMode && !isEvent && reclaimedItems.length > 0 && (
                  <>
                    <Box
                      sx={{
                        textAlign: 'center',
                        fontSize: '120%',
                        mt: 1,
                      }}
                    >
                      {t('Reclaimed materials')}
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      {reclaimedItems.map((item) => (
                        <GameTooltip
                          provider={() => (
                            <ItemTooltip
                              item={getFullItem(item)}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              craftingEntity={crafting.player!}
                              player={player}
                            />
                          )}
                        >
                          <Box>
                            <ItemComponent item={getFullItem(item)} equipped={false} />
                          </Box>
                        </GameTooltip>
                      ))}
                    </Box>
                  </>
                )}
              {!isTrainingMode && replicatedPills.length > 0 && (
                <>
                  <Box sx={{ textAlign: 'center', fontSize: '120%', mt: 1 }}>
                    {t('Pill Replication', {}, 'craftingStat')}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
                    {replicatedPills.map((item) => (
                      <GameTooltip
                        key={item.name}
                        provider={() => (
                          <ItemTooltip
                            item={getFullItem(item)}
                            equipped={undefined}
                            entity={getPlayerCombatEntity()}
                            craftingEntity={crafting.player!}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent item={getFullItem(item)} equipped={false} />
                        </Box>
                      </GameTooltip>
                    ))}
                  </Box>
                </>
              )}
              <TutorialWrapper elementId={closeCraftResult}>
                <GameButton
                  keybinding={showStats ? undefined : 'Enter'}
                  onClick={() => {
                    if (craftingExitedRef.current) {
                      return;
                    }
                    craftingExitedRef.current = true;

                    // Research vault glyph. A sublime result inscribes the node
                    // glyph; the glyph item exists only to be shown here, so it
                    // never enters the inventory either way.
                    const glyphHarmony = crafting.recipe?.researchGlyphHarmony;
                    if (glyphHarmony) {
                      if (craftState === 'sublime') {
                        dispatch(inscribeResearchGlyph(glyphHarmony));
                      }
                      dispatch(finishCrafting());
                      dispatch(navigate('research'));
                      playSfx('TakeItem');
                      return;
                    }

                    // Handle training mode completion
                    if (isTrainingMode && crafting.trainingMode) {
                      const { recipeTypeId, tier, conditionName, flagKey } = crafting.trainingMode;
                      const isSublimeRecipe = crafting.recipe?.isSublimeCraft;
                      const requiredState = isSublimeRecipe ? 'sublime' : 'perfect';
                      const achievedRequiredState = craftState === requiredState;

                      // Get quality tier from the craft result item (already calculated in CraftingScreen)
                      const achievedQualityTier =
                        crafting.craftResult?.item?.harmonyAugment?.quality ?? 0;

                      // Track max quality achieved for this tier (only if we achieved the required craft state)
                      if (achievedRequiredState) {
                        const qualityFlagKey = getFurnaceQualityFlagKey(recipeTypeId, tier);
                        const currentQuality = flags[qualityFlagKey] || 0;
                        if (achievedQualityTier > currentQuality) {
                          dispatch(setFlag({ flag: qualityFlagKey, value: achievedQualityTier }));
                        }

                        // Track condition completion for this tier
                        if (conditionName) {
                          const conditionFlagKey = getFurnaceConditionFlagKey(
                            recipeTypeId,
                            tier,
                            conditionName,
                          );
                          dispatch(setFlag({ flag: conditionFlagKey, value: 1 }));
                        }

                        // Mark tier as complete if achieved required state
                        // For sublime recipes: must reach 'sublime'
                        // For standard recipes: must reach 'perfect'
                        const currentTier = flags[flagKey] || 0;
                        if (tier > currentTier) {
                          dispatch(setFlag({ flag: flagKey, value: tier }));
                        }
                      }

                      dispatch(finishCrafting());
                      dispatch(navigate('tenThousandFlames'));
                      playSfx('TakeItem');
                      return;
                    }

                    newPlayer.socialStats = { ...newPlayer.socialStats };
                    newPlayer.socialStats.craftskill += skillProgress;
                    dispatch(updatePlayer(newPlayer));
                    dispatch(recordAddQi(addQiResult.added));
                    addMetric('qiOverflowed', addQiResult.lost);

                    if (!isEvent && craftedItem) {
                      dispatch(addItem(craftedItem));
                    }

                    if (!isEvent) {
                      crafting.craftResult?.refund?.forEach((item) => {
                        dispatch(
                          addItem({
                            name: item.name,
                            stacks: item.stacks ?? 1,
                          }),
                        );
                      });
                    }
                    returnReplicatedPills();

                    if (!crafting.recipe!.skipUpdateCraftedState) {
                      // The craft graded against the harmony-scaled targets, the recipe
                      // screens grade recorded bests against the unscaled ones. Convert
                      // the raw progress so the recorded percentage matches the one the
                      // player just saw.
                      const baseTargets = getBaseCraftTargets(
                        crafting.recipeStats!,
                        crafting.recipe!.isSublimeCraft,
                      );
                      const recordedPerfection = rescaleValueToTarget(
                        crafting.progressState!.perfection,
                        crafting.recipeStats!.perfection,
                        baseTargets.perfection,
                      );
                      const recordedCompletion = rescaleValueToTarget(
                        crafting.progressState!.completion,
                        crafting.recipeStats!.completion,
                        baseTargets.completion,
                      );
                      const recordedProduction = crafting.player?.stats.production ?? 0;

                      if (craftState === 'sublime') {
                        dispatch(markRecipeSublimeCompleted(crafting.recipe!.name));
                        dispatch(markRecipePerfectCompleted(crafting.recipe!.name));
                        dispatch(markRecipeBasicCompleted(crafting.recipe!.name));
                        dispatch(markRecipeSublimeMade(crafting.recipe!.name));
                        dispatch(markRecipePerfectMade(crafting.recipe!.name));
                        dispatch(markRecipeMade(crafting.recipe!.name));
                        dispatch(
                          markRecipeBestResult({
                            recipe: crafting.recipe!.name,
                            state: 'sublime',
                            result: recordedPerfection,
                            completion: recordedCompletion,
                            production: recordedProduction,
                          }),
                        );
                        dispatch(
                          markRecipeBestResult({
                            recipe: crafting.recipe!.name,
                            state: 'perfect',
                            result: recordedPerfection,
                            completion: recordedCompletion,
                            production: recordedProduction,
                          }),
                        );
                        dispatch(
                          markRecipeBestResult({
                            recipe: crafting.recipe!.name,
                            state: 'basic',
                            result: recordedPerfection,
                            completion: recordedCompletion,
                            production: recordedProduction,
                          }),
                        );
                      } else if (craftState === 'perfect') {
                        dispatch(markRecipePerfectCompleted(crafting.recipe!.name));
                        dispatch(markRecipeBasicCompleted(crafting.recipe!.name));
                        dispatch(markRecipePerfectMade(crafting.recipe!.name));
                        dispatch(markRecipeMade(crafting.recipe!.name));
                        dispatch(
                          markRecipeBestResult({
                            recipe: crafting.recipe!.name,
                            state: 'perfect',
                            result: recordedPerfection,
                            completion: recordedCompletion,
                            production: recordedProduction,
                          }),
                        );
                        dispatch(
                          markRecipeBestResult({
                            recipe: crafting.recipe!.name,
                            state: 'basic',
                            result: recordedPerfection,
                            completion: recordedCompletion,
                            production: recordedProduction,
                          }),
                        );
                      } else {
                        dispatch(markRecipeBasicCompleted(crafting.recipe!.name));
                        dispatch(
                          markRecipeBestResult({
                            recipe: crafting.recipe!.name,
                            state: 'basic',
                            result: recordedPerfection,
                            completion: recordedCompletion,
                            production: recordedProduction,
                          }),
                        );
                      }
                      dispatch(markRecipeMade(crafting.recipe!.name));
                    }

                    if (isEvent) {
                      dispatch(completeCrafting(craftState));
                    }

                    // Issue #8867: day advance is priced against this craft's
                    // achievement, not the player's previous best. RecipesComponent
                    // captures `baseDays` at Begin Craft; we re-price it against
                    // `progressState.completion` here so the speedup the player
                    // pays matches what they actually achieved. Training-mode
                    // crafts pass `baseDays` undefined and skip this dispatch.
                    if (craftTimeResult) {
                      dispatch(advanceDays(craftTimeResult.days));
                      addMetric(crafting.inCraftingRoom ? 'craftingDaysInRoom' : 'craftingDaysOutsideRoom', craftTimeResult.days);
                    }

                    dispatch(finishCrafting());

                    // Record per-action chance tracking for analytics
                    if (crafting.progressState?.actionTracking) {
                      const chanceData = buildChanceData(crafting.progressState.actionTracking);
                      if (Object.keys(chanceData).length > 0) {
                        dispatch(recordCraftingChanceData(chanceData));
                        analytics.addDesignEvent(['craftingChance', craftState], chanceData);
                      }
                    }

                    analytics.addDesignEvent(['crafting', craftState], {
                      recipe: crafting.recipe?.name,
                      step: crafting.progressState?.step,
                    });

                    playSfx('TakeItem');
                  }}
                  sx={{ mt: 2, alignSelf: 'center', px: 5 }}
                >
                  {t('Return')}
                </GameButton>
              </TutorialWrapper>

              <Box
                sx={{
                  position: 'absolute',
                  top: '10px',
                  right: 20,
                  display: 'flex',
                }}
              >
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>{t('Show Crafting Stats')}</TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onMouseEnter={() => {
                      playSfx('Hover');
                    }}
                    onClick={() => {
                      setShowStats(true);
                      playSfx('ChangeTab');
                    }}
                  >
                    <BarChart />
                  </IconButton>
                </GameTooltip>
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>{t('Show Crafting Log')}</TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onMouseEnter={() => {
                      playSfx('Hover');
                    }}
                    onClick={() => {
                      if (onShowCraftingLog) {
                        onShowCraftingLog();
                        playSfx('ChangeTab');
                      }
                    }}
                  >
                    <List />
                  </IconButton>
                </GameTooltip>
              </Box>
            </Box>
          </Box>
          {showStats && (
            <CraftCompleteStatsDialog
              craftState={craftState ?? 'basic'}
              recipeStats={crafting.recipeStats!}
              recipe={crafting.recipe!}
              player={player}
              progress={crafting.progressState!}
              entity={crafting.player!}
              onClose={() => setShowStats(false)}
              breakthrough={breakthrough}
            />
          )}
        </Box>
      </GameDialog>
    );
  } else if (!craftSuccess || craftState === 'failed') {
    return (
      <GameDialog id="craft-failed" width="sm" height="70vh" title={t('Craft Failed')} showBackdrop>
        <Box
          aria-live="assertive"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            pointerEvents: 'all',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {!isTrainingMode && replicatedPills.length > 0 && (
                <>
                  <Box sx={{ textAlign: 'center', fontSize: '120%', mt: 1 }}>
                    {t('Pill Replication', {}, 'craftingStat')}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
                    {replicatedPills.map((item) => (
                      <GameTooltip
                        key={item.name}
                        provider={() => (
                          <ItemTooltip
                            item={getFullItem(item)}
                            equipped={undefined}
                            entity={getPlayerCombatEntity()}
                            craftingEntity={crafting.player!}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent item={getFullItem(item)} equipped={false} />
                        </Box>
                      </GameTooltip>
                    ))}
                  </Box>
                </>
              )}
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '120%',
                  mt: 2,
                }}
              >
                {addQiResult.lost > 0
                  ? t('Gained Qi: {added} ({lost} overflowed)', {
                      added: addQiResult.added,
                      lost: addQiResult.lost,
                    })
                  : t('Gained Qi: {added}', { added: addQiResult.added })}
              </Typography>
              {dropletsSummary && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {dropletsSummary}
                </Typography>
              )}
              {craftTimeResult && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    craftTimeResult.percentage > 0
                      ? t(
                          'Time: <num>{days}</num> [[{days} | 1 : day | days]] (<good>-{percentage}%</good>)',
                          craftTimeResult,
                        )
                      : t('Time: <num>{days}</num> [[{days} | 1 : day | days]]', {
                          days: craftTimeResult.days,
                        }),
                  )}
                </Typography>
              )}
              {!isTrainingMode && !isEvent && reclaimedItems.length > 0 && (
                <>
                  <Box
                    sx={{
                      textAlign: 'center',
                      fontSize: '120%',
                      mt: 1,
                    }}
                  >
                    {t('Reclaimed materials')}
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    {reclaimedItems.map((item) => (
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={getFullItem(item)}
                            equipped={undefined}
                            entity={getPlayerCombatEntity()}
                            craftingEntity={crafting.player!}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent item={getFullItem(item)} equipped={false} />
                        </Box>
                      </GameTooltip>
                    ))}
                  </Box>
                </>
              )}

              <TutorialWrapper elementId={closeCraftResult}>
                <GameButton
                  onClick={() => {
                    if (craftingExitedRef.current) {
                      return;
                    }
                    craftingExitedRef.current = true;

                    if (isEvent) {
                      dispatch(completeCrafting('failed'));
                    }

                    // Handle training mode failure - just return to furnace
                    if (isTrainingMode) {
                      dispatch(finishCrafting());
                      dispatch(navigate('tenThousandFlames'));
                      playSfx('Cancel');
                      return;
                    }

                    returnReplicatedPills();

                    dispatch(updatePlayer(newPlayer));
                    dispatch(recordAddQi(addQiResult.added));
                    addMetric('qiOverflowed', addQiResult.lost);

                    // Issue #8867: failed crafts still consume the day cost,
                    // priced against what the player achieved before failing.
                    // The earlier advanceDays dispatch was removed from Begin
                    // Craft so this is where the calendar moves now.
                    if (craftTimeResult) {
                      dispatch(advanceDays(craftTimeResult.days));
                      addMetric(crafting.inCraftingRoom ? 'craftingDaysInRoom' : 'craftingDaysOutsideRoom', craftTimeResult.days);
                    }

                    dispatch(finishCrafting());

                    // Record per-action chance tracking for analytics
                    if (crafting.progressState?.actionTracking) {
                      const chanceData = buildChanceData(crafting.progressState.actionTracking);
                      if (Object.keys(chanceData).length > 0) {
                        dispatch(recordCraftingChanceData(chanceData));
                        analytics.addDesignEvent(['craftingChance', 'failed'], chanceData);
                      }
                    }

                    analytics.addDesignEvent(['crafting', 'failed'], {
                      recipe: crafting.recipe?.name,
                      step: crafting.progressState?.step,
                    });

                    playSfx('Cancel');
                  }}
                  sx={{ mt: 2 }}
                  keybinding={showStats ? undefined : 'Enter'}
                >
                  {t('Return')}
                </GameButton>
              </TutorialWrapper>

              <Box
                sx={{
                  position: 'absolute',
                  top: '10px',
                  right: 20,
                  display: 'flex',
                }}
              >
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>{t('Show Crafting Stats')}</TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onMouseEnter={() => {
                      playSfx('Hover');
                    }}
                    onClick={() => {
                      setShowStats(true);
                      playSfx('ChangeTab');
                    }}
                  >
                    <BarChart />
                  </IconButton>
                </GameTooltip>
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>{t('Show Crafting Log')}</TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onMouseEnter={() => {
                      playSfx('Hover');
                    }}
                    onClick={() => {
                      if (onShowCraftingLog) {
                        onShowCraftingLog();
                        playSfx('ChangeTab');
                      }
                    }}
                  >
                    <List />
                  </IconButton>
                </GameTooltip>
              </Box>
            </Box>
          </Box>
          {showStats && (
            <CraftCompleteStatsDialog
              craftState="failed"
              recipeStats={crafting.recipeStats!}
              recipe={crafting.recipe!}
              player={player}
              progress={crafting.progressState!}
              entity={crafting.player!}
              onClose={() => setShowStats(false)}
              breakthrough={breakthrough}
            />
          )}
        </Box>
      </GameDialog>
    );
  }
};
