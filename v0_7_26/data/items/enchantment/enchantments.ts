import { Enchantment, EnchantmentItem, ItemKind } from '../../../types/item';
import { realmToTier } from '../../../types/realm';
import { enchantments } from '../../enchantment/enchantments';
import { tr } from '../../../util/translation';
import { getEnchantmentDisplayName } from '../../../util/getEnchantmentDisplayName';
import { Translatable } from '../../../types/translatable';

import icon from '../../../assets/item/enchantment/enchantment.png';
import artefact from '../../../assets/item/slots/artefactSlot.png';
import cauldron from '../../../assets/item/slots/cauldronSlot.png';
import clothing from '../../../assets/item/slots/clothingSlot.png';
import flame from '../../../assets/item/slots/flameSlot.png';
import mount from '../../../assets/item/slots/mountSlot.png';
import talisman from '../../../assets/item/slots/talismanSlot.png';
import art from '../../../assets/item/slots/artSlot.png';
import { rarityToNameOnly } from '../../../types/rarity';

const getIcon = (kind: ItemKind): string => {
  switch (kind) {
    case 'artefact':
      return artefact;
    case 'mount':
      return mount;
    case 'clothing':
      return clothing;
    case 'talisman':
      return talisman;
    case 'cauldron':
      return cauldron;
    case 'flame':
      return flame;
    case 'condensation_art':
      return art;
    case 'recipe':
    case 'enchantment':
    case 'technique':
    case 'material':
    case 'treasure':
    case 'battle_treasure':
    case 'breakthrough':
    case 'pill':
    case 'recuperation':
    case 'fruit':
    case 'elixir':
    case 'flare':
    case 'action':
    case 'transport_seal':
    case 'mystical_key':
    case 'formation':
    case 'pillar_shard':
    case 'trophy':
    case 'blueprint':
    case 'concoction':
    case 'consumable':
    case 'attunement_gem':
    case 'misc':
    case 'token':
    case 'upgrade':
    case 'reagent':
    case 'life_essence':
    case 'device':
    case 'ore_extractor':
    case 'manual':
    case 'pillar_pattern':
    case 'local_map':
      return icon;
  }
};

export const enchantmentToItemName = (e: Enchantment): string => {
  return `${rarityToNameOnly[e.rarity]} ${e.name} (${realmToTier[e.realm]})`;
};

const getEnchantmentDescription = (e: Enchantment): Translatable => {
  // Compose the full enchantment name using the same template as the item displayName,
  // so translators can control the rarity/name/tier order in one place and the
  // description will always match the title.
  const vars = { name: getEnchantmentDisplayName(e) };
  switch (e.itemKind) {
    case 'clothing':
      return tr('Can be used to apply the {name} enchantment to clothing.', vars);
    case 'talisman':
      return tr('Can be used to apply the {name} enchantment to a talisman.', vars);
    case 'artefact':
      return tr('Can be used to apply the {name} enchantment to an artefact.', vars);
    case 'mount':
      return tr('Can be used to apply the {name} enchantment to a mount.', vars);
    case 'cauldron':
      return tr('Can be used to apply the {name} enchantment to a cauldron.', vars);
    case 'flame':
      return tr('Can be used to apply the {name} enchantment to a flame.', vars);
    case 'condensation_art':
      return tr('Can be used to apply the {name} enchantment to a condensation art.', vars);
    default:
      return tr('Can be used to apply the {name} enchantment to an item.', vars);
  }
};

export const enchantmentItems: EnchantmentItem[] = enchantments.map((e) => ({
  kind: 'enchantment',
  targetKind: e.itemKind,
  enchantmentKind: e.kind,
  name: enchantmentToItemName(e),
  displayName: getEnchantmentDisplayName(e),
  description: getEnchantmentDescription(e),
  icon: getIcon(e.itemKind),
  rarity: e.rarity,
  realm: e.realm,
  stacks: 1,
}));
