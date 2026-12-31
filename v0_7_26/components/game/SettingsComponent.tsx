import { Box, Divider, TextField, Typography } from '@mui/material';
import { useContext, useState } from 'react';
import { ClearSaveContext } from '../contexts/saves/SaveRouterData';
import { GameButton } from '../mui/GameButton';
import { usePlaySfx } from '../audio/usePlaySfx';
import { OptionsComponent } from './OptionsComponent';
import { useAnalytics } from '../hooks/analytics/AnalyticsContext';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { SaveBackupContext } from '../contexts/saves/SaveBackupContext';
import { t } from '../../util/translation';

interface SettingsComponentProps {
  playerComponent: React.FC;
}

export const SettingsComponent: React.FC<SettingsComponentProps> = ({ playerComponent }) => {
  const clearSave = useContext(ClearSaveContext);
  const saveBackup = useContext(SaveBackupContext);
  const player = useSelector((state: RootState) => state.player.player);
  const calendar = useSelector((state: RootState) => state.calendar);
  const analytics = useAnalytics();
  const playSfx = usePlaySfx();

  const [customSaveName, setCustomSaveName] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<string>('');

  const handleManualSave = () => {
    const saveName =
      customSaveName.trim() || `manual_${new Date().toISOString().replace(/[:.]/g, '-')}`;
    try {
      saveBackup.doSave(saveName + '.json');
      setSaveStatus(t('Saved: {saveName}', { saveName }));
      setCustomSaveName('');
      playSfx('Confirm');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch {
      setSaveStatus(t('Save failed'));
      playSfx('Failed');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        mt: 1,
        overflowY: 'auto',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <OptionsComponent playerComponent={playerComponent} />

        <Divider />

        <Box
          sx={{
            m: 2,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
              mb: 1,
            }}
          >
            {t('Manual Save')}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              mb: 2,
              opacity: 0.7,
            }}
          >
            {t("Create a custom backup save in your character's backup folder")}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
            }}
          >
            <TextField
              size="small"
              placeholder={t('Save name (optional)')}
              value={customSaveName}
              onChange={(e) => setCustomSaveName(e.target.value)}
              sx={{
                flexGrow: 1,
                '& .MuiOutlinedInput-root': {
                  color: 'text.primary',
                  '& fieldset': {
                    borderColor: 'text.secondary',
                  },
                  '&:hover fieldset': {
                    borderColor: 'text.primary',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'gold',
                  },
                },
                '& .MuiInputBase-input::placeholder': {
                  color: 'text.secondary',
                  opacity: 0.7,
                },
              }}
            />
            <GameButton onClick={handleManualSave}>{t('Save Now')}</GameButton>
          </Box>
          {saveStatus && (
            <Typography
              sx={{
                color: saveStatus.includes('failed') ? 'error.main' : 'success.main',
                fontSize: '90%',
                mt: 1,
              }}
            >
              {saveStatus}
            </Typography>
          )}
        </Box>

        <GameButton
          sx={{ m: 2, mt: 0 }}
          onClick={() => {
            clearSave.clearSave();
            playSfx('Confirm');
            analytics.addDesignEvent(['exit_game'], {
              age: player.socialStats.age + calendar.month / 12,
              realm: player.realm + ' ' + player.realmProgress,
            });
          }}
        >
          {t('Back to Main Menu')}
        </GameButton>
      </Box>
    </Box>
  );
};
