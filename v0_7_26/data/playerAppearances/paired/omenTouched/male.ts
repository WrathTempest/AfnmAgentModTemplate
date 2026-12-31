import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import spiritMediumIdleAsset from '../../../../assets/player/current/male/variants/SpiritMedium/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/SpiritMedium/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/SpiritMedium/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/SpiritMedium/idle-dual-cultivation-giving-pain.png';
import spiritMediumHitAsset from '../../../../assets/player/current/male/variants/SpiritMedium/hit.png';
import spiritMediumSupportAsset from '../../../../assets/player/current/male/variants/SpiritMedium/support.png';
import spiritMediumDefensiveAsset from '../../../../assets/player/current/male/variants/SpiritMedium/defensive.png';
import spiritMediumUtilityAsset from '../../../../assets/player/current/male/variants/SpiritMedium/utility.png';
import spiritMediumAggressiveAsset from '../../../../assets/player/current/male/variants/SpiritMedium/aggressive.png';
import spiritMediumOffensiveAsset from '../../../../assets/player/current/male/variants/SpiritMedium/offensive.png';
import spiritMediumCraftingSupportAsset from '../../../../assets/player/current/male/variants/SpiritMedium/crafting-support.png';
import spiritMediumCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/SpiritMedium/crafting-stabilize.png';
import spiritMediumCraftingRefineAsset from '../../../../assets/player/current/male/variants/SpiritMedium/crafting-refine.png';
import spiritMediumCraftingFusionAsset from '../../../../assets/player/current/male/variants/SpiritMedium/crafting-fusion.png';

// Pair: Omen-Touched
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia spirit medium, narrow wiry build, very fair skin with cool undertones, long ash-lavender hair tied loosely at the nape with faded silk strips, heavy-lidded pale grey eyes, faint unsettling smile, relaxed eerie idle pose, head tilted slightly to one side, both arms hanging loose, layered mist-lilac cross-collar ritual robe over a bone-white inner garment, faded celadon sash, narrow prayer ribbons covered in dark blue seal script sewn along one sleeve, bronze soul bell and carved peach-wood talisman tablets hanging at the waist, loose smoke-grey trousers, soft grey cloth shoes
export const spiritMedium: PlayerAppearanceDefinition = {
  id: 'spirit-medium',
  name: 'Spirit Medium',
  gender: 'male',
  images: {
    title: 'Spirit Medium',
    idle: spiritMediumIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: spiritMediumHitAsset,
    hitScale: 1.1084,
    support: spiritMediumSupportAsset,
    supportScale: 1.155,
    defensive: spiritMediumDefensiveAsset,
    utility: spiritMediumUtilityAsset,
    offensive: spiritMediumOffensiveAsset,
    aggressive: spiritMediumAggressiveAsset,
    aggressiveScale: 1.1536,
    craftingSupport: spiritMediumCraftingSupportAsset,
    craftingStabilize: spiritMediumCraftingStabilizeAsset,
    craftingRefine: spiritMediumCraftingRefineAsset,
    craftingFusion: spiritMediumCraftingFusionAsset,
    variants: [],
  },
};
