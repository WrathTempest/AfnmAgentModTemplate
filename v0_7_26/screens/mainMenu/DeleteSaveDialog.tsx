import { Box, Typography } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { modHooksRegistry } from '../../mod/modHooks';
import type { Save } from '../../types/mod';
import { t } from '../../util/translation';
import { deriveForenameSurname } from './saveUtils';

interface DeleteSaveDialogProps {
  save: Save;
  onClose: () => void;
  onDeleted: (dbName: string) => void;
}

export const DeleteSaveDialog: React.FC<DeleteSaveDialogProps> = ({ save, onClose, onDeleted }) => {
  const playSfx = usePlaySfx();

  return (
    <GameDialog
      id="main-menu-delete-save"
      showBackdrop
      width="md"
      height="50vh"
      onClose={onClose}
      title={t('Delete Save')}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
          }}
        >
          {t('Are you sure you want to delete this save?')}
        </Typography>
        <Typography
          sx={{
            textAlign: 'center',
          }}
        >
          {t('It cannot be recovered once it has been deleted')}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 3,
          }}
        >
          <GameButton
            sx={{ color: '#ff9c9c' }}
            onClick={async () => {
              // Call onDeleteCharacter hooks before the save is deleted
              const onDeleteCharacterHooks = modHooksRegistry.getHooks().onDeleteCharacter;
              for (const interceptor of onDeleteCharacterHooks) {
                interceptor(save);
              }
              if (window.myFS?.deleteSave) {
                await window.myFS.deleteSave(save.dbName);
              }
              // Also delete the backup folder so the character is truly gone
              if (window.myFS?.deleteBackupFolder) {
                const { forename, surname } = deriveForenameSurname(save);
                if (forename) {
                  let backupFolderName =
                    forename + (surname ? '_' + surname : '') + '_' + save.createdAt;
                  backupFolderName = backupFolderName.replace(/[/\\?%*:|"<>]/g, '-');
                  await window.myFS.deleteBackupFolder(backupFolderName);
                }
              }
              onDeleted(save.dbName);
              playSfx('Cancel');
            }}
          >
            {t('Delete')}
          </GameButton>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <GameButton
            onClick={() => {
              onClose();
              playSfx('Cancel');
            }}
          >
            {t('Cancel')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
