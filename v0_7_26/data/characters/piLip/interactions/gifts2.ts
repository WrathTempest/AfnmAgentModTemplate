import { GiftCharacterInteraction } from '../../../../types/character';
import {
  ragingQiCauldronMap,
  ragingQiCauldronPlusMap,
  ragingQiCauldronSMap,
} from '../../../items/cauldron/ragingQiCauldron';
import { lesserFlashBloom } from '../../../items/material/flashBloom';
import {
  craftedIntensityPillMap,
  craftedIntensityPillPlusMap,
  craftedIntensityPillSMap,
  intensityPillMap,
  mysticIntensityPillMap,
} from '../../../items/pills/craftingPills/intensityPill';
import {
  poolPillMap,
  poolPillPlusMap,
  poolPillSMap,
} from '../../../items/pills/craftingPills/poolPill';
import { piLipCraftingBonus2 } from '../piLipFlags';
import { oceanNephrite } from '../../../items/material/nephrite';
import { resonatingSilver } from '../../../items/material/resonatingSilver';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts2: GiftCharacterInteraction[] = [
  createGiftInteraction(
    poolPillMap.meridianOpening.name,
    3,
    1,
    1,
    piLipCraftingBonus2,
    poolPillPlusMap.meridianOpening.name,
    poolPillSMap.meridianOpening.name,
  ),
  createGiftInteraction(
    ragingQiCauldronMap.meridianOpening.name,
    1,
    1,
    1,
    piLipCraftingBonus2,
    ragingQiCauldronPlusMap.meridianOpening.name,
    ragingQiCauldronSMap.meridianOpening.name,
  ),
  createGiftInteraction(lesserFlashBloom.name, 5, 1),
  createGiftInteraction(
    intensityPillMap.meridianOpening.name,
    5,
    1,
    1,
    piLipCraftingBonus2,
    craftedIntensityPillMap.meridianOpening.name,
    craftedIntensityPillSMap.meridianOpening.name,
    [craftedIntensityPillPlusMap.meridianOpening.name],
    [mysticIntensityPillMap.meridianOpening.name],
  ),
  createGiftInteraction(oceanNephrite.name, 3, 1, 1, piLipCraftingBonus2),
  createGiftInteraction(resonatingSilver.name, 3, 1, 1, piLipCraftingBonus2),
];
