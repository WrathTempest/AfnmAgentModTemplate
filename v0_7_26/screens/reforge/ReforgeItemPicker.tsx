import { Box } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { ItemPicker } from '../../components/game/ItemPicker';
import type { Item, PlayerEntity } from '../../types';
import type { SoundEffectName } from '../../types/audio';
import type { ReforgeItemSource } from '../../types/reforge';
import { t } from '../../util/translation';
import { collectEquippedItems } from './equippedItemUtils';

interface ReforgeItemPickerProps {
  id: string;
  title: string;
  noValidMessage: string;
  isValid: (item: Item) => boolean;
  player: PlayerEntity;
  onSelect: (item: Item, source: ReforgeItemSource) => void;
  onClose: () => void;
  playSfx: (sfx: SoundEffectName) => void;
}

export const ReforgeItemPicker: React.FC<ReforgeItemPickerProps> = ({
  id,
  title,
  noValidMessage,
  isValid,
  player,
  onSelect,
  onClose,
  playSfx,
}) => {
  const handleSelect = (item: Item, source: ReforgeItemSource = 'inventory') => {
    onSelect(item, source);
    onClose();
    playSfx('Confirm');
  };

  const equippedItems = collectEquippedItems(player, isValid, (item) =>
    handleSelect(item, 'equipped'),
  );

  return (
    <GameDialog
      id={id}
      onClose={onClose}
      closeSfx="BuildingLeave"
      width="lg"
      height="60vh"
      title={t(title)}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          pt: 2,
          flexGrow: 1,
          gap: 1,
          mr: 3,
          ml: 3,
          mb: 3,
          overflowY: 'auto',
        }}
      >
        <ItemPicker
          isValid={isValid}
          onClick={handleSelect}
          noValidMessage={noValidMessage}
          additionalItems={
            equippedItems.length > 0
              ? [{ categoryName: t('Equipped'), items: equippedItems }]
              : undefined
          }
        />
      </Box>
    </GameDialog>
  );
};
