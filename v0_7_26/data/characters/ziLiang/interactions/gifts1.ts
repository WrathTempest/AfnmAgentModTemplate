import { recuperationPillMap } from '../../../items/pills/recuperationPill';
import { GiftCharacterInteraction } from '../../../../types/character';
import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { regenPillMap, regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';
import {
  ironskinPillMap,
  ironskinPillPlusMap,
} from '../../../items/pills/combatPills/ironskinPill';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';

export const gifts1: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillMap.bodyForging.name,
    10,
    1,
    healingPillPlusMap.bodyForging.name,
  ),
  createGiftInteraction(regenPillMap.bodyForging.name, 10, 1, regenPillPlusMap.bodyForging.name),
  createGiftInteraction(recuperationPillMap.bodyForging.name, 10, 1),
  createGiftInteraction(
    ironskinPillMap.bodyForging.name,
    10,
    1,
    ironskinPillPlusMap.bodyForging.name,
  ),
  createGiftInteraction(condensedQiElixirMap.bodyForging.name, 3, 1),
];
