import { GiftCharacterInteraction } from '../../../../types/character';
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

export const gifts4: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillPlusMap.coreFormation.name,
    6,
    1,
    undefined,
    healingPillSMap.coreFormation.name,
  ),
  createGiftInteraction(
    regenPillPlusMap.coreFormation.name,
    6,
    1,
    undefined,
    regenPillSMap.coreFormation.name,
  ),
  createGiftInteraction(
    ironskinPillPlusMap.coreFormation.name,
    6,
    1,
    undefined,
    ironskinPillSMap.coreFormation.name,
  ),
  createGiftInteraction(
    innerFuryPillPlusMap.coreFormation.name,
    6,
    1,
    undefined,
    innerFuryPillSMap.coreFormation.name,
  ),
];
