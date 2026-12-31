import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { QuestProgressState, QuestStep } from '../../types/quest';
import { useGameFlags } from '../hooks/useGameFlags';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { t } from '../../util/translation';
import { getKillCount } from '../../util/killTally';
import { hasCraftingRecipe } from '../../util/craftingRecipeRegistry';
import { MemoTitledBar } from '../../screens/crafting/TitledBar';
import { monthsUntilNextOccurrence } from '../../util/calendarSchedule';

interface QuestStepProps {
  step: QuestStep;
  index: number;
  currentStepIndex?: number;
  questProgress?: QuestProgressState;
  compact?: boolean;
  wrap?: boolean;
  previewMode?: boolean;
  showProgressBar?: boolean;
}

export const QuestStepItem: React.FC<QuestStepProps> = ({
  step,
  index,
  currentStepIndex,
  questProgress,
  compact = false,
  wrap = false,
  previewMode = false,
  showProgressBar = true,
}) => {
  const inventory = useSelector((state: RootState) => state.inventory);
  const gameData = useSelector((state: RootState) => state.gameData);
  const calendar = useSelector((state: RootState) => state.calendar);
  const { flags } = useGameFlags();

  const isComplete = currentStepIndex !== undefined && index < currentStepIndex;
  const isCurrent = currentStepIndex !== undefined && index === currentStepIndex;

  const hint =
    step.kind === 'collect' &&
    step.craftableHint &&
    [step.item, ...(step.alternates ?? [])].some(hasCraftingRecipe)
      ? step.craftableHint
      : step.hint;
  // A hint usually contains no flags or just one. Do not scan the entire save's
  // inventory and character flags for every quest row on each screen change.
  const replacedFlags = new Set<string>();
  const expandedHint = t(hint).replace(/\{([^{}]*)\}/g, (placeholder: string, key: string) => {
    if (replacedFlags.has(key) || !Object.prototype.propertyIsEnumerable.call(flags, key)) {
      return placeholder;
    }
    replacedFlags.add(key);
    return flags[key]?.toString() ?? '';
  });

  const getStepText = (): string => {
    switch (step.kind) {
      case 'collect': {
        let itemNum = inventory.items.find((e) => e.name === step.item)?.stacks ?? 0;
        if (step.alternates) {
          for (const item of step.alternates) {
            itemNum += inventory.items.find((e) => e.name === item)?.stacks ?? 0;
          }
        }
        return expandedHint.replace('{held}', '' + itemNum);
      }
      case 'flagValue': {
        const currentValue = gameData.flags[step.flag] ?? 0;
        return expandedHint
          .replace('{value}', '' + currentValue)
          .replace('{target}', '' + step.value);
      }
      case 'kill': {
        const kills = questProgress ? getKillCount(questProgress.killTally, step.enemy) : 0;
        return expandedHint.replace('{killed}', '' + kills);
      }
      case 'raid': {
        const raids = questProgress?.raidsComplete ?? 0;
        return expandedHint.replace('{completed}', '' + raids);
      }
      case 'expedition': {
        const completed = questProgress?.expeditionsComplete?.[index] ?? 0;
        return expandedHint
          .replace('{completed}', '' + completed)
          .replace('{target}', '' + step.amount);
      }
      default:
        return expandedHint;
    }
  };

  const fontSize = compact ? '100%' : '120%';

  // In preview mode, show all steps the same way (no completion styling)
  const showAsComplete = !previewMode && isComplete;
  const showAsCurrent = !previewMode && isCurrent;
  const progressBar = step.kind === 'condition' ? step.progressBar : undefined;
  const progressValue = progressBar
    ? Math.max(0, Math.min(progressBar.target, gameData.flags[progressBar.flag] ?? 0))
    : 0;
  const monthsUntilCalendarCountdown =
    !showAsComplete && step.kind === 'condition' && step.calendarCountdown
      ? monthsUntilNextOccurrence(calendar.year, calendar.month, step.calendarCountdown)
      : undefined;

  return (
    <>
      <Typography
        style={{
          textDecoration: showAsCurrent || previewMode ? undefined : 'underline',
          opacity: showAsComplete ? 0.6 : 1,
          whiteSpace: compact && !wrap ? 'nowrap' : undefined,
          overflow: compact && !wrap ? 'hidden' : undefined,
          textOverflow: compact && !wrap ? 'ellipsis' : undefined,
          fontSize: fontSize,
        }}
        sx={{
          mt: compact ? 0.5 : 1,
          textDecorationSkipInk: 'none',
          textUnderlineOffset: '-5px',
        }}
      >
        {previewMode && '• '}
        {parseTooltipLine(getStepText())}
      </Typography>
      {monthsUntilCalendarCountdown !== undefined && (
        <Typography
          sx={{
            mt: compact ? 0.25 : 0.5,
            color: 'text.secondary',
            fontSize: fontSize,
          }}
        >
          {t('{monthsRemaining} [[{monthsRemaining} | 1 : month | months]] remaining', {
            monthsRemaining: monthsUntilCalendarCountdown,
          })}
        </Typography>
      )}
      {showProgressBar && showAsCurrent && progressBar && progressBar.target > 0 && (
        <Box
          role="progressbar"
          aria-label={t('Quest progress')}
          aria-valuemin={0}
          aria-valuemax={progressBar.target}
          aria-valuenow={progressValue}
          sx={{ mt: 0.5, mb: 0.5, width: '100%', maxWidth: 400 }}
        >
          <MemoTitledBar
            contents={t('{current}/{target}', {
              current: progressValue,
              target: progressBar.target,
            })}
            percentage={(progressValue / progressBar.target) * 100}
            colour="#c8920a"
            height={compact ? '18px' : '22px'}
            dontAvoid
            noBorder
            tooltipDisabled
          />
        </Box>
      )}
    </>
  );
};

interface QuestStepListProps {
  steps: QuestStep[];
  currentStepIndex?: number;
  questProgress?: QuestProgressState;
  showAllSteps?: boolean;
  compact?: boolean;
  maxSteps?: number;
  previewMode?: boolean;
}

export const QuestStepList: React.FC<QuestStepListProps> = ({
  steps,
  currentStepIndex = 0,
  questProgress,
  showAllSteps = false,
  compact = false,
  maxSteps,
  previewMode = false,
}) => {
  const stepsToShow =
    showAllSteps || previewMode ? steps : steps.filter((_, i) => i <= currentStepIndex);
  const limitedSteps = maxSteps ? stepsToShow.slice(0, maxSteps) : stepsToShow;
  const hasMore = maxSteps && stepsToShow.length > maxSteps;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {limitedSteps.map((step, i) => (
        <QuestStepItem
          key={i}
          step={step}
          index={i}
          currentStepIndex={currentStepIndex}
          questProgress={questProgress}
          compact={compact}
          previewMode={previewMode}
        />
      ))}
      {hasMore && (
        <Typography
          style={{
            fontSize: compact ? '90%' : '100%',
          }}
          sx={{
            mt: 0.5,
            opacity: 0.6,
          }}
        >
          {t('... and {count} more', {
            count: stepsToShow.length - (maxSteps ?? 0),
          })}
        </Typography>
      )}
    </Box>
  );
};
