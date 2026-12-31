import { chargedEnchantments } from './charged';
import { delicateEnchantments } from './delicate';
import { empoweredMastersEnchantments } from './empoweredMasters';
import { forcefulEnchantments } from './forceful';
import { mastersEnchantments } from './masters';
import { overchargedEnchantments } from './overcharged';
import { overchargedMaxEnchantments } from './overchargedMax';
import { perfectionistEnchantments } from './perfectionists';
import { producersEnchantments } from './producers';
import { refinersEnchantments } from './refiners';

export const cauldronEnchantments = [
  ...chargedEnchantments,
  ...delicateEnchantments,
  ...forcefulEnchantments,
  ...overchargedEnchantments,
  ...mastersEnchantments,
  ...producersEnchantments,
  ...refinersEnchantments,
  ...empoweredMastersEnchantments,
  ...overchargedMaxEnchantments,
  ...perfectionistEnchantments,
];
