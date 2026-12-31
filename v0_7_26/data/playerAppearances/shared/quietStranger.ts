import type { PlayerAppearanceDefinition } from '../../../types/playerAppearance';
import quietStrangerIdleAsset from '../../../assets/player/current/quietStranger/idle.png';
import privateIdle from '../../../assets/player/current/quietStranger/idle-dual-cultivation.png';
import givingSatisfaction from '../../../assets/player/current/quietStranger/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../assets/player/current/quietStranger/idle-dual-cultivation-giving-pain.png';
import quietStrangerHitAsset from '../../../assets/player/current/quietStranger/hit.png';
import quietStrangerSupportAsset from '../../../assets/player/current/quietStranger/support.png';
import quietStrangerDefensiveAsset from '../../../assets/player/current/quietStranger/defensive.png';
import quietStrangerUtilityAsset from '../../../assets/player/current/quietStranger/utility.png';
import quietStrangerAggressiveAsset from '../../../assets/player/current/quietStranger/aggressive.png';
import quietStrangerOffensiveAsset from '../../../assets/player/current/quietStranger/offensive.png';
import quietStrangerCraftingSupportAsset from '../../../assets/player/current/quietStranger/crafting-support.png';
import quietStrangerCraftingStabilizeAsset from '../../../assets/player/current/quietStranger/crafting-stabilize.png';
import quietStrangerCraftingRefineAsset from '../../../assets/player/current/quietStranger/crafting-refine.png';
import quietStrangerCraftingFusionAsset from '../../../assets/player/current/quietStranger/crafting-fusion.png';

// Shared appearance
// Art prompt: 1person, solo androgynous character, only one person, gender-ambiguous appearance, 18 years old, androgynous xianxia wanderer, medium-height slender build, light olive skin, jaw-length asymmetrical silver-white hair covering one eye, unreadable neutral expression, guarded idle pose, hands hidden inside the sleeves, broad weathered bamboo douli casting the upper face in shadow, high-collared smoky-blue travelling robe, short woven straw rain cape, cream cross-collar inner robe, cedar-brown corded sash with a closed talisman case, divided robe panels over narrow trousers, grey cloth wrist wraps, brown cloth boots, rain-worn hems
export const quietStranger: PlayerAppearanceDefinition = {
  id: 'quiet-stranger',
  name: 'Quiet Stranger',
  gender: 'both',
  images: {
    title: 'Quiet Stranger',
    idle: quietStrangerIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: quietStrangerHitAsset,
    support: quietStrangerSupportAsset,
    defensive: quietStrangerDefensiveAsset,
    utility: quietStrangerUtilityAsset,
    offensive: quietStrangerOffensiveAsset,
    aggressive: quietStrangerAggressiveAsset,
    craftingSupport: quietStrangerCraftingSupportAsset,
    craftingStabilize: quietStrangerCraftingStabilizeAsset,
    craftingRefine: quietStrangerCraftingRefineAsset,
    craftingFusion: quietStrangerCraftingFusionAsset,
    variants: [],
  },
};
