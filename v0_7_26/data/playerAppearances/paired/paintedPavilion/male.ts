import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import paintedGallantIdleAsset from '../../../../assets/player/current/male/variants/PaintedGallant/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/PaintedGallant/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/PaintedGallant/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/PaintedGallant/idle-dual-cultivation-giving-pain.png';
import paintedGallantHitAsset from '../../../../assets/player/current/male/variants/PaintedGallant/hit.png';
import paintedGallantSupportAsset from '../../../../assets/player/current/male/variants/PaintedGallant/support.png';
import paintedGallantUtilityAsset from '../../../../assets/player/current/male/variants/PaintedGallant/utility.png';
import paintedGallantAggressiveAsset from '../../../../assets/player/current/male/variants/PaintedGallant/aggressive.png';
import paintedGallantOffensiveAsset from '../../../../assets/player/current/male/variants/PaintedGallant/offensive.png';
import paintedGallantCraftingFusionAsset from '../../../../assets/player/current/male/variants/PaintedGallant/crafting-fusion.png';
import paintedGallantDefensiveAsset from '../../../../assets/player/current/male/variants/PaintedGallant/defensive.png';
import paintedGallantCraftingSupportAsset from '../../../../assets/player/current/male/variants/PaintedGallant/crafting-support.png';
import paintedGallantCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/PaintedGallant/crafting-stabilize.png';
import paintedGallantCraftingRefineAsset from '../../../../assets/player/current/male/variants/PaintedGallant/crafting-refine.png';

// Pair: Painted Pavilion
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia male courtesan, tall slender build, deep umber skin, fine angular face, wine-red eyes, plum eye makeup, very long peacock-blue hair, loose high ponytail, gold hair fork, kingfisher-blue bead hairpins, one curled lock over shoulder, teasing self-assured smile, elegant idle pose, hips angled slightly, left hand resting at sash, right hand holding a closed ivory folding fan beside thigh, open-necked ivory cross-collar inner robe, fitted orchid-magenta sleeveless brocade coat, narrow waist, asymmetrical saffron-gold shoulder drape, translucent blush-pink outer sleeves, gold wrist rings, wide mulberry silk sash, fine gold waist chains, tiny gold bells, carved perfume cases, long divided deep-turquoise and plum coat panels, fitted cream trousers, embroidered magenta slippers
export const paintedGallant: PlayerAppearanceDefinition = {
  id: 'painted-gallant',
  name: 'Painted Gallant',
  gender: 'male',
  images: {
    title: 'Painted Gallant',
    idle: paintedGallantIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: paintedGallantHitAsset,
    hitScale: 1.0843,
    support: paintedGallantSupportAsset,
    defensive: paintedGallantDefensiveAsset,
    utility: paintedGallantUtilityAsset,
    offensive: paintedGallantOffensiveAsset,
    aggressive: paintedGallantAggressiveAsset,
    aggressiveScale: 1.056,
    craftingSupport: paintedGallantCraftingSupportAsset,
    craftingStabilize: paintedGallantCraftingStabilizeAsset,
    craftingRefine: paintedGallantCraftingRefineAsset,
    craftingFusion: paintedGallantCraftingFusionAsset,
    variants: [],
  },
};
