import { barrierEnchantments } from './barrier';
import { cloudEnchantments } from './cloudEnchant';
import { consideredEnchantments } from './considered';
import { corruptionEnchantments } from './corruptionEnchant';
import { dawnEnchantments } from './dawn';
import { deadlyFocusEnchantments } from './deadlyFocus';
import { dropletBarrierEnchantments } from './dropletBarrier';
import { dropletRestoreEnchantments } from './dropletRestore';
import { eclipticEnchantments } from './ecliptic';
import { elementFocusEnchantments } from './elementFocus';
import { empoweringEnchantments } from './empowering';
import { fatalFloraEnchantments } from './fatalFloraEnchant';
import { flowEnchantments } from './flowEnchant';
import { fragrantEnchantments } from './fragrantEnchant';
import { metallicEnchantments } from './metalEnchant';
import { turtleEnchantments } from './protective';
import { recklessEnchantments } from './reckless';
import { rippleForceEnchantments } from './rippleForceEnchant';
import { twilightEnchantments } from './twilight';
import { wildEnchantments } from './wild';

export const talismanEnchantments = [
  ...elementFocusEnchantments,
  ...turtleEnchantments,
  ...recklessEnchantments,
  ...wildEnchantments,
  ...consideredEnchantments,
  ...flowEnchantments,
  ...cloudEnchantments,
  ...fragrantEnchantments,
  ...metallicEnchantments,
  ...twilightEnchantments,
  ...rippleForceEnchantments,
  ...corruptionEnchantments,
  ...dawnEnchantments,
  ...deadlyFocusEnchantments,
  ...dropletRestoreEnchantments,
  ...fatalFloraEnchantments,
  ...barrierEnchantments,
  ...eclipticEnchantments,
  ...dropletBarrierEnchantments,
  ...empoweringEnchantments,
];
