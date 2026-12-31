import { GiftCharacterInteraction } from '../../../../types/character';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';

export const gifts3: GiftCharacterInteraction[] = [
  createGiftInteraction(healingPillPlusMap.qiCondensation.name, 6, 1),
  createGiftInteraction(regenPillPlusMap.qiCondensation.name, 6, 1),
  createGiftInteraction(ironskinPillPlusMap.qiCondensation.name, 6, 1),
  createGiftInteraction(innerFuryPillPlusMap.qiCondensation.name, 6, 1),
];
