import { useTheme } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
import { useContext, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { questMap } from '../../data/quests/quests';
import type { AppDispatch, RootState } from '../../store';
import {
  getFocusedQuest,
  getQuestCurrentStepIndex,
  getQuestPrimaryStepProgress,
  setFocusedQuest,
} from '../../store/slices/questSlice';
import { t } from '../../util/translation';
import { useGameFlags } from '../hooks/useGameFlags';
import { QuestStepItem } from './QuestStepList';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import { IsDebugContext } from '../contexts/isDebug/IsDebugContext';
import { UIVisibilityContext } from '../contexts/uiVisibility/uiVisibilityContext';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';

/** Keep focus current even on screens that do not render the player panel. */
export const QuestFocusSync: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const quests = useSelector((state: RootState) => state.quests);
  const calendar = useSelector((state: RootState) => state.calendar);
  const { flags } = useGameFlags();
  const focusedQuest = getFocusedQuest(quests, flags, calendar);

  useEffect(() => {
    if (focusedQuest !== quests.focusedQuest) {
      dispatch(setFocusedQuest(focusedQuest));
    }
  }, [dispatch, focusedQuest, quests.focusedQuest]);

  return null;
};

export const QuestTracker: React.FC<{ onOpenJournal: () => void }> = ({ onOpenJournal }) => {
  const dynamicStyleTheme = useTheme();

  const { hideBugReportButton } = useContext(GameSettings);
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const { hideUI } = useContext(UIVisibilityContext);
  const hasCornerButton = !hideBugReportButton || (!hideUI && (isDebug || isDebugOverride));
  const quests = useSelector((state: RootState) => state.quests);
  const calendar = useSelector((state: RootState) => state.calendar);
  const { flags } = useGameFlags();
  const focusedQuest = getFocusedQuest(quests, flags, calendar);
  const progress = quests.quests.find((quest) => quest.name === focusedQuest);
  const gameDataFlags = useSelector((state: RootState) => state.gameData.flags);
  if (!progress) return null;

  const quest = questMap[progress.name];
  const index = getQuestCurrentStepIndex(progress, flags);
  const step = quest?.steps[index];
  if (!quest || !step) return null;
  const progressBar = step.kind === 'condition' ? step.progressBar : undefined;
  const objectiveProgress =
    progressBar && progressBar.target > 0
      ? {
          current: Math.max(0, Math.min(progressBar.target, gameDataFlags[progressBar.flag] ?? 0)),
          total: progressBar.target,
        }
      : getQuestPrimaryStepProgress(progress, flags);

  return createPortal(
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '130%',
              fontWeight: 600,
            }}
          >
            {t(quest.displayName ?? quest.name)}
          </Typography>
          <QuestStepItem
            step={step}
            index={index}
            currentStepIndex={index}
            questProgress={progress}
            compact
            wrap
          />
        </GameTooltipBox>
      )}
    >
      <Box
        component="aside"
        data-controller-ignore
        aria-label={t('Current quest')}
        sx={{
          position: 'fixed',
          top: 8,
          width: 530,
          pointerEvents: 'auto',
          px: 1,
          py: 0.5,
          color: '#f4e4bc',
          borderRadius: '5px',
          background: 'linear-gradient(90deg, rgba(0, 0, 0, 0.6) 60%, transparent)',
          textShadow: '0 1px 2px #000, 0 0 4px #000',
        }}
        style={{
          zIndex: dynamicStyleTheme.zIndex.modal - 1,
          left: hasCornerButton ? 68 : 12,
          maxWidth: `calc(100vw - ${hasCornerButton ? 80 : 24}px)`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Typography
            component="span"
            role="link"
            tabIndex={0}
            aria-label={t('Open quest in journal')}
            onClick={onOpenJournal}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                onOpenJournal();
              }
            }}
            sx={{
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '100%',
              fontWeight: 600,
              lineHeight: 1.2,
              color: '#dfc780',
              pointerEvents: 'auto',
              cursor: 'pointer',
              '&:hover, &:focus-visible': {
                color: '#fff0bc',
                textDecoration: 'underline',
              },
            }}
          >
            {t(quest.displayName ?? quest.name)}
          </Typography>
          {objectiveProgress && (
            <>
              {progressBar && (
                <Box
                  role="progressbar"
                  aria-label={t('Quest progress')}
                  aria-valuemin={0}
                  aria-valuemax={objectiveProgress.total}
                  aria-valuenow={objectiveProgress.current}
                  sx={{
                    width: 80,
                    height: 3,
                    flexShrink: 0,
                    borderRadius: '2px',
                    overflow: 'hidden',
                    backgroundColor: 'rgba(244, 228, 188, 0.2)',
                  }}
                >
                  <Box
                    sx={{ height: '100%', backgroundColor: '#c8920a' }}
                    style={{
                      width: `${(objectiveProgress.current / objectiveProgress.total) * 100}%`,
                    }}
                  />
                </Box>
              )}
              <Typography
                component="span"
                sx={{
                  fontSize: '90%',
                  lineHeight: 1.2,
                  flexShrink: 0,
                  pointerEvents: 'none',
                }}
              >
                {objectiveProgress.current}/{objectiveProgress.total}
              </Typography>
            </>
          )}
        </Box>
        <Box
          className="quest-tracker-objective"
          sx={{
            '& > p': {
              mt: 0.25,
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            },
          }}
        >
          <QuestStepItem
            step={step}
            index={index}
            currentStepIndex={index}
            questProgress={progress}
            showProgressBar={false}
            compact
            wrap
          />
        </Box>
      </Box>
    </GameTooltip>,
    document.body,
  );
};
