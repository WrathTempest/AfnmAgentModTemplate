import React from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { completeGiveItem } from '../../store/slices/event/eventSlice';
import useEventData from './useEventData';
import { Typography, Divider } from '@mui/material';
import { ItemPicker } from '../../components/game/ItemPicker';
import { t } from '../../util/translation';

const EventGiveItemComponent: React.FC = () => {
  const { dispatch, currentStep } = useEventData();

  if (currentStep?.kind !== 'giveItem') {
    return null;
  }

  return (
    <GameDialog
      id="event-give-item"
      width="lg"
      onClose={() => {
        dispatch(completeGiveItem(''));
      }}
    >
      <Typography
        sx={{
          textAlign: "center",
          mt: 4,
          fontSize: "120%"
        }}>
        {t(currentStep.description)}
      </Typography>
      <Divider sx={{ my: 4 }} />
      <ItemPicker
        isValid={(e) => currentStep.itemNames.includes(e.name)}
        onClick={(e) => {
          dispatch(completeGiveItem(e.name));
        }}
        noValidMessage={t('No valid items')}
        additionalItems={[]}
      />
    </GameDialog>
  );
};

export default EventGiveItemComponent;
