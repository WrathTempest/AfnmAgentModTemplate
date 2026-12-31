import { GiftCharacterInteraction } from '../../../../types/character';
import {
  simplifiedInsertionCauldronMap,
  simplifiedInsertionCauldronPlusMap,
  simplifiedInsertionCauldronSMap,
} from '../../../items/cauldron/simplifiedInsertionCauldron';
import {
  craftedControlPillMap,
  craftedControlPillPlusMap,
  craftedControlPillSMap,
  controlPillMap,
  mysticControlPillMap,
} from '../../../items/pills/craftingPills/controlPill';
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
import { piLipCraftingBonus1 } from '../piLipFlags';
import { createGiftInteraction } from '../utils/createGiftInteraction';
import { spiritCoreMap } from '../../../items/material/spiritCore';

export const gifts1: GiftCharacterInteraction[] = [
  createGiftInteraction(
    poolPillMap.bodyForging.name,
    3,
    1,
    1,
    piLipCraftingBonus1,
    poolPillPlusMap.bodyForging.name,
    poolPillSMap.bodyForging.name,
  ),
  createGiftInteraction(
    simplifiedInsertionCauldronMap.bodyForging.name,
    1,
    1,
    1,
    piLipCraftingBonus1,
    simplifiedInsertionCauldronPlusMap.bodyForging.name,
    simplifiedInsertionCauldronSMap.bodyForging.name,
  ),
  createGiftInteraction(
    controlPillMap.bodyForging.name,
    5,
    1,
    1,
    piLipCraftingBonus1,
    craftedControlPillMap.bodyForging.name,
    craftedControlPillSMap.bodyForging.name,
    [craftedControlPillPlusMap.bodyForging.name],
    [mysticControlPillMap.bodyForging.name],
  ),
  createGiftInteraction(
    intensityPillMap.bodyForging.name,
    5,
    1,
    1,
    piLipCraftingBonus1,
    craftedIntensityPillMap.bodyForging.name,
    craftedIntensityPillSMap.bodyForging.name,
    [craftedIntensityPillPlusMap.bodyForging.name],
    [mysticIntensityPillMap.bodyForging.name],
  ),
  createGiftInteraction(spiritCoreMap.bodyForging.name, 1, 1, 1, piLipCraftingBonus1),
];
