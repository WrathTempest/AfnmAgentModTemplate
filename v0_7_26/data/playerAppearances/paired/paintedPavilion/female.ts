import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import silkCourtesanIdleAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/SilkCourtesan/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/SilkCourtesan/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/SilkCourtesan/idle-dual-cultivation-giving-pain.png';
import silkCourtesanHitAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/hit.png';
import silkCourtesanSupportAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/support.png';
import silkCourtesanDefensiveAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/defensive.png';
import silkCourtesanUtilityAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/utility.png';
import silkCourtesanAggressiveAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/aggressive.png';
import silkCourtesanOffensiveAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/offensive.png';
import silkCourtesanCraftingSupportAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/crafting-support.png';
import silkCourtesanCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/crafting-stabilize.png';
import silkCourtesanCraftingRefineAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/crafting-refine.png';
import silkCourtesanCraftingFusionAsset from '../../../../assets/player/current/female/variants/SilkCourtesan/crafting-fusion.png';

// Pair: Painted Pavilion
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia courtesan, tall graceful build, rich warm-brown skin, heart-shaped face, wine-red eyes, long deep-plum hair, elaborate high looped updo, two long curled sidelocks, gold filigree hair comb, kingfisher-blue bead hairpins, playful half-smile, elegant idle pose, weight resting on one leg, left hand on hip, right hand lifting one hanging sleeve, orchid-magenta halter bodice, cropped saffron-gold brocade jacket, off-shoulder neckline, translucent blush-pink hanging sleeves, gold wrist rings, wide mulberry silk sash, fine gold waist chains, tiny gold bells, asymmetrical layered skirt, deep-turquoise inner skirt, plum outer skirt panels, fitted cream trousers, embroidered magenta slippers
export const silkCourtesan: PlayerAppearanceDefinition = {
  id: 'silk-courtesan',
  name: 'Silk Courtesan',
  gender: 'female',
  images: {
    title: 'Silk Courtesan',
    idle: silkCourtesanIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: silkCourtesanHitAsset,
    support: silkCourtesanSupportAsset,
    defensive: silkCourtesanDefensiveAsset,
    utility: silkCourtesanUtilityAsset,
    offensive: silkCourtesanOffensiveAsset,
    aggressive: silkCourtesanAggressiveAsset,
    aggressiveScale: 1.175,
    craftingSupport: silkCourtesanCraftingSupportAsset,
    craftingStabilize: silkCourtesanCraftingStabilizeAsset,
    craftingRefine: silkCourtesanCraftingRefineAsset,
    craftingFusion: silkCourtesanCraftingFusionAsset,
    variants: [],
  },
};
