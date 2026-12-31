import { burningEnchantments } from './burning';
import { controlledEnchantments } from './controlled';
import { tightBurnEnchantments } from './tightBurn';
import { warmingEnchantments } from './warming';
import { wideBurnEnchantments } from './wideBurn';

export const flameEnchantments = [
  ...burningEnchantments,
  ...controlledEnchantments,
  ...tightBurnEnchantments,
  ...warmingEnchantments,
  ...wideBurnEnchantments,
];
