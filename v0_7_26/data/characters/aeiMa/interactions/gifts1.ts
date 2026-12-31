import { GiftCharacterInteraction } from '../../../../types/character';
import { jiaPlateI, jiaPlatePlusI } from '../../../items/clothing/jiaPlate';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';

export const gifts1: GiftCharacterInteraction[] = [
  createGiftInteraction(healingPillPlusMap.bodyForging.name, 6, 1),
  createGiftInteraction(regenPillPlusMap.bodyForging.name, 6, 1),
  createGiftInteraction(innerFuryPillPlusMap.bodyForging.name, 6, 1),
  createGiftInteraction(jiaPlateI.name, 1, 1, jiaPlatePlusI.name),
];
