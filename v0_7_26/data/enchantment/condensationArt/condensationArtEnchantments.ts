import { barrierBleedBigEnchantments } from './barrierBleedBig';
import { barrierBleedEnchantments } from './barrierBleedSmall';
import { beautifyingEnchantments } from './beautifying';
import { brilliantFlashEnchantments } from './brilliantFlash';
import { condensingEnchantments } from './condensing';
import { dropletBarrierEnchantments } from './dropletBarrier';
import { dropletBoostEnchantments } from './dropletBoost';
import { dropletCapacityEnchantments } from './dropletCapacity';
import { dropletRegenEnchantments } from './dropletRegen';
import { efficientProductionEnchantments } from './efficientProduction';
import { greaterStorageEnchantments } from './greaterStorage';
import { hastedQiEnchantments } from './hastedQi';
import { massiveDropletEnchantments } from './massiveDroplet';
import { masterfulQiEnchantments } from './masterfulQi';
import { overhealEnchantments } from './overheal';
import { trueQiEnchantments } from './trueQi';
import { yangFocusedEnchantments } from './yangFocused';
import { yinFocusedEnchantments } from './yinFocused';

export const condensationArtEnchantments = [
  ...dropletCapacityEnchantments,
  ...condensingEnchantments,
  ...efficientProductionEnchantments,
  ...beautifyingEnchantments,
  ...trueQiEnchantments,
  ...yangFocusedEnchantments,
  ...yinFocusedEnchantments,
  ...hastedQiEnchantments,
  ...greaterStorageEnchantments,
  ...brilliantFlashEnchantments,
  ...dropletRegenEnchantments,
  ...massiveDropletEnchantments,
  ...masterfulQiEnchantments,
  ...barrierBleedBigEnchantments,
  ...barrierBleedEnchantments,
  ...dropletBarrierEnchantments,
  ...dropletBoostEnchantments,
  ...overhealEnchantments,
];
