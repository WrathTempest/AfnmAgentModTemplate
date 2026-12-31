import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import coastRunnerIdleAsset from '../../../../assets/player/current/female/variants/CoastRunner/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/CoastRunner/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/CoastRunner/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/CoastRunner/idle-dual-cultivation-giving-pain.png';
import coastRunnerHitAsset from '../../../../assets/player/current/female/variants/CoastRunner/hit.png';
import coastRunnerSupportAsset from '../../../../assets/player/current/female/variants/CoastRunner/support.png';
import coastRunnerDefensiveAsset from '../../../../assets/player/current/female/variants/CoastRunner/defensive.png';
import coastRunnerUtilityAsset from '../../../../assets/player/current/female/variants/CoastRunner/utility.png';
import coastRunnerAggressiveAsset from '../../../../assets/player/current/female/variants/CoastRunner/aggressive.png';
import coastRunnerCraftingSupportAsset from '../../../../assets/player/current/female/variants/CoastRunner/crafting-support.png';
import coastRunnerCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/CoastRunner/crafting-stabilize.png';
import coastRunnerCraftingRefineAsset from '../../../../assets/player/current/female/variants/CoastRunner/crafting-refine.png';
import coastRunnerCraftingFusionAsset from '../../../../assets/player/current/female/variants/CoastRunner/crafting-fusion.png';
import coastRunnerOffensiveAsset from '../../../../assets/player/current/female/variants/CoastRunner/offensive.png';

// Pair: Road Wanderer
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia free cultivator from the Azure Coast, compact athletic build, rich brown skin, tight dark-chestnut side braids with loose flyaway hair, crooked fearless grin, casual idle pose, weight resting on one leg, indigo cross-collar duanda, short sea-green travelling robe with divided side panels, cornflower-blue cloth sash knotted high at the waist, woven reed rain cape, small waterproof talisman case and shell charm at the sash, tightly wrapped calves, straw sandals over cloth socks, conical bamboo hat hanging against her back, salt-faded hems
export const coastRunner: PlayerAppearanceDefinition = {
  id: 'coast-runner',
  name: 'Coast Runner',
  gender: 'female',
  images: {
    title: 'Coast Runner',
    idle: coastRunnerIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: coastRunnerHitAsset,
    support: coastRunnerSupportAsset,
    defensive: coastRunnerDefensiveAsset,
    defensiveScale: 1.093,
    utility: coastRunnerUtilityAsset,
    offensive: coastRunnerOffensiveAsset,
    aggressive: coastRunnerAggressiveAsset,
    aggressiveScale: 1.17,
    craftingSupport: coastRunnerCraftingSupportAsset,
    craftingStabilize: coastRunnerCraftingStabilizeAsset,
    craftingRefine: coastRunnerCraftingRefineAsset,
    craftingFusion: coastRunnerCraftingFusionAsset,
    variants: [],
  },
};
