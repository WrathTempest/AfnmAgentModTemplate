import { Box, Typography } from '@mui/material';
import { useDispatch } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import type { AppDispatch } from '../../store';
import { leaveAuction } from '../../store/slices/auctionSlice';
import { t } from '../../util/translation';

interface LeavePromptDialogProps {
  onClose: () => void;
}

export const LeavePromptDialog: React.FC<LeavePromptDialogProps> = ({ onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  return (
    <GameDialog id="auction-leave-prompt" showBackdrop width="sm" height="20vh" onClose={onClose}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: '150%',
            fontWeight: 600,
            textAlign: 'center',
          }}
        >
          {t('Leave Auction?')}
        </Typography>
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {t('You will receive all items that you have purchased.')}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
            zIndex: 2,
          }}
        >
          <GameButton
            onClick={() => {
              onClose();
              playSfx('DialogClose');
            }}
          >
            {t('Cancel')}
          </GameButton>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <GameButton
            sx={{ color: '#fc7e7e' }}
            onClick={() => {
              dispatch(leaveAuction());
              playSfx('Cancel');
            }}
          >
            {t('Leave')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
