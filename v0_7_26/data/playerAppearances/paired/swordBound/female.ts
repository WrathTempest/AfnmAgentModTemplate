import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import coldSwordVotaryIdleAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/ColdSwordVotary/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/ColdSwordVotary/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/ColdSwordVotary/idle-dual-cultivation-giving-pain.png';
import coldSwordVotaryDefensiveAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/defensive.png';
import coldSwordVotaryHitAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/hit.png';
import coldSwordVotaryUtilityAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/utility.png';
import coldSwordVotaryAggressiveAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/aggressive.png';
import coldSwordVotaryOffensiveAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/offensive.png';
import coldSwordVotaryCraftingSupportAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/crafting-support.png';
import coldSwordVotaryCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/crafting-stabilize.png';
import coldSwordVotaryCraftingRefineAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/crafting-refine.png';
import coldSwordVotarySupportAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/support.png';
import coldSwordVotaryCraftingFusionAsset from '../../../../assets/player/current/female/variants/ColdSwordVotary/crafting-fusion.png';

// Pair: Sword-Bound
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia sword cultivator, tall lean build, cool medium-brown skin, narrow ice-blue eyes, long silver-white hair in a high straight ponytail, pale steel sword-shaped hairpin, severe focused expression, disciplined idle pose, shoulders square, left hand resting on the mouth of her sword scabbard, right arm hanging loose, long straight jian sheathed at her left hip, dark slate-purple cross-collar sword robe, fitted ivory inner robe, short asymmetric pale-grey shoulder mantle, narrow silver waist sash, overlapping steel-grey waist guards, long divided purple overskirt panels, fitted charcoal trousers, pale-grey cloth boots, blue-grey sword tassel
export const coldSwordVotary: PlayerAppearanceDefinition = {
  id: 'cold-sword-votary',
  name: 'Cold Sword Votary',
  gender: 'female',
  images: {
    title: 'Cold Sword Votary',
    idle: coldSwordVotaryIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: coldSwordVotaryHitAsset,
    support: coldSwordVotarySupportAsset,
    defensive: coldSwordVotaryDefensiveAsset,
    utility: coldSwordVotaryUtilityAsset,
    offensive: coldSwordVotaryOffensiveAsset,
    aggressive: coldSwordVotaryAggressiveAsset,
    craftingSupport: coldSwordVotaryCraftingSupportAsset,
    craftingStabilize: coldSwordVotaryCraftingStabilizeAsset,
    craftingRefine: coldSwordVotaryCraftingRefineAsset,
    craftingFusion: coldSwordVotaryCraftingFusionAsset,
    variants: [],
  },
};
