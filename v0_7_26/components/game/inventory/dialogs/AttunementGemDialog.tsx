import { getGemEquipmentSlots } from '../../../../util/getGemEquipmentSlots';
import { Box, Divider, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../store';
import type { Item, ItemDesc } from '../../../../types/item';
import { changeAttunementGem } from '../../../../util/changeAttunementGem';
import { canSocketAttunementGem, type GemEquipmentSlot } from '../../../../util/attunementGems';
import { getFullItem } from '../../../../util/getFullItem';
import { t } from '../../../../util/translation';
import { GameDialog } from '../../GameDialog';
import { GameTooltip } from '../../../tooltip/GameTooltip';
import { ItemTooltip } from '../../../tooltip/ItemTooltip';
import ItemComponent from '../../ItemComponent';
import { usePlayerCombatEntities } from '../../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../hooks/usePlayerCraftingEntities';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { AttunementGemPicker } from './AttunementGemPicker';
import { ItemPicker } from '../../ItemPicker';

export const AttunementGemDialog = ({
  gem,
  equipment,
  slot,
  onClose,
}: {
  gem?: Item;
  equipment?: Item;
  slot?: GemEquipmentSlot;
  onClose: () => void;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const [error, setError] = useState(false);
  const apply = (target: ItemDesc, selectedGem: ItemDesc, targetSlot?: GemEquipmentSlot) => {
    if (
      dispatch(changeAttunementGem(target, { gem: selectedGem, slot: targetSlot }))
    ) {
      playSfx('Confirm');
      onClose();
    } else setError(true);
  };
  const equipped = getGemEquipmentSlots(player);
  const displayedItem = equipment ?? gem;
  if (!displayedItem) return null;
  return (
    <GameDialog id="attunement-gem" showBackdrop onClose={onClose}>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <GameTooltip provider={() => <ItemTooltip item={displayedItem} entity={getPlayerCombatEntity()} craftingEntity={getPlayerCraftingEntity()} player={player} equipped={undefined} />}>
          <Box><ItemComponent item={{ ...displayedItem, stacks: 1 }} equipped={false} /></Box>
        </GameTooltip>
        <Typography sx={{ fontSize: '200%', fontWeight: 600, ml: 4, alignSelf: 'center' }}>
          {equipment ? t('Attune {item_name}', { item_name: t(equipment.displayName ?? equipment.name) }) : t('Apply Attunement Gem')}
        </Typography>
      </Box>
      <Divider sx={{ my: 4 }} />
      <Typography sx={{ textAlign: 'center' }}>
        {t(equipment ? 'Select an attunement gem to apply. The gem is consumed and replaces any existing attunements.' : 'Select equipment to attune. The gem is consumed and replaces any existing attunements.')}
      </Typography>
      <Divider sx={{ my: 4 }} />
      {error && (
        <Typography color="error">
          {t('The item is no longer available or cannot accept this gem.')}
        </Typography>
      )}
      <Box sx={{ my: 2, display: 'flex', flexGrow: 1, minHeight: 0 }}>
        {equipment ? (
          <AttunementGemPicker
            equipment={equipment}
            onClick={(item) => apply(equipment, item, slot)}
          />
        ) : gem ? (
          <ItemPicker
            isValid={(item) => canSocketAttunementGem(item, gem)}
            onClick={(item) => apply(item, gem)}
            noValidMessage="No equipment available to attune"
            additionalItems={[
              {
                categoryName: t('Equipped'),
                items: equipped.flatMap((entry) => {
                  if (!entry.item) return [];
                  const item = getFullItem(entry.item);
                  return canSocketAttunementGem(item, gem)
                    ? [{ item, onClick: () => apply(item, gem, entry.slot) }]
                    : [];
                }),
              },
            ]}
          />
        ) : null}
      </Box>
    </GameDialog>
  );
};
