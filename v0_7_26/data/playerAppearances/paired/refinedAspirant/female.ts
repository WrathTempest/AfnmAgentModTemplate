import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import vermilionAspirantIdleAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/VermilionAspirant/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/VermilionAspirant/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/VermilionAspirant/idle-dual-cultivation-giving-pain.png';
import vermilionAspirantHitAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/hit.png';
import vermilionAspirantSupportAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/support.png';
import vermilionAspirantDefensiveAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/defensive.png';
import vermilionAspirantUtilityAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/utility.png';
import vermilionAspirantAggressiveAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/aggressive.png';
import vermilionAspirantOffensiveAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/offensive.png';
import vermilionAspirantCraftingSupportAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/crafting-support.png';
import vermilionAspirantCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/crafting-stabilize.png';
import vermilionAspirantCraftingRefineAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/crafting-refine.png';
import vermilionAspirantCraftingFusionAsset from '../../../../assets/player/current/female/variants/VermilionAspirant/crafting-fusion.png';

// Pair: Refined Aspirant
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia noble disciple, tall slender build, light skin with cool undertones, high cheekbones, long dark-auburn hair braided around a jade hair crown and falling in a high ponytail, cool focused gaze, one eyebrow slightly raised, formal idle pose, hands lightly folded at her waist, ivory silk cross-collar ruqun, vermilion brocade banbi embroidered with restrained cloud patterns, jade-green silk sash, long divided overskirt panels, carved jade belt plaques, cream cloud-toe cloth boots, immaculate clothing
export const vermilionAspirant: PlayerAppearanceDefinition = {
  id: 'vermilion-aspirant',
  name: 'Vermilion Aspirant',
  gender: 'female',
  images: {
    title: 'Vermilion Aspirant',
    idle: vermilionAspirantIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: vermilionAspirantHitAsset,
    support: vermilionAspirantSupportAsset,
    defensive: vermilionAspirantDefensiveAsset,
    utility: vermilionAspirantUtilityAsset,
    offensive: vermilionAspirantOffensiveAsset,
    offensiveScale: 1.244,
    aggressive: vermilionAspirantAggressiveAsset,
    aggressiveScale: 1.0582,
    craftingSupport: vermilionAspirantCraftingSupportAsset,
    craftingStabilize: vermilionAspirantCraftingStabilizeAsset,
    craftingRefine: vermilionAspirantCraftingRefineAsset,
    craftingFusion: vermilionAspirantCraftingFusionAsset,
    variants: [],
  },
};
