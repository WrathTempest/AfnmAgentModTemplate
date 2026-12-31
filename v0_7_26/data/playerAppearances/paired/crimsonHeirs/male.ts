import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import crimsonHeirIdleAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/CrimsonHeir/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/CrimsonHeir/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/CrimsonHeir/idle-dual-cultivation-giving-pain.png';
import crimsonHeirHitAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/hit.png';
import crimsonHeirSupportAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/support.png';
import crimsonHeirDefensiveAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/defensive.png';
import crimsonHeirUtilityAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/utility.png';
import crimsonHeirOffensiveAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/offensive.png';
import crimsonHeirAggressiveAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/aggressive.png';
import crimsonHeirCraftingSupportAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/crafting-support.png';
import crimsonHeirCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/crafting-stabilize.png';
import crimsonHeirCraftingRefineAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/crafting-refine.png';
import crimsonHeirCraftingFusionAsset from '../../../../assets/player/current/male/variants/CrimsonHeir/crafting-fusion.png';

// Pair: Crimson Heirs
export const crimsonHeir: PlayerAppearanceDefinition = {
  id: 'crimson-heir',
  name: 'Crimson Heir',
  gender: 'male',
  images: {
    title: 'Crimson Heir',
    idle: crimsonHeirIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: crimsonHeirHitAsset,
    hitScale: 1.1372,
    support: crimsonHeirSupportAsset,
    supportScale: 1.015,
    defensive: crimsonHeirDefensiveAsset,
    defensiveScale: 0.93,
    utility: crimsonHeirUtilityAsset,
    utilityScale: 1.0552,
    offensive: crimsonHeirOffensiveAsset,
    offensiveScale: 1.05,
    aggressive: crimsonHeirAggressiveAsset,
    aggressiveScale: 1.11,
    craftingSupport: crimsonHeirCraftingSupportAsset,
    craftingStabilize: crimsonHeirCraftingStabilizeAsset,
    craftingRefine: crimsonHeirCraftingRefineAsset,
    craftingFusion: crimsonHeirCraftingFusionAsset,
    variants: [],
  },
};
