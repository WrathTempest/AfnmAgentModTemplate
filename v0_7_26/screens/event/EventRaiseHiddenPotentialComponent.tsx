import React from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { completeRaiseHiddenPotential } from '../../store/slices/event/eventSlice';
import useEventData from './useEventData';
import { Typography, Divider } from '@mui/material';
import { ItemPicker } from '../../components/game/ItemPicker';
import { t } from '../../util/translation';
import { unknownItem } from '../../data/items/unknownItem';
import { collectEquippedItems } from '../reforge/equippedItemUtils';
import type { Item } from '../../types/item';

const EventRaiseHiddenPotentialComponent: React.FC = () => {
  const { dispatch, player, currentStep } = useEventData();

  if (currentStep?.kind !== 'raiseHiddenPotential') {
    return null;
  }

  const maxStars = currentStep.maxStars;

  const isValid = (e: Item) =>
    e.name !== unknownItem.name &&
    (Boolean(e.harmonyAugment?.quality) || Boolean(e.hiddenPotential));

  const isDisabled = (e: Item) =>
    (e.harmonyAugment?.quality ?? 0) + (e.hiddenPotential ?? 0) >= maxStars;

  const handleSelect = (e: Item) => {
    dispatch(completeRaiseHiddenPotential(e));
  };

  const equippedItems = collectEquippedItems(player, isValid, handleSelect);

  return (
    <GameDialog
      id="event-raise-hidden-potential"
      width="lg"
      onClose={() => {
        dispatch(completeRaiseHiddenPotential(null));
      }}
    >
      <Typography
        sx={{
          textAlign: 'center',
          mt: 4,
          fontSize: '120%',
        }}
      >
        {t(currentStep.description)}
      </Typography>
      <Divider sx={{ my: 4 }} />
      <ItemPicker
        isValid={isValid}
        isDisabled={isDisabled}
        disabledTooltip="This item is already at its maximum potential."
        noValidMessage={t('No valid items')}
        onClick={handleSelect}
        additionalItems={
          equippedItems.length > 0
            ? [{ categoryName: t('Equipped'), items: equippedItems }]
            : undefined
        }
      />
    </GameDialog>
  );
};

export default EventRaiseHiddenPotentialComponent;
