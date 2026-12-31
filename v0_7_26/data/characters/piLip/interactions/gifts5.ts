import { GiftCharacterInteraction } from '../../../../types/character';
import {
  ragingQiCauldronMap,
  ragingQiCauldronPlusMap,
  ragingQiCauldronSMap,
} from '../../../items/cauldron/ragingQiCauldron';
import { fleshweavingSprout } from '../../../items/material/fleshweavingSprout';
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
import { piLipCraftingBonus5 } from '../piLipFlags';
import {
  aegisDistillation,
  fleshweavingDistillation,
  furyDistillation,
} from '../../../items/material/distillations';
import { eonGlass } from '../../../items/material/eonGlass';
import { aegisLeaf } from '../../../items/material/aegisLeaf';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts5: GiftCharacterInteraction[] = [
  createGiftInteraction(
    poolPillMap.pillarCreation.name,
    3,
    1,
    1,
    piLipCraftingBonus5,
    poolPillPlusMap.pillarCreation.name,
    poolPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(
    ragingQiCauldronMap.pillarCreation.name,
    1,
    1,
    1,
    piLipCraftingBonus5,
    ragingQiCauldronPlusMap.pillarCreation.name,
    ragingQiCauldronSMap.pillarCreation.name,
  ),
  createGiftInteraction(fleshweavingSprout.name, 5, 1),
  createGiftInteraction(
    intensityPillMap.pillarCreation.name,
    5,
    1,
    1,
    piLipCraftingBonus5,
    craftedIntensityPillMap.pillarCreation.name,
    craftedIntensityPillSMap.pillarCreation.name,
    [craftedIntensityPillPlusMap.pillarCreation.name],
    [mysticIntensityPillMap.pillarCreation.name],
  ),
  createGiftInteraction(aegisLeaf.name, 5, 1, 1, piLipCraftingBonus5),
  createGiftInteraction(eonGlass.name, 5, 1, 1, piLipCraftingBonus5),
  createGiftInteraction(aegisDistillation.name, 3, 1, 1, piLipCraftingBonus5),
  createGiftInteraction(fleshweavingDistillation.name, 3, 1, 1, piLipCraftingBonus5),
  createGiftInteraction(furyDistillation.name, 5, 1, 1, piLipCraftingBonus5),
];
