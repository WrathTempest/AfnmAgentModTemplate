import { GiftCharacterInteraction } from '../../../../types/character';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';

export const gifts2: GiftCharacterInteraction[] = [
  createGiftInteraction(healingPillPlusMap.meridianOpening.name, 6, 1),
  createGiftInteraction(regenPillPlusMap.meridianOpening.name, 6, 1),
  createGiftInteraction(ironskinPillPlusMap.meridianOpening.name, 6, 1),
  createGiftInteraction(innerFuryPillPlusMap.meridianOpening.name, 6, 1),
];
