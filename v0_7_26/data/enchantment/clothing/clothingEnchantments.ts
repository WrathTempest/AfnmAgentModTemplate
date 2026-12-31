import { attunedEnchantments } from './attuned';
import { charismaEnchantments } from './charisma';
import { deflectingEnchantments } from './deflecting';
import { dropletRestoreEnchantments } from './dropletRestore';
import { elementBoostEnchantments } from './elementBoost';
import { envelopedEnchantments } from './enveloped';
import { invigoratingEnchantments } from './fueling';
import { greedyEnchantments } from './greedy';
import { infusingEnchantments } from './infusing';
import { pinpointEnchantments } from './pinpoint';
import { protectiveEnchantments } from './protective';
import { regenerativeEnchantments } from './regenerative';
import { seepingShieldEnchantments } from './seepingShield';
import { violentEnchantments } from './violent';

export const clothingEnchantments = [
  ...attunedEnchantments,
  ...charismaEnchantments,
  ...elementBoostEnchantments,
  ...violentEnchantments,
  ...protectiveEnchantments,
  ...greedyEnchantments,
  ...pinpointEnchantments,
  ...deflectingEnchantments,
  ...envelopedEnchantments,
  ...infusingEnchantments,
  ...dropletRestoreEnchantments,
  ...invigoratingEnchantments,
  ...regenerativeEnchantments,
  ...seepingShieldEnchantments,
];
