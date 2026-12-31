import { GiftCharacterInteraction } from '../../../../types';
import { healingPillPlusMap, healingPillSMap } from '../../../items/pills/combatPills/healingPill';
import {
  innerFuryPillPlusMap,
  innerFuryPillSMap,
} from '../../../items/pills/combatPills/innerFuryPill';
import {
  ironskinPillPlusMap,
  ironskinPillSMap,
} from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap, regenPillSMap } from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';

export const gifts5: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillPlusMap.pillarCreation.name,
    6,
    1,
    undefined,
    healingPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(
    regenPillPlusMap.pillarCreation.name,
    6,
    1,
    undefined,
    regenPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(
    ironskinPillPlusMap.pillarCreation.name,
    6,
    1,
    undefined,
    ironskinPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(
    innerFuryPillPlusMap.pillarCreation.name,
    6,
    1,
    undefined,
    innerFuryPillSMap.pillarCreation.name,
  ),
];
