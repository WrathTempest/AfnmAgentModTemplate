import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import venomMaidenIdleAsset from '../../../../assets/player/current/female/variants/VenomMaiden/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/VenomMaiden/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/VenomMaiden/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/VenomMaiden/idle-dual-cultivation-giving-pain.png';
import venomMaidenSupportAsset from '../../../../assets/player/current/female/variants/VenomMaiden/support.png';
import venomMaidenDefensiveAsset from '../../../../assets/player/current/female/variants/VenomMaiden/defensive.png';
import venomMaidenUtilityAsset from '../../../../assets/player/current/female/variants/VenomMaiden/utility.png';
import venomMaidenAggressiveAsset from '../../../../assets/player/current/female/variants/VenomMaiden/aggressive.png';
import venomMaidenOffensiveAsset from '../../../../assets/player/current/female/variants/VenomMaiden/offensive.png';
import venomMaidenCraftingSupportAsset from '../../../../assets/player/current/female/variants/VenomMaiden/crafting-support.png';
import venomMaidenCraftingRefineAsset from '../../../../assets/player/current/female/variants/VenomMaiden/crafting-refine.png';
import venomMaidenCraftingFusionAsset from '../../../../assets/player/current/female/variants/VenomMaiden/crafting-fusion.png';
import venomMaidenHitAsset from '../../../../assets/player/current/female/variants/VenomMaiden/hit.png';
import venomMaidenCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/VenomMaiden/crafting-stabilize.png';

// Pair: Poison Path
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia poison cultivator, tall slight build, pale olive skin, narrow golden eyes, long moss-green hair arranged in two coiled snake-like braids, loose waist-length hair, dark jade hairpins, sly closed-mouth smile, languid idle pose, left hand resting on hip, right hand holding a small corked jade poison vial at shoulder height, fitted pale-jade high-collar inner robe, dark aubergine asymmetric outer robe, one long translucent yellow-green sleeve, one fitted dark leather sleeve, chartreuse silk waist sash, bronze vial cages and porcelain medicine bottles hanging from the belt, split aubergine skirt over fitted black-brown trousers, dark plum cloth boots, jade finger guards
export const venomMaiden: PlayerAppearanceDefinition = {
  id: 'venom-maiden',
  name: 'Venom Maiden',
  gender: 'female',
  images: {
    title: 'Venom Maiden',
    idle: venomMaidenIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: venomMaidenHitAsset,
    support: venomMaidenSupportAsset,
    defensive: venomMaidenDefensiveAsset,
    utility: venomMaidenUtilityAsset,
    offensive: venomMaidenOffensiveAsset,
    offensiveScale: 1.0645,
    aggressive: venomMaidenAggressiveAsset,
    craftingSupport: venomMaidenCraftingSupportAsset,
    craftingStabilize: venomMaidenCraftingStabilizeAsset,
    craftingRefine: venomMaidenCraftingRefineAsset,
    craftingFusion: venomMaidenCraftingFusionAsset,
    variants: [],
  },
};
