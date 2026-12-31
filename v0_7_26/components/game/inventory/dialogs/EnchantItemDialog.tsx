import { addMetric } from '../../../../util/playerMetrics';
import { recordItemUse } from '../../../../util/activityMetrics';
import { getCorruptionName } from '../../../../util/itemCorruption';
import { Box, Divider, Typography } from '@mui/material';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../store';
import { removeItem, addItem, toggleFavoriteItem } from '../../../../store/slices/inventorySlice';
import { getItemKey } from '../../../../util/itemMatching';
import { usePlayerCombatEntities } from '../../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../hooks/usePlayerCraftingEntities';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { GameDialog } from '../../GameDialog';
import { GameTooltip } from '../../../tooltip/GameTooltip';
import { ItemTooltip } from '../../../tooltip/ItemTooltip';
import ItemComponent from '../../ItemComponent';
import { ItemPicker } from '../../ItemPicker';
import { EnchantmentDesc, Item } from '../../../../types/item';
import { t } from '../../../../util/translation';

interface EnchantItemDialogProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  // When provided, called with the chosen enchantment instead of the default
  // inventory-replacement behaviour. The caller is responsible for re-equipping
  // / updating the source of the item; the dialog still consumes the enchantment
  // item from inventory.
  onApply?: (enchantment: EnchantmentDesc) => void;
}

export const EnchantItemDialog: React.FC<EnchantItemDialogProps> = ({
  item,
  isOpen,
  onClose,
  onApply,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const playerState = getPlayerCombatEntity();
  const dispatch = useDispatch<AppDispatch>();

  if (!isOpen) {
    return null;
  }

  return (
    <GameDialog id="enchant-item-view" showBackdrop onClose={onClose}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={item}
              equipped={undefined}
              entity={playerState}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box>
            <ItemComponent item={{ ...item, stacks: 1 }} equipped={false} />
          </Box>
        </GameTooltip>
        <Typography
          sx={{
            fontSize: '200%',
            fontWeight: 600,
            ml: 4,
            alignSelf: 'center',
          }}
        >
          {t('Enchant {item_name}', { item_name: item.name })}
        </Typography>
      </Box>
      <Divider sx={{ my: 4 }} />
      <Typography
        sx={{
          textAlign: 'center',
        }}
      >
        {t(
          'Please select an enchantment to apply. If the item is already enchanted, the existing enchantment will be overwritten.',
        )}
      </Typography>
      <Divider sx={{ my: 4 }} />
      <ItemPicker
        isValid={(e) => e.kind === 'enchantment' && e.targetKind === item.kind}
        onClick={(e) => {
          if (e.kind !== 'enchantment') return;

          const newEnchantment: EnchantmentDesc = {
            kind: e.enchantmentKind,
            rarity: e.rarity,
          };

          const oldKey = getItemKey(item);
          const newKey = getItemKey({ ...item, enchantment: newEnchantment });
          const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);

          dispatch(removeItem({ ...e, stacks: 1 }));
          recordItemUse(e);

          if (onApply) {
            onApply(newEnchantment);
          } else {
            dispatch(removeItem({ ...item, stacks: 1 }));
            dispatch(
              addItem({
                name: item.name,
                stacks: 1,
                enchantment: newEnchantment,
                harmonyAugment: item.harmonyAugment,
                attunements: item.attunements,
                corruption: getCorruptionName(item.corruption),
                hiddenPotential: item.hiddenPotential,
              }),
            );
          }

          if (wasFavorited && newKey !== oldKey) {
            dispatch(toggleFavoriteItem(newKey));
          }

          addMetric('enchantmentsApplied/' + e.name);
          playSfx('Confirm');
          onClose();
        }}
        noValidMessage="No valid enchantments to apply"
      />
    </GameDialog>
  );
};
