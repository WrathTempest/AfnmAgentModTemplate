import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import { completeStudyItem } from '../../store/slices/event/eventSlice';
import useEventData from './useEventData';
import { Typography, Divider } from '@mui/material';
import { AdditionalPickerItem, ItemPicker } from '../../components/game/ItemPicker';
import { t } from '../../util/translation';
import type { RootState } from '../../store';
import { getFullItem } from '../../util/getFullItem';
import { getItemKey } from '../../util/itemMatching';
import { getItemMinStacks } from '../../util/isItemInEquipmentLoadout';
import { lanternFestivalRobe } from '../../data/items/clothing/lanternFestivalRobe';
import { unknownItem } from '../../data/items/unknownItem';

const EventStudyItemComponent: React.FC = () => {
  const { dispatch, currentStep } = useEventData();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const favourited = inventory.favoritedItems ?? [];

  const additionalItems = useMemo<AdditionalPickerItem[]>(() => {
    // The Lantern Festival Robe has no quality augment, so it is listed separately
    // and treated as a pillar-creation garment for study.
    const owned = inventory.items.find((e) => e.name === lanternFestivalRobe.name);
    if (!owned) {
      return [];
    }
    if (
      favourited.includes(getItemKey(owned)) ||
      owned.stacks <= getItemMinStacks(owned, player.storedEquipmentLoadouts)
    ) {
      return [];
    }
    return [
      {
        item: getFullItem(owned),
        onClick: () => dispatch(completeStudyItem(getFullItem(owned))),
      },
    ];
  }, [dispatch, favourited, inventory.items, player.storedEquipmentLoadouts]);

  if (currentStep?.kind !== 'studyItem') {
    return null;
  }

  return (
    <GameDialog
      id="event-study-item"
      width="lg"
      onClose={() => {
        dispatch(completeStudyItem(null));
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
        isValid={(e) =>
          e.name !== unknownItem.name &&
          e.kind === 'clothing' &&
          (e.harmonyAugment?.quality ?? 0) > 0 &&
          !favourited.includes(getItemKey(e)) &&
          e.stacks > getItemMinStacks(e, player.storedEquipmentLoadouts)
        }
        noValidMessage={t('No clothing to study')}
        onClick={(e) => {
          dispatch(completeStudyItem(e));
        }}
        additionalItems={[
          {
            categoryName: t('Treasure', undefined, 'itemCategory'),
            items: additionalItems,
          },
        ]}
      />
    </GameDialog>
  );
};

export default EventStudyItemComponent;
