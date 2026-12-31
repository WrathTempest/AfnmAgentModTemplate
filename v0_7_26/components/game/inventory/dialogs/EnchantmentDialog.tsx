import { addMetric } from '../../../../util/playerMetrics';
import { recordItemUse } from '../../../../util/activityMetrics';
import { getEquippedFlames } from '../../../../util/equippedFlames';
import { getCorruptionName } from '../../../../util/itemCorruption';
import { Box, Divider, Typography } from '@mui/material';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../store';
import { removeItem, addItem, toggleFavoriteItem } from '../../../../store/slices/inventorySlice';
import { updateBreakthrough } from '../../../../store/slices/breakthroughSlice';
import { enchantmentMap } from '../../../../data/enchantment/enchantments';
import { getFullItem } from '../../../../util/getFullItem';
import { getItemKey } from '../../../../util/itemMatching';
import { usePlayerCombatEntities } from '../../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../hooks/usePlayerCraftingEntities';
import {
  equipArtefact,
  equipCauldron,
  equipClothing,
  equipFlame,
  equipMount,
  equipTalisman,
} from '../../../../util/equipUtils';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { GameDialog } from '../../GameDialog';
import { GameTooltip } from '../../../tooltip/GameTooltip';
import { ItemTooltip } from '../../../tooltip/ItemTooltip';
import ItemComponent from '../../ItemComponent';
import { AdditionalPickerItem, ItemPicker } from '../../ItemPicker';
import { Item, ItemDesc, EnchantmentDesc } from '../../../../types/item';
import { t } from '../../../../util/translation';

interface EnchantmentDialogProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
}

export const EnchantmentDialog: React.FC<EnchantmentDialogProps> = ({ item, isOpen, onClose }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const characters = useSelector((state: RootState) => state.characters);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const playerState = getPlayerCombatEntity();
  const dispatch = useDispatch<AppDispatch>();

  if (!isOpen || item.kind !== 'enchantment') {
    return null;
  }

  const consumeEnchantment = () => {
    dispatch(removeItem({ ...item, stacks: 1 }));
    recordItemUse(item);
    addMetric('enchantmentsApplied/' + item.name);
  };

  const preserveFavoriteAndClose = (
    equipItem: ItemDesc,
    newEnchantment: EnchantmentDesc,
    wasFavorited: boolean,
  ) => {
    if (wasFavorited) {
      dispatch(
        toggleFavoriteItem(
          getItemKey({
            ...equipItem,
            enchantment: { kind: newEnchantment.kind, rarity: newEnchantment.rarity },
          }),
        ),
      );
    }
    playSfx('Confirm');
    onClose();
  };

  let equippedItems: AdditionalPickerItem[] = [];
  if (player.clothing) {
    const equipItem = getFullItem(player.clothing);
    if (equipItem.kind === 'clothing') {
      const oldKey = getItemKey(equipItem);
      const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);
      equippedItems.push({
        item: equipItem,
        onClick: () => {
          consumeEnchantment();

          const newEnchantment =
            enchantmentMap[equipItem.kind + '_' + item.enchantmentKind + '_' + item.rarity];
          equipClothing(
            {
              ...equipItem,
              enchantment: newEnchantment,
            },
            player,
            dispatch,
            true,
          );

          preserveFavoriteAndClose(equipItem, newEnchantment, wasFavorited);
        },
      });
    }
  }
  for (let i = 0; i < player.artefacts.length; i++) {
    const artefact = player.artefacts[i];

    if (artefact) {
      const equipItem = getFullItem(artefact);
      if (equipItem.kind === 'artefact') {
        const oldKey = getItemKey(equipItem);
        const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);
        equippedItems.push({
          item: equipItem,
          onClick: () => {
            consumeEnchantment();

            const newEnchantment =
              enchantmentMap[equipItem.kind + '_' + item.enchantmentKind + '_' + item.rarity];
            equipArtefact(
              {
                ...equipItem,
                enchantment: newEnchantment,
              },
              i,
              player,
              dispatch,
              true,
            );

            preserveFavoriteAndClose(equipItem, newEnchantment, wasFavorited);
          },
        });
      }
    }
  }
  for (let i = 0; i < player.talismans.length; i++) {
    const talisman = player.talismans[i];

    if (talisman) {
      const equipItem = getFullItem(talisman);
      if (equipItem.kind === 'talisman') {
        const oldKey = getItemKey(equipItem);
        const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);
        equippedItems.push({
          item: equipItem,
          onClick: () => {
            consumeEnchantment();

            const newEnchantment =
              enchantmentMap[equipItem.kind + '_' + item.enchantmentKind + '_' + item.rarity];
            equipTalisman(
              {
                ...equipItem,
                enchantment: newEnchantment,
              },
              i,
              player,
              dispatch,
              true,
            );

            preserveFavoriteAndClose(equipItem, newEnchantment, wasFavorited);
          },
        });
      }
    }
  }
  if (player.cauldron) {
    const equipItem = getFullItem(player.cauldron);
    if (equipItem.kind === 'cauldron') {
      const oldKey = getItemKey(equipItem);
      const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);
      equippedItems.push({
        item: equipItem,
        onClick: () => {
          consumeEnchantment();

          const newEnchantment =
            enchantmentMap[equipItem.kind + '_' + item.enchantmentKind + '_' + item.rarity];
          equipCauldron(
            {
              ...equipItem,
              enchantment: newEnchantment,
            },
            player,
            dispatch,
            true,
          );

          preserveFavoriteAndClose(equipItem, newEnchantment, wasFavorited);
        },
      });
    }
  }
  for (const [index, flame] of getEquippedFlames(player).entries()) {
    if (!flame) continue;
    const equipItem = getFullItem(flame);
    if (equipItem.kind === 'flame') {
      const oldKey = getItemKey(equipItem);
      const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);
      equippedItems.push({
        item: equipItem,
        onClick: () => {
          consumeEnchantment();

          const newEnchantment =
            enchantmentMap[equipItem.kind + '_' + item.enchantmentKind + '_' + item.rarity];
          equipFlame(
            {
              ...equipItem,
              enchantment: newEnchantment,
            },
            player,
            dispatch,
            true,
            breakthrough,
            characters,
            index,
          );

          preserveFavoriteAndClose(equipItem, newEnchantment, wasFavorited);
        },
      });
    }
  }
  if (player.mount) {
    const equipItem = getFullItem(player.mount);
    if (equipItem.kind === 'mount') {
      const oldKey = getItemKey(equipItem);
      const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);
      equippedItems.push({
        item: equipItem,
        onClick: () => {
          consumeEnchantment();

          const newEnchantment =
            enchantmentMap[equipItem.kind + '_' + item.enchantmentKind + '_' + item.rarity];
          equipMount(
            {
              ...equipItem,
              enchantment: newEnchantment,
            },
            player,
            dispatch,
            true,
          );

          preserveFavoriteAndClose(equipItem, newEnchantment, wasFavorited);
        },
      });
    }
  }
  if (breakthrough.qiCondensation?.art) {
    equippedItems.push({
      item: getFullItem(breakthrough.qiCondensation?.art),
      onClick: () => {
        consumeEnchantment();

        const newBt = { ...breakthrough };
        newBt.qiCondensation = { ...newBt.qiCondensation };
        newBt.qiCondensation.art = {
          ...newBt.qiCondensation.art!,
          enchantment: { kind: item.enchantmentKind, rarity: item.rarity },
        };

        dispatch(updateBreakthrough(newBt));

        playSfx('Confirm');
        onClose();
      },
    });
  }

  equippedItems = equippedItems.filter((e) => e.item.kind === item.targetKind);

  return (
    <GameDialog id="enchantment-view" showBackdrop onClose={onClose}>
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
          {t('Apply {item_name} Enchantment', { item_name: item.name })}
        </Typography>
      </Box>
      <Divider sx={{ my: 4 }} />
      <Typography
        sx={{
          textAlign: 'center',
        }}
      >
        {t(
          'Please select an item to apply the enchantment to. If the item is already enchanted, the existing enchantment will be overwritten.',
        )}
      </Typography>
      <Divider sx={{ my: 4 }} />
      <ItemPicker
        isValid={(e) => e.kind === item.targetKind}
        onClick={(e) => {
          const oldKey = getItemKey(e);
          const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);

          dispatch(removeItem({ ...e, stacks: 1 }));
          consumeEnchantment();

          dispatch(
            addItem({
              name: e.name,
              stacks: 1,
              enchantment: { kind: item.enchantmentKind, rarity: item.rarity },
              harmonyAugment: e.harmonyAugment,
              attunements: e.attunements,
              corruption: getCorruptionName(e.corruption),
              hiddenPotential: e.hiddenPotential,
            }),
          );

          if (wasFavorited) {
            dispatch(
              toggleFavoriteItem(
                getItemKey({
                  ...e,
                  enchantment: { kind: item.enchantmentKind, rarity: item.rarity },
                }),
              ),
            );
          }

          playSfx('Confirm');
          onClose();
        }}
        noValidMessage="No valid items to enchant"
        additionalItems={
          equippedItems.length > 0
            ? [{ categoryName: 'Equipped', items: equippedItems }]
            : undefined
        }
      />
    </GameDialog>
  );
};
