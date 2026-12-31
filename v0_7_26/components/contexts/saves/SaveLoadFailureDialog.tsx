import { Box, Typography } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import React, { useState } from 'react';
import { getAnalyticsService } from '../../hooks/analytics/AnalyticsService';
import type { BugReportQueueRequest } from '../../../types/electron';
import { getStickyValue } from '../../../util/stickyState';
import { t } from '../../../util/translation';
import { GameButton } from '../../mui/GameButton';
import { GameDialog } from '../../game/GameDialog';
import type { SaveLoadFailureReport } from '../bugReport/BugReportContext';
import { useToast } from '../../game/useToast';

interface SaveLoadFailureDialogProps {
  failure: SaveLoadFailureReport;
  onClose: () => void;
  onQueued: () => void;
}

/** Explains a failed save load and lets the player submit the raw save for diagnosis. */
export const SaveLoadFailureDialog: React.FC<SaveLoadFailureDialogProps> = ({
  failure,
  onClose,
  onQueued,
}) => {
  const { showToast } = useToast();
  const [sending, setSending] = useState(false);

  const reportFailure = async (): Promise<void> => {
    if (sending) return;
    if (!window.bugReportAPI) {
      showToast(t('Feedback is unavailable in this build.'), 4000, 'error');
      return;
    }

    setSending(true);
    let screenshot: Uint8Array | null = null;
    try {
      screenshot = await window.bugReportAPI.captureScreenshot();
    } catch (error) {
      console.warn('Failed to capture save-load failure screenshot:', error);
    }

    const reportContext = getAnalyticsService()?.getReportContext();
    const request: BugReportQueueRequest = {
      screenshot,
      screenshotExt: 'jpg',
      stateJson: failure.saveData ?? null,
      meta: {
        timestamp: Date.now(),
        category: 'crash',
        screen: 'menu',
        description: `Automatic save-load failure for "${failure.saveName}".\n\nReason: ${failure.error.message}`,
        language: getStickyValue<string>('GameLanguage', 'en'),
        characterId: reportContext?.characterId ?? 'unknown',
        sessionId: reportContext?.sessionId ?? 'unknown',
        postToDiscord: false,
      },
    };

    try {
      const queued = (await window.bugReportAPI.queueReport(request)) !== null;
      if (queued) {
        onQueued();
        onClose();
      } else {
        showToast(t('Feedback could not be saved. Please try again.'), 5000, 'error');
      }
    } catch (error) {
      console.error('Failed to queue save-load failure report:', error);
      showToast(t('Feedback could not be saved. Please try again.'), 5000, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <GameDialog
      id="save-load-failure-dialog"
      onClose={onClose}
      showBackdrop
      width="sm"
      title={t('Save could not be loaded')}
      keybindingPriority={1000}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          px: 3,
          py: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1,
          }}
        >
          <WarningAmberIcon sx={{ color: '#d4af37', mt: 0.25 }} />
          <Typography>
            {t('The game returned to the main menu so your save is not overwritten.')}
          </Typography>
        </Box>
        <Box
          sx={{
            p: 1.5,
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: 1,
            background: 'rgba(0, 0, 0, 0.25)',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
          <Typography
            sx={{
              fontSize: '90%',
              opacity: 0.8,
            }}
          >
            {t('Load failure reason')}
          </Typography>
          <Typography>{failure.error.message}</Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '90%',
            opacity: 0.75,
          }}
        >
          {t('Send a report to attach the save and this failure reason for investigation.')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1,
          }}
        >
          <GameButton onClick={onClose} disabled={sending}>
            {t('Close')}
          </GameButton>
          <GameButton onClick={() => void reportFailure()} disabled={sending} fancyBorder>
            {sending ? t('Sendingâ€¦') : t('Report')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
