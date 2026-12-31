import { Enchantment } from '../../../types';
import {
  pillRecoveryCauldronEnchants,
  pillRecoveryEnchants,
} from './pillRecovery';

export const brewersEnchantments: Enchantment[] = [
  ...pillRecoveryEnchants,
  ...pillRecoveryCauldronEnchants,
];