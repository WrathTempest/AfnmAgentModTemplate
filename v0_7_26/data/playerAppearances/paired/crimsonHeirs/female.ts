import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import crimsonHeiressIdleAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/CrimsonHeiress/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/CrimsonHeiress/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/CrimsonHeiress/idle-dual-cultivation-giving-pain.png';
import crimsonHeiressHitAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/hit.png';
import crimsonHeiressSupportAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/support.png';
import crimsonHeiressDefensiveAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/defensive.png';
import crimsonHeiressUtilityAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/utility.png';
import crimsonHeiressOffensiveAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/offensive.png';
import crimsonHeiressAggressiveAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/aggressive.png';
import crimsonHeiressCraftingSupportAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/crafting-support.png';
import crimsonHeiressCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/crafting-stabilize.png';
import crimsonHeiressCraftingRefineAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/crafting-refine.png';
import crimsonHeiressCraftingFusionAsset from '../../../../assets/player/current/female/variants/CrimsonHeiress/crafting-fusion.png';

// Pair: Crimson Heirs
export const crimsonHeiress: PlayerAppearanceDefinition = {
  id: 'crimson-heiress',
  name: 'Crimson Heiress',
  gender: 'female',
  images: {
    title: 'Crimson Heiress',
    idle: crimsonHeiressIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: crimsonHeiressHitAsset,
    hitScale: 1.14,
    support: crimsonHeiressSupportAsset,
    supportScale: 1.035,
    defensive: crimsonHeiressDefensiveAsset,
    defensiveScale: 1.075,
    utility: crimsonHeiressUtilityAsset,
    utilityScale: 1.015,
    offensive: crimsonHeiressOffensiveAsset,
    offensiveScale: 1.0566,
    aggressive: crimsonHeiressAggressiveAsset,
    aggressiveScale: 1.075,
    craftingSupport: crimsonHeiressCraftingSupportAsset,
    craftingStabilize: crimsonHeiressCraftingStabilizeAsset,
    craftingRefine: crimsonHeiressCraftingRefineAsset,
    craftingFusion: crimsonHeiressCraftingFusionAsset,
    variants: [],
  },
};
