import { Box, Typography, useTheme } from '@mui/material';
import type { ReactNode } from 'react';
import { forgedStats } from '../../../data/thresholdEffects/forgedStats';
import { BuffTooltip } from '../../../components/tooltip/BuffTooltip';
import { CraftingBuffTooltip } from '../../../components/tooltip/CraftingBuffTooltip';
import { ReferencedStatTooltips } from '../../../components/tooltip/ReferencedStatTooltips';
import { ReferencedStatTooltipTrigger } from '../../../components/tooltip/ReferencedStatTooltipTrigger';
import {
  defaultProgressState,
  defaultRecipeStats,
} from '../../../components/tooltip/defaultCraftingState';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { getThresholdCombatBuff, getThresholdCraftingBuff } from '../../../util/getThresholdBuffs';
import {
  combatStatistics,
  craftingStatistics,
  combatStatToName,
  craftingStatToName,
  statToName,
  percentageCombatStats,
  percentageCraftingStats,
  type PhysicalStatistic,
} from '../../../types';
import {
  getMinorRewardValue,
  getThresholds,
  getForgedPathDisplayName,
  defaultForgingThresholds,
} from '../../../types/forgeThreshold';
import { t, getGlobalLanguage } from '../../../util/translation';
import { parseTooltipLine, statDiffSuffix } from '../../../components/tooltip/tooltipUtils';
import { removedRowSx } from '../../../components/tooltip/renderCombatStats';
import type { StatReward, ThresholdMode } from '../../../types/forgeThreshold';
import { physicalStatToIcon } from '../../../components/game/physicalStatIcons';
import {
  statBoonTextSx,
  statBoonModeSx,
  statBoonSectionSx,
  statBoonRowsSx,
  statBoonEffectsSx,
} from '../../../components/game/statBoonStyles';

const percentageStats = new Set([...percentageCombatStats, ...percentageCraftingStats]);

export function AwakeningPreview({
  stat,
  value,
  pathName,
  compare = false,
  currentPathName,
  activeOnly = false,
  showAuxiliary = !activeOnly,
  excludeAuxiliaryReferences = [],
  inlineStatTooltips = false,
  effectMode,
}: {
  stat: PhysicalStatistic;
  value: number;
  pathName?: string;
  compare?: boolean;
  currentPathName?: string;
  activeOnly?: boolean;
  showAuxiliary?: boolean;
  excludeAuxiliaryReferences?: readonly unknown[];
  inlineStatTooltips?: boolean;
  effectMode?: 'combat' | 'crafting';
}) {
  const theme = useTheme();
  const { getPlayerCombatEntity, getPlayerCraftingEntity } = usePlayerCombatEntities();
  const thresholds = forgedStats[stat].thresholds ?? defaultForgingThresholds;
  const combatMajorIncrement = pathName && forgedStats[stat].paths[pathName]?.combatMajorIncrement;
  const { currentMinor, currentMajor } = getThresholds(value, thresholds);
  const minorTier = Math.max(0, currentMinor);
  const majorTier = Math.max(0, currentMajor);
  const combat = getThresholdCombatBuff(stat, 'minor', minorTier, pathName);
  const crafting = getThresholdCraftingBuff(stat, 'minor', minorTier, pathName);
  const names = { ...combatStatToName, ...craftingStatToName };
  const changing = compare && pathName !== currentPathName;
  const comparableWithBase = (name: string | undefined, combatMode: boolean) => {
    if (name === undefined) return true;
    const comparison = forgedStats[stat].paths[name]?.compareWithBase;
    return typeof comparison === 'boolean'
      ? comparison
      : comparison?.[combatMode ? 'combat' : 'crafting'] === true;
  };
  const sameMajorMechanics = (combatMode: boolean) =>
    comparableWithBase(pathName, combatMode) && comparableWithBase(currentPathName, combatMode);
  const rewardValue = (reward: StatReward) =>
    getMinorRewardValue(reward, minorTier + 1) * (reward.increment.stat ? 100 : 1);
  const rewardIsPercentage = (reward: StatReward) =>
    Boolean(reward.increment.stat) || percentageStats.has(reward.stat);
  const rewardText = (reward: StatReward, combatMode: boolean) =>
    t(rewardIsPercentage(reward) ? '<num>{value}%</num> {stat}' : '<num>{value}</num> {stat}', {
      value: rewardValue(reward).toLocaleString(getGlobalLanguage(), {
        maximumFractionDigits: 2,
        signDisplay: 'always',
      }),
      stat: t(names[reward.stat], {}, combatMode ? 'combatStat' : 'craftingStat'),
    });
  const withInlineStatReferences = (
    content: ReactNode,
    combatReferences: readonly unknown[],
    craftingReferences: readonly unknown[],
  ) => {
    if (!inlineStatTooltips) return content;
    return (
      <ReferencedStatTooltipTrigger combat={combatReferences} crafting={craftingReferences}>
        <Box>{content}</Box>
      </ReferencedStatTooltipTrigger>
    );
  };
  const major = (combatMode: boolean, previous = false, diff = false) => {
    const combatBuff = getThresholdCombatBuff(
      stat,
      'major',
      majorTier,
      previous ? currentPathName : pathName,
    ).buff;
    const craftingBuff = getThresholdCraftingBuff(
      stat,
      'major',
      majorTier,
      previous ? currentPathName : pathName,
    ).buff;
    const otherCombatBuff =
      diff ? getThresholdCombatBuff(stat, 'major', majorTier, currentPathName).buff : undefined;
    const otherCraftingBuff =
      diff ? getThresholdCraftingBuff(stat, 'major', majorTier, currentPathName).buff : undefined;
    const content = combatMode ? (
      <BuffTooltip
        contentOnly
        previewDescription
        hideAuxiliary={!showAuxiliary || previous}
        alreadyCreated={new Set([...combatStatistics, ...craftingStatistics])}
        buff={combatBuff}
        otherBuff={otherCombatBuff}
        entity={getPlayerCombatEntity()}
      />
    ) : (
      <CraftingBuffTooltip
        contentOnly
        previewDescription
        hideAuxiliary={!showAuxiliary || previous}
        alreadyCreated={new Set([...combatStatistics, ...craftingStatistics])}
        buff={craftingBuff}
        otherBuff={otherCraftingBuff}
        entity={getPlayerCraftingEntity()}
        recipe={defaultRecipeStats}
        progressState={defaultProgressState}
      />
    );
    return withInlineStatReferences(
      content,
      combatMode ? [combatBuff, ...(otherCombatBuff ? [otherCombatBuff] : [])] : [],
      combatMode ? [] : [craftingBuff, ...(otherCraftingBuff ? [otherCraftingBuff] : [])],
    );
  };
  const StatIcon = physicalStatToIcon[stat];
  const shownPaths = [pathName];
  const combatReferences = shownPaths.flatMap((path) => [
    ...(!activeOnly ? [getThresholdCombatBuff(stat, 'minor', minorTier, path)] : []),
    ...(!activeOnly || value >= thresholds.major.at
      ? [getThresholdCombatBuff(stat, 'major', majorTier, path).buff]
      : []),
  ]);
  const craftingReferences = shownPaths.flatMap((path) => [
    ...(!activeOnly ? [getThresholdCraftingBuff(stat, 'minor', minorTier, path)] : []),
    ...(!activeOnly || value >= thresholds.major.at
      ? [getThresholdCraftingBuff(stat, 'major', majorTier, path).buff]
      : []),
  ]);
  const thresholdModes: ThresholdMode[] = ['minor', 'major'];
  const modes = [
    {
      label: 'In Combat',
      combatMode: true,
      reward: combat,
      previous: getThresholdCombatBuff(stat, 'minor', minorTier, currentPathName),
    },
    {
      label: 'In Crafting',
      combatMode: false,
      reward: crafting,
      previous: getThresholdCraftingBuff(stat, 'minor', minorTier, currentPathName),
    },
  ];
  const visibleModes = modes.filter(
    ({ combatMode }) => !effectMode || combatMode === (effectMode === 'combat'),
  );
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: activeOnly ? 0 : 1.25,
        mt: activeOnly ? 0 : 1.25,
      }}
    >
      {showAuxiliary && (
        <ReferencedStatTooltips
          combat={combatReferences}
          crafting={craftingReferences}
          excludeReferences={excludeAuxiliaryReferences}
        />
      )}
      {thresholdModes
        .filter((mode) => !activeOnly || (mode === 'major' && value >= thresholds[mode].at))
        .map((mode) => (
          <Box
            key={mode}
            sx={{
              ...(activeOnly ? {} : statBoonSectionSx),
            }}
          >
            {!activeOnly && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                  mb: 0.5,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '105%',
                    fontWeight: 600,
                    color: value >= thresholds[mode].at ? 'gold' : 'text.secondary',
                  }}
                >
                  {t(
                    pathName && forgedStats[stat].paths[pathName]?.tierNames
                      ? getForgedPathDisplayName(
                          forgedStats[stat].paths[pathName],
                          thresholds[mode].at,
                          thresholds,
                        )
                      : mode === 'minor'
                        ? 'Minor benefit'
                        : 'Major benefit',
                  )}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    fontSize: '100%',
                    color: value >= thresholds[mode].at ? 'success.light' : 'text.secondary',
                  }}
                >
                  {t('Unlocked at {value}', { value: thresholds[mode].at })}
                  <StatIcon
                    pathName={pathName}
                    sx={{
                      width: 24,
                      height: 24,
                      flexShrink: 0,
                      filter:
                        theme.palette.mode === 'light'
                          ? 'brightness(0.4) saturate(1.5)'
                          : undefined,
                    }}
                  />
                  {(mode === 'minor' ? currentMinor : currentMajor) > 0 &&
                    t('×{multiplier}', {
                      multiplier: (mode === 'minor' ? currentMinor : currentMajor) + 1,
                    })}
                </Box>
              </Box>
            )}
            <Box sx={activeOnly ? { display: 'flex', flexDirection: 'column' } : statBoonRowsSx}>
              {visibleModes.map(({ label, combatMode, reward, previous }) => (
                <Box key={label} sx={{ display: 'contents' }}>
                  {!activeOnly && <Typography sx={statBoonModeSx}>{t(label)}</Typography>}
                  <Box
                    sx={
                      activeOnly
                        ? {
                            typography: 'body1',
                            '& .MuiTypography-root': {
                              fontSize: 'inherit',
                              fontWeight: 'inherit',
                              lineHeight: 'inherit',
                            },
                          }
                        : statBoonEffectsSx
                    }
                  >
                    {mode === 'minor' ? (
                      changing &&
                      (reward.stat !== previous.stat ||
                        reward.increment.stat !== previous.increment.stat) ? (
                        <>
                          {withInlineStatReferences(
                            <Typography sx={removedRowSx}>
                              <s>{parseTooltipLine(rewardText(previous, combatMode))}</s>
                            </Typography>,
                            combatMode ? [previous] : [],
                            combatMode ? [] : [previous],
                          )}
                          {withInlineStatReferences(
                            <Typography sx={statBoonTextSx}>
                              {parseTooltipLine(rewardText(reward, combatMode))}
                            </Typography>,
                            combatMode ? [reward] : [],
                            combatMode ? [] : [reward],
                          )}
                        </>
                      ) : (
                        withInlineStatReferences(
                          <Typography sx={statBoonTextSx}>
                            {parseTooltipLine(rewardText(reward, combatMode))}
                            {changing &&
                              parseTooltipLine(
                                statDiffSuffix(
                                  rewardValue(reward),
                                  rewardValue(previous),
                                  rewardIsPercentage(reward),
                                ),
                              )}
                          </Typography>,
                          combatMode ? [reward] : [],
                          combatMode ? [] : [reward],
                        )
                      )
                    ) : changing && !sameMajorMechanics(combatMode) ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                        <Box sx={removedRowSx}>
                          <Box sx={{ textDecoration: 'line-through' }}>
                            {major(combatMode, true)}
                          </Box>
                        </Box>
                        {major(combatMode)}
                      </Box>
                    ) : (
                      major(combatMode, false, changing)
                    )}
                    {mode === 'major' && combatMode && !activeOnly && combatMajorIncrement && (
                      <Typography sx={statBoonTextSx}>
                        {t('{buffBenefit} every {interval} {stat} afterwards', {
                          buffBenefit: combatMajorIncrement,
                          interval: thresholds.major.interval,
                          stat: t(statToName[stat], {}, 'physicalStat'),
                        })}
                      </Typography>
                    )}
                    {mode === 'minor' &&
                      [
                        ...new Set([
                          ...(reward.additional ?? []).map((item) => item.stat),
                          ...(changing ? (previous.additional ?? []) : []).map((item) => item.stat),
                        ]),
                      ].map((stat) => {
                        const next = reward.additional?.find((item) => item.stat === stat);
                        const old = previous.additional?.find((item) => item.stat === stat);
                        return (
                          <Box key={stat}>
                            {changing && old && !next && (
                              withInlineStatReferences(
                                <Typography sx={removedRowSx}>
                                  <s>{parseTooltipLine(rewardText(old, combatMode))}</s>
                                </Typography>,
                                combatMode ? [old] : [],
                                combatMode ? [] : [old],
                              )
                            )}
                            {next && (
                              withInlineStatReferences(
                                <Typography sx={statBoonTextSx}>
                                  {parseTooltipLine(rewardText(next, combatMode))}
                                  {changing &&
                                    parseTooltipLine(
                                      statDiffSuffix(
                                        rewardValue(next),
                                        old ? rewardValue(old) : 0,
                                        rewardIsPercentage(next),
                                      ),
                                    )}
                                </Typography>,
                                combatMode ? [next] : [],
                                combatMode ? [] : [next],
                              )
                            )}
                          </Box>
                        );
                      })}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      {!activeOnly && (
        <Typography sx={{ fontSize: '100%', color: 'text.secondary', lineHeight: 1.4 }}>
          {thresholds.minor.interval === thresholds.major.interval
            ? t('Thresholds repeat every {interval} stat points.', {
                interval: thresholds.minor.interval,
              })
            : t(
                'Minor benefits repeat every {minor} stat points. Major benefits repeat every {major} stat points.',
                { minor: thresholds.minor.interval, major: thresholds.major.interval },
              )}
        </Typography>
      )}
    </Box>
  );
}
