import { getEquippedFlames } from '../../util/equippedFlames';
import { useState } from 'react';
import { Box, Typography, Avatar, Divider, Badge } from '@mui/material';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import { GameDialog } from '../../components/game/GameDialog';
import { StatGraphDialog, StatGraphSeries } from '../../components/game/StatGraphDialog';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { unknownItem } from '../../data/items/unknownItem';
import {
  realmToName,
  realmToTier,
  physicalStatistics,
  physicalStatToName,
  RecipeItem,
  PlayerEntity,
  CraftingRecipeStats,
  CraftingEntity,
} from '../../types';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { getBonusAndChance } from '../../util/craftingUtils';
import { CraftingEffectTracking, ProgressState } from '../../types/craftingState';
import { MemoTitledBar } from './TitledBar';
import { formatNumber } from '../../util/formatNumber';
import CraftingActionComponent from '../../components/game/CraftingActionComponent';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { craftQualityToName, CraftQuality } from '../../util/craftQiMultipliers';
import { BreakthroughState } from '../../types/breakthrough';
import { getGlobalLanguage, t } from '../../util/translation';

/**
 * Exact Poisson-binomial PMF via convolution.
 * Returns an array of length probs.length+1 where dp[k] = P(exactly k successes).
 * Correctly handles trials with different individual probabilities.
 */
function poissonBinomialPMF(probs: number[]): number[] {
  const dp = new Array(probs.length + 1).fill(0) as number[];
  dp[0] = 1;
  for (const p of probs) {
    for (let k = probs.length; k >= 1; k--) {
      dp[k] = dp[k] * (1 - p) + dp[k - 1] * p;
    }
    dp[0] *= 1 - p;
  }
  return dp;
}

/**
 * Per-attempt luck score: 1 - p/2 on success, (1-p)/2 on failure.
 * Expected value is always 0.5 regardless of p, so averaging across
 * attempts gives 50% for perfectly average luck.
 */
function attemptLuckScore(success: boolean, p: number): number {
  return success ? 1 - p / 2 : (1 - p) / 2;
}

/** Numeric metrics on CraftingEffectTracking that each results column graphs. */
type CraftMetricKey =
  'completion' | 'perfection' | 'stabilityRestore' | 'poolRestore' | 'stabilitySpend' | 'poolSpend';

interface CraftCompleteStatsDialogProps {
  craftState: string;
  recipeStats: CraftingRecipeStats;
  recipe: RecipeItem;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  entity: CraftingEntity;
  progress: ProgressState;
  onClose: () => void;
}

export const CraftCompleteStatsDialog: React.FC<CraftCompleteStatsDialogProps> = ({
  craftState,
  recipeStats,
  recipe,
  player,
  entity,
  progress,
  onClose,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  // Which step-by-step graph (if any) is open.
  const [graph, setGraph] = useState<
    { kind: 'effect'; metric: CraftMetricKey; title: string } | { kind: 'buff' } | null
  >(null);

  const stepSnapshots = progress.stepSnapshots ?? [];
  const hasSnapshots = stepSnapshots.length > 0;

  // Build one line per effect: cumulative metric value at each step.
  const buildEffectSeries = (metric: CraftMetricKey): StatGraphSeries[] => {
    if (stepSnapshots.length === 0) return [];
    const last = stepSnapshots[stepSnapshots.length - 1];
    // Cumulative metrics only grow, so a nonzero final total means the effect ever contributed.
    return Object.entries(last.effectTracking)
      .filter(([, value]) => value[metric])
      .map(([key, value]) => ({
        key,
        label: key,
        icon: value.icon,
        values: stepSnapshots.map((s) => s.effectTracking[key]?.[metric] ?? 0),
      }));
  };

  // Build one line per buff: stacks held at each step.
  const buildBuffSeries = (): StatGraphSeries[] => {
    const names = new Set<string>();
    for (const s of stepSnapshots) {
      for (const [name, v] of Object.entries(s.buffStacks)) {
        if (v.stacks > 0) names.add(name);
      }
    }
    return [...names].map((name) => {
      const sample = stepSnapshots.find((s) => s.buffStacks[name])?.buffStacks[name];
      return {
        key: name,
        label: sample?.displayName ? t(sample.displayName) : t(name),
        icon: sample?.icon,
        values: stepSnapshots.map((s) => s.buffStacks[name]?.stacks ?? 0),
      };
    });
  };

  const renderStatsColumn = (
    title: string,
    colour: string,
    metric: CraftMetricKey,
    selector: (tracking: CraftingEffectTracking) => number,
  ) => {
    const filtered = Object.entries(progress.effectTracking).filter((e) => selector(e[1]));
    filtered.sort((a, b) => selector(b[1]) - selector(a[1]));

    const total = filtered.map((e) => selector(e[1])).reduce((p, c) => p + c, 0);

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          flexBasis: 0,
        }}
      >
        <Box
          role="button"
          tabIndex={0}
          onClick={hasSnapshots ? () => setGraph({ kind: 'effect', metric, title }) : undefined}
          style={{
            cursor: hasSnapshots ? 'pointer' : 'default',
          }}
          data-afnm-craftcompletestatsdialog-style-2-0={hasSnapshots ? 'true' : 'false'}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,

            '&:where([data-afnm-craftcompletestatsdialog-style-2-0="true"]):hover': {
              color: 'gold',
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
            },
          }}
        >
          <Typography
            sx={{
              fontSize: '200%',
              fontWeight: 600,
              textAlign: 'center',
              color: 'inherit',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </Typography>
          {hasSnapshots && <ShowChartIcon sx={{ fontSize: '180%', color: 'inherit' }} />}
        </Box>
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {t('Total: {value}', {
            value: total.toLocaleString(getGlobalLanguage()),
          })}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            gap: '5px',
          }}
        >
          {filtered.map((e) => {
            const value = selector(e[1]);
            const percentage = (value / total) * 100;
            return (
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>{e[0]}</TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    display: 'flex',
                    width: '100%',
                  }}
                >
                  <Avatar
                    src={e[1].icon}
                    sx={{ border: '2px outset gold' }}
                    style={{
                      background: e[1].background,
                    }}
                  />
                  <Box
                    sx={{
                      position: 'relative',
                      height: '30px',
                      flexGrow: 1,
                      ml: 1,
                      alignSelf: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        background: 'darkgrey',
                        borderRadius: '2px',
                      }}
                    />
                    <Box
                      style={{
                        width: percentage + '%',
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
                        background: colour,
                        width: percentage + '%',
                      }}
                      sx={{
                        height: '100%',
                        position: 'absolute',
                        transition: 'width 0.1s linear',
                        borderRight: '1px solid rgba(0,0,0,0.5)',
                      }}
                    />
                    <Box
                      sx={{
                        display: 'flex',
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'white',
                          fontWeight: 600,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {value.toLocaleString(getGlobalLanguage())}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        border: '1px solid black',
                        borderRadius: '2px',
                      }}
                    />
                  </Box>
                </Box>
              </GameTooltip>
            );
          })}
        </Box>
      </Box>
    );
  };

  const perfectChance = getBonusAndChance(progress.perfection, recipeStats.perfection);

  const completionChance = getBonusAndChance(progress.completion, recipeStats.completion);

  const poolPercentage = Math.floor((entity.stats.pool / entity.stats.maxpool) * 100);

  return (
    <GameDialog
      id="craft-complete-stats"
      showBackdrop
      removePad
      onClose={() => onClose()}
      height="90vh"
      title={t('Crafting Results')}
    >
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
            display: 'flex',
            flexDirection: 'column',
            overflowX: 'hidden',
            overflowY: 'auto',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                px: 3,
                pt: 3,
                gap: '20px',
              }}
            >
              {renderStatsColumn(t('Completion'), 'lime', 'completion', (e) => e.completion)}
              {renderStatsColumn(t('Perfection'), 'cyan', 'perfection', (e) => e.perfection)}
              {renderStatsColumn(
                t('Stability (+)'),
                'gold',
                'stabilityRestore',
                (e) => e.stabilityRestore,
              )}
              {renderStatsColumn(t('Pool (+)'), 'purple', 'poolRestore', (e) => e.poolRestore)}
              {renderStatsColumn(
                t('Stability (-)'),
                'gold',
                'stabilitySpend',
                (e) => e.stabilitySpend,
              )}
              {renderStatsColumn(t('Pool (-)'), 'purple', 'poolSpend', (e) => e.poolSpend)}
            </Box>
            <Divider sx={{ mt: 1 }} />
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-evenly',
              }}
            >
              <Typography
                sx={{
                  fontSize: '150%',
                  fontWeight: 600,
                  textAlign: 'center',
                  mt: 1,
                }}
              >
                {t('Recipe: {name}', { name: recipe.name })}
              </Typography>
              <Typography
                sx={{
                  fontSize: '150%',
                  fontWeight: 600,
                  textAlign: 'center',
                  mt: 1,
                }}
              >
                {t('Craft Result: {result}', {
                  result: t(craftQualityToName[craftState as CraftQuality]),
                })}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: '20px',
              }}
            >
              <MemoTitledBar
                title={t('Completion')}
                contents={t('{completion} / {required} ({percent}%)', {
                  completion: formatNumber(progress.completion),
                  required: formatNumber(recipeStats.completion),
                  percent: Math.floor(
                    (completionChance.guaranteed + completionChance.bonusChance) * 100,
                  ),
                })}
                percentage={(completionChance.guaranteed + completionChance.bonusChance) * 100}
                colour="lime"
              />
              <MemoTitledBar
                title={t('Perfection')}
                contents={t('{perfection} / {required} ({percent}%)', {
                  perfection: formatNumber(progress.perfection),
                  required: formatNumber(recipeStats.perfection),
                  percent: Math.floor((perfectChance.guaranteed + perfectChance.bonusChance) * 100),
                })}
                percentage={(perfectChance.guaranteed + perfectChance.bonusChance) * 100}
                colour="cyan"
              />
              <MemoTitledBar
                title={t('Stability')}
                contents={t('{current} / {max}', {
                  current: progress.stability,
                  max: recipeStats.stability,
                })}
                percentage={(progress.stability / recipeStats.stability) * 100}
                colour="#baac11"
              />
            </Box>
            <Divider sx={{ mt: 1 }} />
            <Box
              sx={{
                display: 'flex',
                flexGrow: 1,
                mt: 1,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t('Actions Taken: {count}', { count: progress.step })}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '20px',
                  }}
                >
                  {progress.actionTracking &&
                    Object.values(progress.actionTracking)
                      .sort((a, b) => b.count - a.count)
                      .map((e) => (
                        <Box
                          sx={{
                            display: 'flex',
                          }}
                        >
                          <CraftingActionComponent
                            technique={craftingTechniqueMap[e.name]}
                            successChance={1}
                          />
                          <Typography
                            sx={{
                              alignSelf: 'center',
                              fontSize: '120%',
                              fontWeight: 600,
                              ml: 1,
                            }}
                          >
                            {t('x{count}', { count: e.count })}
                          </Typography>
                        </Box>
                      ))}
                </Box>
              </Box>
              <Divider orientation="vertical" sx={{ m: 1 }} />
              <Box
                sx={{
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  mx: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t('Player Statistics')}
                </Typography>
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={hasSnapshots ? () => setGraph({ kind: 'buff' }) : undefined}
                  style={{
                    cursor: hasSnapshots ? 'pointer' : 'default',
                  }}
                  data-afnm-craftcompletestatsdialog-style-43-0={hasSnapshots ? 'true' : 'false'}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    alignSelf: 'flex-start',

                    '&:where([data-afnm-craftcompletestatsdialog-style-43-0="true"]):hover': {
                      color: 'gold',
                      textDecoration: 'underline',
                      textUnderlineOffset: '4px',
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      color: 'inherit',
                    }}
                  >
                    {t('Buffs')}
                  </Typography>
                  {hasSnapshots && <ShowChartIcon sx={{ fontSize: '120%', color: 'inherit' }} />}
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                  }}
                >
                  {entity.buffs.map((e) => (
                    <GameTooltip
                      provider={() => (
                        <CraftingBuffTooltip
                          buff={e}
                          entity={entity}
                          recipe={recipeStats}
                          progressState={progress}
                        />
                      )}
                    >
                      <Badge
                        badgeContent={
                          <Box
                            sx={{
                              background: 'black',
                              color: 'white',
                              borderRadius: '50%',
                              p: 0.25,
                              marginTop: '-15px',
                              marginRight: '20px',
                              minWidth: '16px',
                              height: '16px',
                              border: '1px outset gold',
                            }}
                          >
                            <Typography
                              sx={{
                                textAlign: 'center',
                                fontSize: '90%',
                                lineHeight: '12px',
                                ml: '-1px',
                              }}
                            >
                              {e.stacks}
                            </Typography>
                          </Box>
                        }
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'right',
                        }}
                      >
                        <Avatar
                          sx={{
                            width: '36px',
                            height: '36px',
                            mr: '3px',
                            border: '1px outset gold',
                            background: 'rgb(50,50,50)',
                          }}
                          src={e.icon}
                        />
                      </Badge>
                    </GameTooltip>
                  ))}
                </Box>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Remaining Qi Pool')}
                </Typography>
                <Box
                  sx={{
                    position: 'relative',
                    height: '20px',
                    maxHeight: '20px',
                    width: '100%',
                    flexGrow: 1,
                    alignSelf: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      background: 'darkgrey',
                      borderRadius: '2px',
                    }}
                  />
                  <Box
                    style={{
                      width: poolPercentage + '%',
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
                      width: poolPercentage + '%',
                    }}
                    sx={{
                      height: '100%',
                      position: 'absolute',
                      background: '#b627e6',
                      transition: 'width 0.1s linear',
                      borderRight: '1px solid rgba(0,0,0,0.5)',
                    }}
                  />
                  <Box
                    sx={{
                      display: 'flex',
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'white',
                        fontWeight: 600,

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {t('{current} / {max}', {
                        current: entity.stats.pool,
                        max: entity.stats.maxpool,
                      })}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      border: '1px solid black',
                      borderRadius: '2px',
                    }}
                  />
                </Box>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Realm')}
                </Typography>
                <Typography>
                  {t(
                    `${realmToName[player.realm]} (${realmToTier[player.realm]}) ${player.realmProgress}`,
                  )}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Physical Statistics')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  {physicalStatistics.map((e) => (
                    <Typography>
                      {t('{stat}: {value}', {
                        stat: t(physicalStatToName[e], {}, 'physicalStat'),
                        value: player.physicalStats[e],
                      })}
                    </Typography>
                  ))}
                </Box>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Craft Skill: {value}', {
                    value: player.socialStats.craftskill,
                  })}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Equipment')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    gap: '10px',
                  }}
                >
                  {[player.cauldron, ...getEquippedFlames(player)]
                    .filter((e) => e !== undefined)
                    .map((e) => getFullItem(e!))
                    .filter((e) => e.name !== unknownItem.name)
                    .map((e) => (
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={e}
                            equipped={undefined}
                            entity={getPlayerCombatEntity()}
                            craftingEntity={getPlayerCraftingEntity()}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent item={e} equipped={false} size="60px" />
                        </Box>
                      </GameTooltip>
                    ))}
                </Box>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mt: 2,
                  }}
                >
                  {t('Items Used')}
                </Typography>
                {!progress.pillTracking || Object.entries(progress.pillTracking).length === 0 ? (
                  <Typography>
                    <i>{t('None')}</i>
                  </Typography>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '20px',
                    }}
                  >
                    {Object.entries(progress.pillTracking)
                      .sort((a, b) => b[1] - a[1])
                      .map((e) => (
                        <GameTooltip
                          provider={() => (
                            <ItemTooltip
                              item={getFullItem({ name: e[0] })}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              craftingEntity={getPlayerCraftingEntity()}
                              player={player}
                            />
                          )}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                            }}
                          >
                            <ItemComponent
                              item={getFullItem({ name: e[0] })}
                              equipped={false}
                              size="60px"
                            />
                            <Typography
                              sx={{
                                ml: 1,
                                fontSize: '120%',
                                fontWeight: 600,
                                alignSelf: 'center',
                              }}
                            >
                              {t('x{count}', { count: e[1] })}
                            </Typography>
                          </Box>
                        </GameTooltip>
                      ))}
                  </Box>
                )}
              </Box>
            </Box>
            {/* Luck Analysis section - shows success/fail rates for chance-based actions */}
            {progress.actionTracking &&
              Object.values(progress.actionTracking).some((e) => e.chanceTrials > 0) && (
                <>
                  <Divider sx={{ mt: 1 }} />
                  <Typography
                    sx={{
                      fontSize: '150%',
                      fontWeight: 600,
                      textAlign: 'center',
                      mt: 1,
                    }}
                  >
                    {t('Luck Analysis')}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      mx: 2,
                      mb: 2,
                    }}
                  >
                    {Object.values(progress.actionTracking)
                      .filter((e) => e.chanceTrials > 0)
                      .sort((a, b) => b.chanceTrials - a.chanceTrials)
                      .map((tracking) => {
                        const n = tracking.chanceTrials;
                        const actual = tracking.chanceSuccesses;
                        const expected = tracking.attempts.reduce((s, a) => s + a.p, 0);
                        const avgP = n > 0 ? expected / n : 0;
                        const percentile = Math.round(
                          (tracking.attempts.reduce(
                            (s, a) => s + attemptLuckScore(a.success, a.p),
                            0,
                          ) /
                            tracking.attempts.length) *
                            100,
                        );
                        const actualPct = Math.round((actual / n) * 100);
                        const avgPct = Math.round(avgP * 100);

                        // Exact Poisson-binomial PMF, then sample up to 41 bars
                        const pmf = poissonBinomialPMF(tracking.attempts.map((a) => a.p));
                        const numBars = Math.min(n + 1, 41);
                        const barStep = numBars > 1 ? n / (numBars - 1) : 1;
                        const distribution: {
                          k: number;
                          prob: number;
                          isPlayer: boolean;
                          isExpected: boolean;
                        }[] = [];
                        let maxProb = 0;
                        for (let i = 0; i < numBars; i++) {
                          const k = Math.round((i * n) / (numBars - 1));
                          const prob = pmf[k] ?? 0;
                          const isPlayer = Math.abs(k - actual) <= barStep * 0.5;
                          const isExpected = Math.abs(k - expected) <= barStep * 0.5;
                          distribution.push({ k, prob, isPlayer, isExpected });
                          if (prob > maxProb) maxProb = prob;
                        }

                        const luckColor =
                          percentile >= 75
                            ? 'lime'
                            : percentile >= 50
                              ? '#aef'
                              : percentile >= 25
                                ? 'orange'
                                : '#ff5842';

                        const luckLabel =
                          percentile >= 90
                            ? t('Very Lucky')
                            : percentile >= 75
                              ? t('Lucky')
                              : percentile >= 55
                                ? t('Slightly Lucky')
                                : percentile >= 45
                                  ? t('Average')
                                  : percentile >= 25
                                    ? t('Slightly Unlucky')
                                    : percentile >= 10
                                      ? t('Unlucky')
                                      : t('Very Unlucky');

                        const technique = craftingTechniqueMap[tracking.name];

                        return (
                          <Box
                            key={tracking.name}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              background: 'rgba(255,255,255,0.05)',
                              borderRadius: '4px',
                              p: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                              }}
                            >
                              {technique && (
                                <CraftingActionComponent technique={technique} successChance={1} />
                              )}
                              <Box
                                sx={{
                                  flexGrow: 1,
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontWeight: 600,
                                  }}
                                >
                                  {tracking.name}
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: '90%',
                                  }}
                                >
                                  {t(
                                    '{actual}% success ({successes}/{trials}), average chance {avg}%',
                                    {
                                      actual: actualPct,
                                      successes: actual,
                                      trials: n,
                                      avg: avgPct,
                                    },
                                  )}
                                </Typography>
                              </Box>
                              <Typography
                                style={{
                                  color: luckColor,
                                }}
                                sx={{
                                  fontWeight: 700,
                                  fontSize: '110%',
                                }}
                              >
                                {luckLabel} ({percentile}%)
                              </Typography>
                            </Box>
                            {/* Distribution bar chart */}
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'flex-end',
                                height: '40px',
                                gap: '1px',
                                mt: 1,
                              }}
                            >
                              {distribution.map(({ k, prob, isPlayer, isExpected }) => {
                                const barHeight = maxProb > 0 ? (prob / maxProb) * 100 : 0;
                                return (
                                  <Box
                                    key={k}
                                    style={{
                                      background: isPlayer ? luckColor : 'rgba(255,255,255,0.2)',
                                      borderTop: isPlayer ? `2px solid ${luckColor}` : undefined,
                                      height: barHeight + '%',
                                    }}
                                    sx={{
                                      flexGrow: 1,
                                      position: 'relative',
                                      minWidth: '2px',
                                      transition: 'height 0.3s',
                                    }}
                                  >
                                    {isExpected && (
                                      <Box
                                        sx={{
                                          position: 'absolute',
                                          top: '-20px',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          height: 'calc(100% + 20px)',
                                          width: '2px',
                                          background: 'rgba(255,255,255,0.6)',
                                          pointerEvents: 'none',
                                        }}
                                      >
                                        <Typography
                                          sx={{
                                            fontSize: '65%',
                                            color: 'rgba(255,255,255,0.6)',
                                            position: 'absolute',
                                            top: 0,
                                            left: '4px',
                                            whiteSpace: 'nowrap',
                                          }}
                                        >
                                          {t('Expected')}
                                        </Typography>
                                      </Box>
                                    )}
                                  </Box>
                                );
                              })}
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                              }}
                            >
                              <Typography
                                sx={{
                                  fontSize: '75%',
                                  color: 'rgba(255,255,255,0.5)',
                                }}
                              >
                                {t('0 successes')}
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '75%',
                                  color: 'rgba(255,255,255,0.5)',
                                }}
                              >
                                {t('{n} successes', { n })}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                  </Box>
                </>
              )}
          </Box>
        </Box>
      </Box>
      {graph &&
        (graph.kind === 'effect' ? (
          <StatGraphDialog
            title={t('{name} by Step', { name: graph.title })}
            legendLabel={t('Effects')}
            pointLabel={t('Step')}
            series={buildEffectSeries(graph.metric)}
            onClose={() => setGraph(null)}
            xAxisLabel={t('Step')}
            yAxisLabel={graph.title}
          />
        ) : (
          <StatGraphDialog
            title={t('Buff Stacks by Step')}
            legendLabel={t('Buffs')}
            pointLabel={t('Step')}
            series={buildBuffSeries()}
            onClose={() => setGraph(null)}
            xAxisLabel={t('Step')}
            yAxisLabel={t('Stacks')}
          />
        ))}
    </GameDialog>
  );
};
