import { Enchantment } from '../../types/item';
import { artefactEnchantments } from './artefact/artefactEnchantments';
import { brewersEnchantments } from './brewers/brewersEnchantments';
import { cauldronEnchantments } from './cauldron/cauldronEnchantments';
import { clothingEnchantments } from './clothing/clothingEnchantments';
import { condensationArtEnchantments } from './condensationArt/condensationArtEnchantments';
import { flameEnchantments } from './flame/flameEnchantments';
import { mineEnchantments } from './mine/mineEnchantments';
import { moEnchants } from './moEnchants/moEnchants';
import { mountEnchantments } from './mount/mountEnchantments';
import { talismanEnchantments } from './talisman/talismanEnchantments';

export const enchantments = [
  ...mountEnchantments,
  ...condensationArtEnchantments,
  ...clothingEnchantments,
  ...artefactEnchantments,
  ...talismanEnchantments,
  ...cauldronEnchantments,
  ...mineEnchantments,
  ...flameEnchantments,
  ...brewersEnchantments,
  ...moEnchants,
];

export const enchantmentMap: Record<string, Enchantment> = enchantments.reduce(function (map, obj) {
  map[obj.itemKind + '_' + obj.kind + '_' + obj.rarity] = obj;
  return map;
}, {});