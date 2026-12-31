import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import omenSeerIdleAsset from '../../../../assets/player/current/female/variants/OmenSeer/idle.png';
import privateIdle from '../../../../assets/player/current/female/variants/OmenSeer/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/female/variants/OmenSeer/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/female/variants/OmenSeer/idle-dual-cultivation-giving-pain.png';
import omenSeerHitAsset from '../../../../assets/player/current/female/variants/OmenSeer/hit.png';
import omenSeerSupportAsset from '../../../../assets/player/current/female/variants/OmenSeer/support.png';
import omenSeerDefensiveAsset from '../../../../assets/player/current/female/variants/OmenSeer/defensive.png';
import omenSeerUtilityAsset from '../../../../assets/player/current/female/variants/OmenSeer/utility.png';
import omenSeerAggressiveAsset from '../../../../assets/player/current/female/variants/OmenSeer/aggressive.png';
import omenSeerOffensiveAsset from '../../../../assets/player/current/female/variants/OmenSeer/offensive.png';
import omenSeerCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/OmenSeer/crafting-stabilize.png';
import omenSeerCraftingSupportAsset from '../../../../assets/player/current/female/variants/OmenSeer/crafting-support.png';
import omenSeerCraftingRefineAsset from '../../../../assets/player/current/female/variants/OmenSeer/crafting-refine.png';
import omenSeerCraftingFusionAsset from '../../../../assets/player/current/female/variants/OmenSeer/crafting-fusion.png';

// Pair: Omen-Touched
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia omen reader and ghost warder, tall lean build, deep umber skin, long moon-white hair braided with small bronze rings, sharp golden-brown eyes, thin vertical talisman mark painted on her forehead, knowing crooked smile, self-possessed idle pose, chin raised, one hand resting at her waist while the other loosely holds a closed bone-rib folding fan at her side, smoky-teal cross-collar ritual robe with an asymmetrical pale-lilac gauze shoulder layer, muted gold inner robe, storm-blue sash, bronze spirit mirror and bundles of narrow yellow talisman slips hanging at the waist, grey-violet divided overskirt over loose trousers, pale cloth boots
export const omenSeer: PlayerAppearanceDefinition = {
  id: 'omen-seer',
  name: 'Omen Seer',
  gender: 'female',
  images: {
    title: 'Omen Seer',
    idle: omenSeerIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: omenSeerHitAsset,
    hitScale: 1.0716,
    support: omenSeerSupportAsset,
    defensive: omenSeerDefensiveAsset,
    utility: omenSeerUtilityAsset,
    offensive: omenSeerOffensiveAsset,
    offensiveScale: 1.0941,
    aggressive: omenSeerAggressiveAsset,
    aggressiveScale: 1.1308,
    craftingSupport: omenSeerCraftingSupportAsset,
    craftingStabilize: omenSeerCraftingStabilizeAsset,
    craftingRefine: omenSeerCraftingRefineAsset,
    craftingFusion: omenSeerCraftingFusionAsset,
    variants: [],
  },
};
