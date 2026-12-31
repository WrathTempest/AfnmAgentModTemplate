import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import wastesRunnerIdleAsset from '../../../../assets/player/current/male/variants/WastesRunner/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/WastesRunner/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/WastesRunner/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/WastesRunner/idle-dual-cultivation-giving-pain.png';
import wastesRunnerSupportAsset from '../../../../assets/player/current/male/variants/WastesRunner/support.png';
import wastesRunnerDefensiveAsset from '../../../../assets/player/current/male/variants/WastesRunner/defensive.png';
import wastesRunnerUtilityAsset from '../../../../assets/player/current/male/variants/WastesRunner/utility.png';
import wastesRunnerCraftingRefineAsset from '../../../../assets/player/current/male/variants/WastesRunner/crafting-refine.png';
import wastesRunnerHitAsset from '../../../../assets/player/current/male/variants/WastesRunner/hit.png';
import wastesRunnerAggressiveAsset from '../../../../assets/player/current/male/variants/WastesRunner/aggressive.png';
import wastesRunnerOffensiveAsset from '../../../../assets/player/current/male/variants/WastesRunner/offensive.png';
import wastesRunnerCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/WastesRunner/crafting-stabilize.png';
import wastesRunnerCraftingFusionAsset from '../../../../assets/player/current/male/variants/WastesRunner/crafting-fusion.png';
import wastesRunnerCraftingSupportAsset from '../../../../assets/player/current/male/variants/WastesRunner/crafting-support.png';

// Pair: Road Wanderer
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia wandering cultivator from the Northern Wastes, tall wiry build, medium olive skin with wind-reddened cheeks, narrow alert eyes, shoulder-length ash-brown hair tied in a high ponytail with a plain wooden clasp, guarded side glance, weary idle pose, one hand holding the cord of his travel bag, weathered indigo cross-collar martial robe, clay-brown sleeveless banbi, short split outer robe, umber cloth sash hung with folded yellow talismans and a drinking gourd, wrapped gaiters, brown cloth shoes, woven straw rain cape rolled across his travel pack, conical bamboo douli hanging against his back, wind-faded hems
export const wastesRunner: PlayerAppearanceDefinition = {
  id: 'wastes-runner',
  name: 'Wastes Runner',
  gender: 'male',
  images: {
    title: 'Wastes Runner',
    idle: wastesRunnerIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: wastesRunnerHitAsset,
    hitScale: 1.0745,
    support: wastesRunnerSupportAsset,
    defensive: wastesRunnerDefensiveAsset,
    defensiveScale: 1.0681,
    utility: wastesRunnerUtilityAsset,
    offensive: wastesRunnerOffensiveAsset,
    aggressive: wastesRunnerAggressiveAsset,
    aggressiveScale: 1.1834,
    craftingSupport: wastesRunnerCraftingSupportAsset,
    craftingStabilize: wastesRunnerCraftingStabilizeAsset,
    craftingRefine: wastesRunnerCraftingRefineAsset,
    craftingFusion: wastesRunnerCraftingFusionAsset,
    variants: [],
  },
};
