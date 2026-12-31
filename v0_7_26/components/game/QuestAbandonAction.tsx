import { Box, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { questMap } from '../../data/quests/quests';
import { tutorialComplete } from '../../data/quests/questFlags';
import type { AppDispatch } from '../../store';
import { abandonQuest, canAbandonQuest, getQuestCurrentStep } from '../../store/slices/questSlice';
import type { QuestProgressState } from '../../types/quest';
import { t } from '../../util/translation';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useGameFlags } from '../hooks/useGameFlags';
import { GameButton } from '../mui/GameButton';
import { GameDialog } from './GameDialog';

interface QuestAbandonActionProps {
  questProgress?: QuestProgressState;
  buttonSx?: SxProps<Theme>;
  onAbandon?: () => void;
}

export const QuestAbandonAction: React.FC<QuestAbandonActionProps> = ({
  questProgress,
  buttonSx,
  onAbandon,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (
    !questProgress ||
    !canAbandonQuest(questProgress, flags) ||
    getQuestCurrentStep(questProgress, flags)?.kind === 'missionHall'
  ) {
    return null;
  }

  const quest = questMap[questProgress.name];
  const isProject = Boolean(quest.abandonment);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <GameButton
          sx={buttonSx}
          disabled={!flags[tutorialComplete]}
          onClick={() => {
            setConfirmOpen(true);
            playSfx('ChangeTab');
          }}
        >
          {isProject ? t('Cancel project') : t('Abandon Mission')}
        </GameButton>
      </Box>
      {confirmOpen && (
        <GameDialog
          id="quest-abandon-confirm"
          showBackdrop
          width="xs"
          height="30vh"
          onClose={() => setConfirmOpen(false)}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, p: 2 }}>
            <Typography sx={{ fontSize: '150%', fontWeight: 600, textAlign: 'center' }}>
              {isProject
                ? t('Cancel {questName}?', { questName: t(quest.displayName ?? quest.name) })
                : t('Abandon {questName}?', { questName: t(quest.displayName ?? quest.name) })}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Box sx={{ display: 'flex' }}>
              <GameButton
                onClick={() => {
                  setConfirmOpen(false);
                  playSfx('DialogClose');
                }}
              >
                {isProject ? t('Keep project') : t('Cancel')}
              </GameButton>
              <Box sx={{ flexGrow: 1 }} />
              <GameButton
                sx={{ color: '#fc7e7e' }}
                onClick={() => {
                  dispatch(abandonQuest(quest.name));
                  setConfirmOpen(false);
                  onAbandon?.();
                  playSfx('Cancel');
                }}
              >
                {isProject ? t('Cancel project') : t('Abandon')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
