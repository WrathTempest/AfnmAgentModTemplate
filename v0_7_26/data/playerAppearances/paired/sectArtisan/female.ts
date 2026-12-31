import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import furnaceApprenticeIdleAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/FurnaceApprentice/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/FurnaceApprentice/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/FurnaceApprentice/idle-dual-cultivation-giving-pain.png';
import furnaceApprenticeDefensiveAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/defensive.png';
import furnaceApprenticeOffensiveAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/offensive.png';
import furnaceApprenticeCraftingFusionAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/crafting-fusion.png';
import furnaceApprenticeUtilityAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/utility.png';
import furnaceApprenticeCraftingSupportAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/crafting-support.png';
import furnaceApprenticeCraftingRefineAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/crafting-refine.png';
import furnaceApprenticeHitAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/hit.png';
import furnaceApprenticeSupportAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/support.png';
import furnaceApprenticeAggressiveAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/aggressive.png';
import furnaceApprenticeCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/FurnaceApprentice/crafting-stabilize.png';

// Pair: Sect Artisan
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia furnace apprentice, short sturdy build, medium warm-beige skin, blunt copper-brown bob held back by a slate-blue cloth headband, soot-smudged cheek, impatient skeptical frown, practical idle pose, arms loosely folded, short warm-umber cross-collar work robe over a saffron inner robe, narrow sleeves rolled to the elbows, heat-darkened hide apron split for movement, brown loose trousers, thick cream cloth sleeve guards, bronze tongs and a small forging hammer hanging from a braided tool sash, tan cloth shoes with wrapped ankles
export const furnaceApprentice: PlayerAppearanceDefinition = {
  id: 'furnace-apprentice',
  name: 'Furnace Apprentice',
  gender: 'female',
  images: {
    title: 'Furnace Apprentice',
    idle: furnaceApprenticeIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: furnaceApprenticeHitAsset,
    support: furnaceApprenticeSupportAsset,
    defensive: furnaceApprenticeDefensiveAsset,
    utility: furnaceApprenticeUtilityAsset,
    offensive: furnaceApprenticeOffensiveAsset,
    aggressive: furnaceApprenticeAggressiveAsset,
    craftingSupport: furnaceApprenticeCraftingSupportAsset,
    craftingStabilize: furnaceApprenticeCraftingStabilizeAsset,
    craftingRefine: furnaceApprenticeCraftingRefineAsset,
    craftingFusion: furnaceApprenticeCraftingFusionAsset,
    variants: [],
  },
};
