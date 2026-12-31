import { recuperationPillMap } from '../../../items/pills/recuperationPill';
import { GiftCharacterInteraction } from '../../../../types/character';
import {
  healingPillMap,
  healingPillPlusMap,
  healingPillSMap,
} from '../../../items/pills/combatPills/healingPill';
import {
  ironskinPillMap,
  ironskinPillPlusMap,
  ironskinPillSMap,
} from '../../../items/pills/combatPills/ironskinPill';
import {
  regenPillMap,
  regenPillPlusMap,
  regenPillSMap,
} from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';

export const gifts5: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillMap.pillarCreation.name,
    10,
    1,
    healingPillPlusMap.pillarCreation.name,
    healingPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(
    regenPillMap.pillarCreation.name,
    10,
    1,
    regenPillPlusMap.pillarCreation.name,
    regenPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(
    ironskinPillMap.pillarCreation.name,
    10,
    1,
    ironskinPillPlusMap.pillarCreation.name,
    ironskinPillSMap.pillarCreation.name,
  ),
  createGiftInteraction(recuperationPillMap.pillarCreation.name, 10, 1),
  createGiftInteraction(condensedQiElixirMap.pillarCreation.name, 3, 1),
];
