import type { PlayerAppearanceDefinition } from '../../../types/playerAppearance';
import lightningMarkedIdleAsset from '../../../assets/player/current/lightningMarked/idle.png';
import privateIdle from '../../../assets/player/current/lightningMarked/idle-dual-cultivation.png';
import givingSatisfaction from '../../../assets/player/current/lightningMarked/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../assets/player/current/lightningMarked/idle-dual-cultivation-giving-pain.png';
import lightningMarkedHitAsset from '../../../assets/player/current/lightningMarked/hit.png';
import lightningMarkedSupportAsset from '../../../assets/player/current/lightningMarked/support.png';
import lightningMarkedDefensiveAsset from '../../../assets/player/current/lightningMarked/defensive.png';
import lightningMarkedUtilityAsset from '../../../assets/player/current/lightningMarked/utility.png';
import lightningMarkedAggressiveAsset from '../../../assets/player/current/lightningMarked/aggressive.png';
import lightningMarkedOffensiveAsset from '../../../assets/player/current/lightningMarked/offensive.png';
import lightningMarkedCraftingSupportAsset from '../../../assets/player/current/lightningMarked/crafting-support.png';
import lightningMarkedCraftingStabilizeAsset from '../../../assets/player/current/lightningMarked/crafting-stabilize.png';
import lightningMarkedCraftingRefineAsset from '../../../assets/player/current/lightningMarked/crafting-refine.png';
import lightningMarkedCraftingFusionAsset from '../../../assets/player/current/lightningMarked/crafting-fusion.png';

// Shared appearance
// Art prompt: 1person, solo androgynous character, only one person, gender-ambiguous appearance, 18 years old, androgynous xianxia free cultivator, athletic build, deep bronze-brown skin, short windswept storm-grey hair with one stark white streak, amber eyes, faint branching lightning scar across one temple, intense defiant stare, restless idle pose, weight shifted onto one leg, arms loose, forest-green short cross-collar martial robe with one sleeve torn away, bone-white cloth wraps across the exposed shoulder and both forearms, braided talisman cords knotted at the waist, slate-blue divided overskirt panels over grey trousers, bronze ankle guards, brown cloth boots, one scorched outer sleeve tucked through the sash
export const lightningMarked: PlayerAppearanceDefinition = {
  id: 'lightning-marked',
  name: 'Lightning-Marked',
  gender: 'both',
  images: {
    title: 'Lightning-Marked',
    idle: lightningMarkedIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: lightningMarkedHitAsset,
    support: lightningMarkedSupportAsset,
    defensive: lightningMarkedDefensiveAsset,
    utility: lightningMarkedUtilityAsset,
    offensive: lightningMarkedOffensiveAsset,
    aggressive: lightningMarkedAggressiveAsset,
    craftingSupport: lightningMarkedCraftingSupportAsset,
    craftingStabilize: lightningMarkedCraftingStabilizeAsset,
    craftingRefine: lightningMarkedCraftingRefineAsset,
    craftingFusion: lightningMarkedCraftingFusionAsset,
    variants: [],
  },
};
