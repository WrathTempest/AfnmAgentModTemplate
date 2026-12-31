import { auroraEnchantments } from './aurora';
import { balancedEnchantments } from './balanced';
import { charismaEnchantments } from './charisma';
import { masteryEnchantments } from './mastery';
import { pureMasteryEnchantments } from './pureMastery';
import { soaringEnchantments } from './pureSpeed';
import { speedEnchantments } from './speed';

export const mountEnchantments = [
  ...speedEnchantments,
  ...charismaEnchantments,
  ...masteryEnchantments,
  ...balancedEnchantments,
  ...auroraEnchantments,
  ...soaringEnchantments,
  ...pureMasteryEnchantments,
];
