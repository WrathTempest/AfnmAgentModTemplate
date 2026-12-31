import React from 'react';
import { Avatar, Box, Typography } from '@mui/material';
import { GroupOffOutlined } from '@mui/icons-material';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { Character } from '../../../types/character';
import { t } from '../../../util/translation';
import { getCharacterVisuals } from '../../../util/getCharacterVisuals';
import { useGameFlags } from '../../hooks/useGameFlags';

interface LeavePartyConfirmDialogProps {
  /** The character the player is being asked to leave. */
  character: Character;
  /** Cooldown in months before the player can ask again. */
  cooldownMonths: number;
  onConfirm: () => void;
  onClose: () => void;
}

export const LeavePartyConfirmDialog: React.FC<LeavePartyConfirmDialogProps> = ({
  character,
  onConfirm,
  onClose,
}) => {
  const { flags } = useGameFlags();
  const portrait = getCharacterVisuals(character, flags).portrait;

  return (
    <GameDialog id="leave-party-confirm" showBackdrop onClose={onClose} width="sm" height="50vh">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          flexGrow: 1,
          p: 3,
          gap: 2
        }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mt: 3
          }}>
          <Avatar
            src={portrait}
            sx={{
              width: 72,
              height: 72,
              border: '3px solid #d4af37',
              boxShadow: '0 0 12px rgba(212, 175, 55, 0.4)',
            }}
          />
          <GroupOffOutlined sx={{ fontSize: 40, color: '#d4af37' }} />
        </Box>

        <Box sx={{
          flexGrow: 1
        }} />

        <Typography
          sx={{
            fontSize: "160%",
            fontWeight: 600,
            textAlign: "center"
          }}>
          {t('Ask {characterName} to stop travelling with you?', {
            characterName: character.displayName ?? character.name,
          })}
        </Typography>

        <Box sx={{
          flexGrow: 1
        }} />

        <Box
          sx={{
            display: "flex",
            gap: 5,
            mt: 1
          }}>
          <GameButton
            fancyBorder
            onClick={() => {
              onConfirm();
              onClose();
            }}
            sx={{ minWidth: 140 }}
          >
            {t('Confirm')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
