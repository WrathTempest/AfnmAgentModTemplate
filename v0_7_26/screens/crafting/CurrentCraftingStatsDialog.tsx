import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import {
  getCraftingVariables,
  getCraftingStatBreakdown,
  getBonusAndChance,
  getMaxCompletion,
  getMaxPerfection,
  getMaxStepsBoost,
} from '../../util/craftingUtils';
import {
  craftingConditionToName,
  craftingStatToName,
  CraftingEntity,
  CraftingRecipeStats,
  CraftingStatistic,
  uncommonCraftingStatTooltips,
} from '../../types';
import { ProgressState } from '../../types/craftingState';
import { RecipeItem } from '../../types/item';
import { Realm } from '../../types/realm';
import { t } from '../../util/translation';
import { getToxicityDiscount } from '../../util/getResistance';

interface CurrentCraftingStatsDialogProps {
  player: CraftingEntity;
  recipe: RecipeItem;
  recipeStats: CraftingRecipeStats;
  progressState: ProgressState;
  playerRealm: Realm;
  onClose: () => void;
}

export const CurrentCraftingStatsDialog: React.FC<CurrentCraftingStatsDialogProps> = ({
  player,
  recipe,
  recipeStats,
  progressState,
  playerRealm,
  onClose,
}) => {
  const createStatRow = (tooltip: string | React.ReactNode, name: string, value: string) => {
    return (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            {typeof tooltip === 'string' ? (
              <TooltipLine>{parseTooltipLine(tooltip)}</TooltipLine>
            ) : (
              tooltip
            )}
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            width: "100%",
            pointerEvents: 'all'
          }}>
          <Typography
            sx={{
              fontSize: "110%",
              textAlign: "right",
              mr: 0.5,
              whiteSpace: "nowrap"
            }}>
            {name}
          </Typography>
          <Typography
            sx={{
              fontSize: "110%",
              fontWeight: 600,
              whiteSpace: "nowrap"
            }}>
            {parseTooltipLine(value)}
          </Typography>
        </Box>
      </GameTooltip>
    );
  };

  const variables = getCraftingVariables(player, recipeStats, progressState);
  const toxicityDiscount = getToxicityDiscount(variables.resistance);

  // Get base stats (from equipment and base player stats)
  const baseControl = Math.floor(player.stats.control);
  const baseIntensity = Math.floor(player.stats.intensity);
  const baseMaxPool = Math.floor(player.stats.maxpool);

  // Get buff-modified stats
  const totalControl = Math.floor(variables.control);
  const totalIntensity = Math.floor(variables.intensity);
  const totalMaxPool = Math.floor(variables.maxpool);

  // Calculate buff contributions
  const buffControl = Math.floor(totalControl - baseControl);
  const buffIntensity = Math.floor(totalIntensity - baseIntensity);
  const buffMaxPool = Math.floor(totalMaxPool - baseMaxPool);

  const getStatBreakdown = (stat: CraftingStatistic) =>
    getCraftingStatBreakdown(
      stat,
      player,
      progressState.condition,
      recipeStats.conditionType,
      progressState,
      recipeStats,
    );
  const breakdownEntry = (stat: CraftingStatistic) => ({
    stat,
    breakdown: getStatBreakdown(stat),
  });
  const formatBreakdownValue = (stat: CraftingStatistic, value: number) =>
    formatNumber(stat === 'successChanceBonus' ? value * 100 : value);

  const createBreakdownTooltip = (
    description: string,
    entries: { stat: CraftingStatistic; breakdown: ReturnType<typeof getStatBreakdown> }[],
    showBase = false,
  ): React.ReactNode => (
    <>
      <TooltipLine>{parseTooltipLine(description)}</TooltipLine>
      {entries.map(({ stat, breakdown }) => {
        const hasMultipleStats = entries.length > 1;
        const statName = hasMultipleStats
          ? `${t(craftingStatToName[stat], {}, 'craftingStat')}: `
          : '';
        return (
          <React.Fragment key={stat}>
            {showBase && (
              <TooltipLine>
                {statName}
                {parseTooltipLine(`${t('Base')}: <num>${formatBreakdownValue(stat, breakdown.base)}</num>`)}
              </TooltipLine>
            )}
            {breakdown.buffs.map(({ buff, value }, index) =>
              value === 0 ? null : (
                <TooltipLine key={`${buff.name}-${index}`}>
                  {statName}
                  {parseTooltipLine(
                    `${t(buff.displayName ?? buff.name)}: <num>${value > 0 ? '+' : ''}${formatBreakdownValue(stat, value)}</num>`,
                  )}
                </TooltipLine>
              ),
            )}
            {breakdown.conditionContribution !== 0 && (
              <TooltipLine>
                {statName}
                {t(craftingConditionToName[progressState.condition], {}, 'craftingCondition')}:{' '}
                {parseTooltipLine(
                  `<num>${breakdown.conditionContribution > 0 ? '+' : ''}${formatBreakdownValue(stat, breakdown.conditionContribution)}</num>`,
                )}
              </TooltipLine>
            )}
          </React.Fragment>
        );
      })}
    </>
  );

  const costStats: CraftingStatistic[] = [
    'qiCostReduction',
    'qiCostPenalty',
    'stabilityCostReduction',
    'stabilityCostPenalty',
  ];
  const poolCostFlat = Math.floor(variables.poolCostFlat ?? 0);
  const successChanceBonusPercent = Math.floor((variables.successChanceBonus ?? 0) * 100);

  // Get completion/perfection data
  const completionChance = getBonusAndChance(progressState.completion, recipeStats.completion);
  const perfectionChance = getBonusAndChance(progressState.perfection, recipeStats.perfection);
  const maxStepsBoost = getMaxStepsBoost(player);
  const maxCompletion = getMaxCompletion(recipe, recipeStats, playerRealm, maxStepsBoost);
  const maxPerfection = getMaxPerfection(recipe, recipeStats, playerRealm, maxStepsBoost);

  const completionPercentage = Math.floor(
    (completionChance.guaranteed + completionChance.bonusChance) * 100,
  );
  const perfectionPercentage = Math.floor(
    (perfectionChance.guaranteed + perfectionChance.bonusChance) * 100,
  );

  return (
    <GameDialog
      id="current-crafting-stats"
      showBackdrop
      onClose={() => onClose()}
      width="lg"
      height="80vh"
      title={t('Current Crafting Statistics')}
    >
      <Box
        sx={{
          flexGrow: 1,
          position: "relative",
          mt: 2
        }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-around",
            flexDirection: "column",
            position: "absolute",
            width: "100%",
            height: "100%",
            overflowY: 'auto'
          }}>
          <Box
            sx={{
              display: "flex",
              width: "100%",
              gap: 3
            }}>
            {/* Control & Intensity Column */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flexGrow: 1
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  fontWeight: 600,
                  alignSelf: "center",
                  mb: 1
                }}>
                {t('Control & Intensity')}
              </Typography>
              {createStatRow(
                t(
                  'Your base control from equipment and stats. Control affects how effective your <name>Refine</name> actions are when gaining <name>Perfection</name>.',
                ),
                t('Base Control:'),
                `<num>${formatNumber(baseControl)}</num>`,
              )}
              {createStatRow(
                createBreakdownTooltip(
                  t(
                    'Additional control from buffs and conditions. Control affects how effective your <name>Refine</name> actions are when gaining <name>Perfection</name>.',
                  ),
                  [breakdownEntry('control')],
                ),
                t('Buff Control:'),
                `<num>${formatNumber(buffControl)}</num>`,
              )}
              {createStatRow(
                t(
                  'Your total control value. Control affects how effective your <name>Refine</name> actions are when gaining <name>Perfection</name>.',
                ),
                t('Total Control:'),
                `<num>${formatNumber(totalControl)}</num>`,
              )}
              <Box sx={{
                mt: 4
              }} />
              {createStatRow(
                t(
                  'Your base intensity from equipment and stats. Intensity affects how effective your <name>Fusion</name> actions are when gaining <name>Completion</name>.',
                ),
                t('Base Intensity:'),
                `<num>${formatNumber(baseIntensity)}</num>`,
              )}
              {createStatRow(
                createBreakdownTooltip(
                  t(
                    'Additional intensity from buffs and conditions. Intensity affects how effective your <name>Fusion</name> actions are when gaining <name>Completion</name>.',
                  ),
                  [breakdownEntry('intensity')],
                ),
                t('Buff Intensity:'),
                `<num>${formatNumber(buffIntensity)}</num>`,
              )}
              {createStatRow(
                t(
                  'Your total intensity value. Intensity affects how effective your <name>Fusion</name> actions are when gaining <name>Completion</name>.',
                ),
                t('Total Intensity:'),
                `<num>${formatNumber(totalIntensity)}</num>`,
              )}
            </Box>

            {/* Pool & Resources Column */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flexGrow: 1
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  fontWeight: 600,
                  textAlign: "center",
                  mb: 1
                }}>
                {t('Pool & Resources')}
              </Typography>
              {createStatRow(
                t('Your current Qi Pool and your maximum Qi Pool (including buffs).'),
                t('Current Pool:'),
                `<num>${formatNumber(variables.pool)}</num> / <num>${formatNumber(totalMaxPool)}</num>`,
              )}
              {createStatRow(
                t('Your base maximum Qi Pool from equipment and stats.'),
                t('Base Max Pool:'),
                `<num>${formatNumber(baseMaxPool)}</num>`,
              )}
              {createStatRow(
                createBreakdownTooltip(
                  t('Additional maximum pool from buffs.'),
                  [breakdownEntry('maxpool')],
                ),
                t('Buff Max Pool:'),
                `<num>${formatNumber(buffMaxPool)}</num>`,
              )}
              <Box sx={{
                mt: 1
              }} />
              {createStatRow(
                createBreakdownTooltip(
                  t('Your current Toxicity and your maximum Toxicity.'),
                  [breakdownEntry('maxtoxicity')],
                  true,
                ),
                t('Toxicity:'),
                `<num>${Math.floor(variables.toxicity)}</num> / <num>${Math.floor(variables.maxtoxicity)}</num>`,
              )}
              {createStatRow(
                createBreakdownTooltip(
                  t(
                    'Your resistance to toxicity. Higher resistance allows you to consume more pills before reaching maximum toxicity.',
                  ),
                  [breakdownEntry('resistance')],
                  true,
                ),
                t('Toxicity Resistance:'),
                `<num>${Math.floor(toxicityDiscount)}%</num>`,
              )}
              {createStatRow(
                createBreakdownTooltip(
                  t(
                    'The effectiveness of pills and items you consume. Higher effectiveness increases the benefits from consumables.',
                  ),
                  [breakdownEntry('itemEffectiveness')],
                  true,
                ),
                t('Item Effectiveness:'),
                `<num>${Math.floor(100 + variables.itemEffectiveness)}%</num>`,
              )}
            </Box>

            {/* Modifiers Column */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flexGrow: 1
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  fontWeight: 600,
                  alignSelf: "center",
                  mb: 1
                }}>
                {t('Modifiers')}
              </Typography>
              {costStats.map((stat) => {
                const value = variables[stat] ?? 0;
                if (value === 0) return null;
                const reduction = stat.endsWith('Reduction');
                const description = stat.startsWith('qi')
                  ? reduction
                    ? t(
                        'Reduces the qi cost of crafting actions by <num>{percent}%</num>. Cost penalties apply separately.',
                        { percent: formatNumber(value) },
                      )
                    : t(
                        'Increases the qi cost of crafting actions by <num>{percent}%</num>. Cost reductions apply separately.',
                        { percent: formatNumber(value) },
                      )
                  : reduction
                    ? t(
                        'Reduces the stability cost of crafting actions by <num>{percent}%</num>. Cost penalties apply separately.',
                        { percent: formatNumber(value) },
                      )
                    : t(
                        'Increases the stability cost of crafting actions by <num>{percent}%</num>. Cost reductions apply separately.',
                        { percent: formatNumber(value) },
                      );
                return (
                  <React.Fragment key={stat}>
                    {createStatRow(
                      createBreakdownTooltip(description, [breakdownEntry(stat)], true),
                      `${t(craftingStatToName[stat], {}, 'craftingStat')}:`,
                      `<${reduction ? 'good' : 'bad'}>${formatNumber(value)}%</${reduction ? 'good' : 'bad'}>`,
                    )}
                  </React.Fragment>
                );
              })}
              {poolCostFlat !== 0 &&
                createStatRow(
                  createBreakdownTooltip(
                    poolCostFlat > 0
                      ? t(
                          'A flat <num>{amount}</num> Qi Pool is added to the cost of every action.',
                          { amount: poolCostFlat },
                        )
                      : t(
                          'A flat <num>{amount}</num> Qi Pool is subtracted from the cost of every action.',
                          { amount: Math.abs(poolCostFlat) },
                        ),
                    [breakdownEntry('poolCostFlat')],
                  ),
                  t('Flat Pool Cost:'),
                  `<num>${poolCostFlat > 0 ? '+' : ''}${poolCostFlat}</num>`,
                )}
              {createStatRow(
                createBreakdownTooltip(
                  t('Bonus added to the base success chance of each crafting action.'),
                  [breakdownEntry('successChanceBonus')],
                  true,
                ),
                t('Action Success Chance', {}, 'craftingStat'),
                `<num>${successChanceBonusPercent > 0 ? '+' : ''}${successChanceBonusPercent}%</num>`,
              )}
              {createStatRow(
                createBreakdownTooltip(
                  t(
                    'Your critical chance and multiplier. When a critical effect occurs, completion and perfection gains are multiplied.',
                  ),
                  [breakdownEntry('critchance'), breakdownEntry('critmultiplier')],
                  true,
                ),
                t('Critical:'),
                `<num>${formatNumber(variables.critchance, { maximumFractionDigits: 1 })}%</num> (<num>${Math.floor(variables.critmultiplier)}%</num>)`,
              )}
              {variables.overcrit > 0 &&
                createStatRow(
                  createBreakdownTooltip(
                    t(uncommonCraftingStatTooltips.overcrit ?? ''),
                    [breakdownEntry('overcrit')],
                    true,
                  ),
                  `${t(craftingStatToName.overcrit, {}, 'craftingStat')}:`,
                  `<num>${formatNumber(variables.overcrit)}%</num>`,
                )}
              {createStatRow(
                createBreakdownTooltip(
                  t('The maximum number of pills you can consume per round.'),
                  [breakdownEntry('pillsPerRound')],
                  true,
                ),
                t('Pills Per Round:'),
                `<num>${Math.floor(variables.pillsPerRound)}</num>`,
              )}
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Progress Section */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              gap: 3
            }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flexGrow: 1
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  fontWeight: 600,
                  alignSelf: "center",
                  mb: 1
                }}>
                {t('Craft Progress')}
              </Typography>
              {createStatRow(
                t(
                  'Your current completion value and the next threshold to reach. Max completion threshold shown in parentheses.',
                ),
                t('Completion:'),
                `<num>${formatNumber(Math.floor(progressState.completion))}</num> / <num>${formatNumber(Math.floor(completionChance.nextThreshold))}</num> (<num>${formatNumber(Math.floor(maxCompletion.flat))}</num>)`,
              )}
              {createStatRow(
                t(
                  'The percentage chance to successfully complete the craft when stability reaches 0.',
                ),
                t('Completion Chance:'),
                `<num>${completionPercentage}%</num> / <num>${Math.floor(maxCompletion.percentage)}%</num>`,
              )}
              <Box sx={{
                mt: 1
              }} />
              {createStatRow(
                recipe.tournamentPill
                  ? t('Your current perfection value and the next threshold to reach.')
                  : t('Your current perfection value and the next threshold to reach. Max perfection threshold shown in parentheses.'),
                t('Perfection:'),
                `<num>${formatNumber(Math.floor(progressState.perfection))}</num> / <num>${formatNumber(Math.floor(perfectionChance.nextThreshold))}</num>` +
                  (recipe.tournamentPill ? '' : ` (<num>${formatNumber(maxPerfection.flat)}</num>)`),
              )}
              {createStatRow(
                t('The percentage chance to craft a perfect item when stability reaches 0.'),
                t('Perfection Chance:'),
                `<num>${perfectionPercentage}%</num>` +
                  (recipe.tournamentPill ? '' : ` / <num>${Math.floor(maxPerfection.percentage)}%</num>`),
              )}
              <Box sx={{
                mt: 1
              }} />
              {createStatRow(
                t('Your current stability and maximum stability (after penalties).'),
                t('Stability:'),
                `<num>${Math.floor(progressState.stability)}</num> / <num>${Math.floor(recipeStats.stability - progressState.stabilityPenalty)}</num>`,
              )}
              {createStatRow(
                t('The total stability penalty accumulated from actions.'),
                t('Stability Penalty:'),
                `<num>${Math.floor(progressState.stabilityPenalty)}</num>`,
              )}
            </Box>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flexGrow: 1
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  fontWeight: 600,
                  alignSelf: "center",
                  mb: 1
                }}>
                {t('Craft Info')}
              </Typography>
              {createStatRow(
                t('The current crafting condition affecting your stats.'),
                t('Condition:'),
                t(craftingConditionToName[progressState.condition], {}, 'craftingCondition'),
              )}
              {createStatRow(
                t('The current crafting step number.'),
                t('Step:'),
                `<num>${Math.floor(progressState.step)}</num>`,
              )}
              {recipe.canOvercraft &&
                createStatRow(
                  t('The current harmony value for this craft.'),
                  t('Harmony:'),
                  `<num>${Math.floor(progressState.harmony)}</num>`,
                )}
            </Box>
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
