import { attackEnchantments } from './attack';
import { balancedEnchantments } from './balanced';
import { barrierMitEnchantments } from './barrierMit';
import { boostEnchantments } from './boost';
import { charAtkEnchantments } from './chaAtk';
import { charMitEnchantments } from './chaMit';
import { charismaEnchantments } from './charisma';
import { defenseEnchantments } from './defense';
import { doubleEdgedEnchantments } from './doubleEdged';
import { dropletAttackEnchantments } from './dropletAttack';
import { dropletBarrierEnchantments } from './dropletBarrier';
import { enhancedBarrierEnchantments } from './enhancedBarrier';

export const artefactEnchantments = [
  ...charismaEnchantments,
  ...attackEnchantments,
  ...defenseEnchantments,
  ...balancedEnchantments,
  ...barrierMitEnchantments,
  ...charMitEnchantments,
  ...doubleEdgedEnchantments,
  ...charAtkEnchantments,
  ...enhancedBarrierEnchantments,
  ...boostEnchantments,
  ...dropletAttackEnchantments,
  ...dropletBarrierEnchantments,
];
