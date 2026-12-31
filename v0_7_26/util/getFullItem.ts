import { getCorruptionName } from './itemCorruption';
import { corruptionMap } from '../data/items/corruptions';
import { cloneDeep } from 'lodash';
import { enchantmentMap } from '../data/enchantment/enchantments';
import { itemMap } from '../data/items/items';
import { unknownItem } from '../data/items/unknownItem';
import { Item, ItemDesc } from '../types/item';
import { TechniqueElement } from '../types/element';
import { techniqueMap } from '../data/techniques/techniques';
import { roomMap } from '../data/house/rooms';
import { blueprints } from '../data/items/blueprints/blueprints';
import { craftingTechniqueMap } from '../data/crafting/allActions';
import { manualsMap } from '../data/manuals/manuals';
import { applyHarmonyAugment } from './harmonyAugment';
import { t, tr } from './translation';

export const getFullItem = (desc: ItemDesc | undefined): Item => {
  let itemEntry: Item = itemMap[desc?.name ?? ''];

  if (!itemEntry) {
    // Attempt to find from generated items

    // Try as a technique first
    const asTechnique = techniqueMap[desc?.name ?? ''];
    if (asTechnique) {
      const techniqueType = asTechnique.type;
      // Origin techniques carry every school; fall back to 'none' so the
      // single-element item view doesn't pretend it's just one.
      const itemElement: TechniqueElement =
        techniqueType === 'origin' || techniqueType === undefined
          ? 'none'
          : Array.isArray(techniqueType)
            ? (techniqueType[0] ?? 'none')
            : techniqueType;
      itemEntry = {
        subKind: 'technique',
        technique: asTechnique.name,
        kind: 'technique',
        name: asTechnique.name,
        element: itemElement,
        description: t("The knowledge of how to perform the '{asTechnique_name}' technique.", {
          asTechnique_name: asTechnique.name,
        }),
        icon: asTechnique.icon,
        stacks: 1,
        rarity: 'mundane',
        realm: asTechnique.realm!,
      };
    }

    const asManual = manualsMap[desc?.name ?? ''];
    if (asManual) {
      itemEntry = {
        kind: 'manual',
        name: asManual.name,
        displayName: asManual.displayName,
        description: asManual.description,
        icon: asManual.icon,
        stacks: 1,
        rarity: asManual.rarity,
        realm: asManual.realm,
        valueTier: asManual.valueTier,
        style: asManual.style,
        highlightTechnique: asManual.highlightTechnique,
      };
    }

    const asRoom = roomMap[desc?.name ?? ''];
    if (asRoom) {
      itemEntry = {
        kind: 'blueprint',
        name: 'Blueprint: ' + asRoom.name,
        displayName: tr('Blueprint: {roomName}', { roomName: asRoom.displayName ?? asRoom.name }),
        description: asRoom.description,
        icon: blueprints[0].icon,
        room: asRoom,
        stacks: 1,
        rarity: asRoom.rarity,
        realm: asRoom.realm,
        valueTier: asRoom.valueTier,
      };
    }

    const asCraftingTechnique = craftingTechniqueMap[desc?.name ?? ''];
    if (asCraftingTechnique) {
      itemEntry = {
        technique: asCraftingTechnique.name,
        kind: 'action',
        name: asCraftingTechnique.name,
        description: t(
          "The knowledge of how to perform the '{asCraftingTechnique_name}' crafting action.",
          { asCraftingTechnique_name: asCraftingTechnique.name },
        ),
        icon: asCraftingTechnique.icon,
        stacks: 1,
        rarity: 'mundane',
        realm: asCraftingTechnique.realm,
      };
    }
  }

  if (!itemEntry) {
    itemEntry = {
      ...unknownItem,
      description: desc ? JSON.stringify(desc) : unknownItem.description,
    };
  }

  const baseItem = cloneDeep(itemEntry);
  if (desc?.corruption === null) {
    baseItem.corruption = null;
  } else if (desc?.corruption) {
    const name = getCorruptionName(desc.corruption);
    baseItem.corruption = name ? corruptionMap[name] : undefined;
  }
  baseItem.attunements = cloneDeep(desc?.attunements);

  // The harmony augment is always explicit: crafted items carry the chosen
  // harmony, dropped items have one rolled when they enter the inventory. There
  // is no fallback harmony. Quality lives on the augment; there is no separate
  // legacy quality field on the built item.
  baseItem.harmonyAugment = desc?.harmonyAugment;
  if (baseItem.harmonyAugment) {
    applyHarmonyAugment(baseItem);
  }

  baseItem.hiddenPotential = desc?.hiddenPotential;
  baseItem.stacks = desc?.stacks ?? 1;
  baseItem.enchantment = desc?.enchantment
    ? enchantmentMap[itemEntry.kind + '_' + desc.enchantment.kind + '_' + desc.enchantment.rarity]
    : undefined;

  return baseItem;
};
