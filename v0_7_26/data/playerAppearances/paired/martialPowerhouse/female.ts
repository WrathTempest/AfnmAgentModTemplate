import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import stoneCraneIdleAsset from '../../../../assets/player/current/female/variants/StoneCrane/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/StoneCrane/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/StoneCrane/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/StoneCrane/idle-dual-cultivation-giving-pain.png';
import stoneCraneHitAsset from '../../../../assets/player/current/female/variants/StoneCrane/hit.png';
import stoneCraneSupportAsset from '../../../../assets/player/current/female/variants/StoneCrane/support.png';
import stoneCraneDefensiveAsset from '../../../../assets/player/current/female/variants/StoneCrane/defensive.png';
import stoneCraneUtilityAsset from '../../../../assets/player/current/female/variants/StoneCrane/utility.png';
import stoneCraneAggressiveAsset from '../../../../assets/player/current/female/variants/StoneCrane/aggressive.png';
import stoneCraneOffensiveAsset from '../../../../assets/player/current/female/variants/StoneCrane/offensive.png';
import stoneCraneCraftingSupportAsset from '../../../../assets/player/current/female/variants/StoneCrane/crafting-support.png';
import stoneCraneCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/StoneCrane/crafting-stabilize.png';
import stoneCraneCraftingRefineAsset from '../../../../assets/player/current/female/variants/StoneCrane/crafting-refine.png';
import stoneCraneCraftingFusionAsset from '../../../../assets/player/current/female/variants/StoneCrane/crafting-fusion.png';

// Pair: Martial Powerhouse
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia fist disciple, tall powerfully muscular build, broad shoulders, light-medium golden skin, strong cheekbones, long silver-grey hair in a high braid, eager competitive grin, relaxed idle pose, one fist resting against her hip, sleeveless pale stone-grey cross-collar duanda, deep teal wide-legged martial trousers, broad slate-blue woven waist sash, thick bone-white cloth hand wraps, bronze lamellar shoulder guards tied with teal cord, scarred knuckles, grey cloth boots with wrapped ankles
export const stoneCrane: PlayerAppearanceDefinition = {
  id: 'stone-crane',
  name: 'Stone Crane',
  gender: 'female',
  images: {
    title: 'Stone Crane',
    idle: stoneCraneIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: stoneCraneHitAsset,
    hitScale: 1.071,
    support: stoneCraneSupportAsset,
    defensive: stoneCraneDefensiveAsset,
    utility: stoneCraneUtilityAsset,
    offensive: stoneCraneOffensiveAsset,
    aggressive: stoneCraneAggressiveAsset,
    craftingSupport: stoneCraneCraftingSupportAsset,
    craftingStabilize: stoneCraneCraftingStabilizeAsset,
    craftingRefine: stoneCraneCraftingRefineAsset,
    craftingFusion: stoneCraneCraftingFusionAsset,
    variants: [],
  },
};
