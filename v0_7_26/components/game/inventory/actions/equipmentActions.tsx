import {
  equipArtefact,
  equipCauldron,
  equipClothing,
  equipFlame,
  equipMount,
  equipTalisman,
} from '../../../../util/equipUtils';
import type { ItemActionContext, ItemActionResult } from '../itemAction';
import type { InventoryActionButton } from '../../../../types/inventoryActions';
import { ItemKind } from '../../../../types/item';
import { getFullItem } from '../../../../util/getFullItem';
import { t } from '../../../../util/translation';

const hasValidEnchantmentInInventory = (context: ItemActionContext, kind: ItemKind): boolean => {
  return context.inventory.items.some((entry) => {
    const full = getFullItem(entry);
    return full.kind === 'enchantment' && full.targetKind === kind;
  });
};

const buildEquipmentGroups = (
  context: ItemActionContext,
  buttons: InventoryActionButton[],
): ItemActionResult => {
  const { setDoEnchantItem, setClicked, playSfx } = context;

  const groups: ItemActionResult['groups'] = [];

  if (buttons.length > 0) {
    groups.push({
      id: 'main',
      buttons,
    });
  }

  if (hasValidEnchantmentInInventory(context, context.item.kind as ItemKind)) {
    groups.push({
      id: 'enchantment',
      buttons: [
        {
          key: 'enchant',
          label: t('Enchant'),
          onClick: () => {
            playSfx('OpenEquip');
            setDoEnchantItem?.(true);
            setClicked(false);
          },
        },
      ],
    });
  }

  return { groups };
};

const makeEquipButton = (
  key: string,
  onEquip: () => void,
  context: ItemActionContext,
): InventoryActionButton => {
  const { setClicked, playSfx } = context;
  return {
    key,
    label: t('Equip'),
    onClick: () => {
      onEquip();
      playSfx('Equip');
      setClicked(false);
    },
  };
};

export const handleClothingActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch } = context;

  if (item.kind !== 'clothing') {
    return { groups: [] };
  }

  return buildEquipmentGroups(context, [
    makeEquipButton('equip', () => equipClothing(item, player, dispatch), context),
  ]);
};

export const handleCauldronActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch } = context;

  if (item.kind !== 'cauldron') {
    return { groups: [] };
  }

  return buildEquipmentGroups(context, [
    makeEquipButton('equip', () => equipCauldron(item, player, dispatch, false, context.breakthrough, context.characters), context),
  ]);
};

export const handleFlameActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch } = context;

  if (item.kind !== 'flame') {
    return { groups: [] };
  }

  return buildEquipmentGroups(context, [
    makeEquipButton('equip', () => equipFlame(item, player, dispatch, false, context.breakthrough, context.characters), context),
  ]);
};

export const handleMountActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch } = context;

  if (item.kind !== 'mount') {
    return { groups: [] };
  }

  return buildEquipmentGroups(context, [
    makeEquipButton('equip', () => equipMount(item, player, dispatch), context),
  ]);
};

export const handleArtefactActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch } = context;

  if (item.kind !== 'artefact') {
    return { groups: [] };
  }

  return buildEquipmentGroups(context, [
    makeEquipButton('equip', () => equipArtefact(item, 0, player, dispatch), context),
  ]);
};

export const handleTalismanActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch } = context;

  if (item.kind !== 'talisman') {
    return { groups: [] };
  }

  return buildEquipmentGroups(context, [
    makeEquipButton('equip', () => equipTalisman(item, 0, player, dispatch), context),
  ]);
};
