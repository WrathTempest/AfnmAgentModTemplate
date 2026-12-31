import React from 'react';
import { Box } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { fallenStarRaidButton } from '../../data/tutorial/tutorialIds';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store';
import { navigate } from '../../store/slices/screenSlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { t } from '../../util/translation';

interface RaidActionsProps {
  onRaidClick: () => void;
}

export const RaidActions: React.FC<RaidActionsProps> = ({ onRaidClick }) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const handleLeave = () => {
    dispatch(navigate('map'));
    playSfx('Cancel');
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        width: '100%',
        bottom: '100px',
        display: 'flex',
        justifyContent: 'center',
        p: 2,
        gap: 3,
      }}
    >
      <TutorialWrapper elementId={fallenStarRaidButton}>
        <GameButton
          keybinding="Enter"
          onClick={() => {
            dispatch(advanceTutorial(fallenStarRaidButton));
            onRaidClick();
            playSfx('Confirm');
          }}
          fancyBorder
          sx={{
            fontSize: '200%',
            fontWeight: 100,
            px: 6,
            py: 1,
          }}
        >
          {t('Raid')}
        </GameButton>
      </TutorialWrapper>

      <GameButton
        onClick={handleLeave}
        sx={{
          background: 'black',
          fontSize: '200%',
          fontWeight: 100,
          border: '5px solid darkgrey',
          px: 5,
          py: 1,
          '&:hover': {
            color: 'gold',
            border: '5px solid goldenrod',
            background: 'rgb(30,30,30)',
          },
        }}
      >
        {t('Leave')}
      </GameButton>
    </Box>
  );
};
