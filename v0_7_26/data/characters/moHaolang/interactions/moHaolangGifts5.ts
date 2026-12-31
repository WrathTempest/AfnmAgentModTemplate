import { GiftCharacterInteraction } from '../../../../types';
import { enhancer } from '../../../items/pillarShards/pc/channelling/fallenStar/enhancer';
import { tEnhance } from '../../../items/pillarShards/pc/channelling/event/tEnhance';
import {
  pulseHealPillMap,
  pulseHealPillPlusMap,
  pulseHealPillSMap,
} from '../../../items/pills/combatPills/pulseHealPill';
import {
  regenPillMap,
  regenPillPlusMap,
  regenPillSMap,
} from '../../../items/pills/combatPills/regenPill';
import { recuperationPillMap } from '../../../items/pills/recuperationPill';
import { moHaolangCreateGiftInteraction } from '../utils/moHaolangCreateGiftInteraction';

export const moHaolangGifts5: GiftCharacterInteraction[] = [
  moHaolangCreateGiftInteraction(
    pulseHealPillMap.pillarCreation.name,
    5,
    1,
    pulseHealPillPlusMap.pillarCreation.name,
    pulseHealPillSMap.pillarCreation.name,
  ),
  moHaolangCreateGiftInteraction(
    regenPillMap.pillarCreation.name,
    5,
    1,
    regenPillPlusMap.pillarCreation.name,
    regenPillSMap.pillarCreation.name,
  ),
  moHaolangCreateGiftInteraction(recuperationPillMap.pillarCreation.name, 5, 2),
  moHaolangCreateGiftInteraction(enhancer.name, 1, 5),
  moHaolangCreateGiftInteraction(tEnhance.name, 1, 5),
];
